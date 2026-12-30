// Substitui o executor do servidor (backend/app/routers/code.py) na demonstração.
// Cada execução roda em um Web Worker, sem acesso à página, com tempo limite.
const LIMITE_MS = 5000
const LIMITE_CARGA_MS = 60000

const falha = (error, exit_code = 1) => ({ output: '', error, exit_code })
const TEMPO = `Tempo limite excedido (${LIMITE_MS / 1000}s).\n`

// ---------- Python ----------
let python = null

function ligarPython() {
  const worker = new Worker(new URL('./python.worker.js', import.meta.url), { type: 'module' })
  const carga = new Promise((resolve, reject) => {
    const limite = setTimeout(() => reject(new Error('o carregamento demorou demais')), LIMITE_CARGA_MS)
    worker.addEventListener('message', function ouvir({ data }) {
      if (data.tipo === 'resultado') return
      clearTimeout(limite)
      worker.removeEventListener('message', ouvir)
      if (data.tipo === 'pronto') resolve()
      else reject(new Error(data.erro))
    })
    worker.addEventListener('error', (e) => reject(new Error(e.message || 'erro ao iniciar')))
  })
  return { worker, carga }
}

let fila = Promise.resolve()
let contador = 0

function rodarPython(codigo, entrada) {
  const tarefa = fila.then(async () => {
    python ??= ligarPython()
    const { worker, carga } = python
    try {
      await carga
    } catch (e) {
      worker.terminate()
      python = null
      return falha(`Não foi possível carregar o Python no navegador: ${e.message}`)
    }
    const id = ++contador
    return new Promise((resolve) => {
      const encerrar = (r) => {
        clearTimeout(limite)
        worker.removeEventListener('message', ouvir)
        resolve(r)
      }
      const ouvir = ({ data }) => {
        if (data.id === id) encerrar({ output: data.output, error: data.error, exit_code: data.exit_code })
      }
      const limite = setTimeout(() => {
        worker.terminate()
        python = null
        encerrar(falha(TEMPO, -9))
      }, LIMITE_MS)
      worker.addEventListener('message', ouvir)
      worker.postMessage({ id, codigo, entrada })
    })
  })
  fila = tarefa.catch(() => {})
  return tarefa
}

// ---------- JavaScript ----------
const PREPARO = (entrada) =>
  `const __saida=[];const __texto=(v)=>{if(typeof v==='string')return v;if(v&&typeof v==='object'&&!(v instanceof Error)){try{return JSON.stringify(v)}catch{}}return String(v)};` +
  `self.console={log:(...a)=>__saida.push(a.map(__texto).join(' ')+'\\n')};self.console.info=self.console.warn=self.console.error=self.console.log;` +
  `self.process={stdout:{write:(t)=>{__saida.push(String(t));return true}},argv:[],env:{},exit:()=>{throw new Error('process.exit não está disponível na demonstração')}};` +
  `self.require=(m)=>{if(/^(node:)?fs$/.test(m))return{readFileSync:()=>${JSON.stringify(entrada)}};throw new Error("Módulo '"+m+"' não está disponível na demonstração")};`

function rodarJavaScript(codigo, entrada) {
  // O código do aluno é o próprio arquivo do worker: não usa eval.
  const fonte = `${PREPARO(entrada)}\n${codigo}\n;setTimeout(()=>self.postMessage(__saida.join('')),0);`
  const url = URL.createObjectURL(new Blob([fonte], { type: 'text/javascript' }))
  return new Promise((resolve) => {
    const worker = new Worker(url)
    const encerrar = (r) => {
      clearTimeout(limite)
      worker.terminate()
      URL.revokeObjectURL(url)
      resolve(r)
    }
    const limite = setTimeout(() => encerrar(falha(TEMPO, -9)), LIMITE_MS)
    worker.onmessage = ({ data }) => encerrar({ output: String(data), error: '', exit_code: 0 })
    worker.onerror = (e) => {
      e.preventDefault()
      const linha = e.lineno > 1 ? ` (linha ${e.lineno - 1})` : ''
      encerrar(falha(`${e.message || 'Erro ao executar o código'}${linha}`))
    }
  })
}

export function rodar(linguagem, codigo, entrada = '') {
  if (linguagem === 'Python') return rodarPython(codigo, entrada)
  if (linguagem === 'JavaScript') return rodarJavaScript(codigo, entrada)
  return Promise.resolve(
    falha(
      `${linguagem} precisa do servidor de execução do projeto, que não faz parte desta demonstração. ` +
        'Aqui rodam Python e JavaScript: troque a linguagem no perfil ou no exercício.',
    ),
  )
}

// ---------- Modo função (espelha backend/app/core/code_harness.py) ----------
function lerArgumento(bruto) {
  if (typeof bruto !== 'string') return { valor: bruto, texto: String(bruto) }
  const texto = bruto.trim()
  if (texto === '') return { valor: '', texto: '' }
  try {
    return { valor: JSON.parse(texto), texto }
  } catch {
    return { valor: texto, texto }
  }
}

function literalPython(valor, texto) {
  if (valor === null) return 'None'
  if (typeof valor === 'boolean') return valor ? 'True' : 'False'
  if (typeof valor === 'number') return texto ?? String(valor)
  if (Array.isArray(valor)) return `[${valor.map((v) => literalPython(v)).join(', ')}]`
  if (typeof valor === 'object') {
    return `{${Object.entries(valor).map(([k, v]) => `${JSON.stringify(k)}: ${literalPython(v)}`).join(', ')}}`
  }
  return JSON.stringify(valor)
}

export function rodarFuncao(linguagem, codigo, nome, args) {
  const funcao = (nome || 'main').trim()
  const lidos = args.map(lerArgumento)
  const base = codigo.trimEnd()
  if (linguagem === 'Python') {
    return rodar(linguagem, `${base}\n\nprint(${funcao}(${lidos.map((a) => literalPython(a.valor, a.texto)).join(', ')}))\n`)
  }
  if (linguagem === 'JavaScript') {
    return rodar(linguagem, `${base}\n\nconsole.log(${funcao}(${lidos.map((a) => JSON.stringify(a.valor)).join(', ')}));\n`)
  }
  return rodar(linguagem, codigo)
}

export function modeloFuncao(linguagem, nome, params) {
  const f = (nome || 'minha_funcao').trim() || 'minha_funcao'
  const nomes = params.length ? params : ['a']
  const inteiros = nomes.map((p) => `int ${p}`).join(', ')
  return {
    Python: `def ${f}(${nomes.join(', ')}):\n    # escreva sua solução aqui\n    pass\n`,
    JavaScript: `function ${f}(${nomes.join(', ')}) {\n    // escreva sua solução aqui\n}\n`,
    Java: `public class Main {\n    public static int ${f}(${inteiros}) {\n        // escreva sua solução aqui\n        return 0;\n    }\n}\n`,
    C: `#include <stdio.h>\n\nint ${f}(${inteiros}) {\n    // escreva sua solução aqui\n    return 0;\n}\n`,
  }[linguagem]
}

export const MODELOS = {
  Python: 'def main():\n    pass\n\nif __name__ == "__main__":\n    main()\n',
  Java: 'public class Main {\n    public static void main(String[] args) {\n        \n    }\n}\n',
  JavaScript: 'function main() {\n    \n}\n\nmain();\n',
  C: '#include <stdio.h>\n\nint main() {\n    \n    return 0;\n}\n',
}

// ---------- Comparação de saídas ----------
const normalizar = (t) =>
  (t || '').replace(/\r\n?/g, '\n').split('\n').map((l) => l.trimEnd()).join('\n').replace(/^\n+|\n+$/g, '')

const booleanosIguais = (a, b) => a.toLowerCase() === b.toLowerCase() && /^(true|false)$/i.test(a)

function numerosIguais(a, b) {
  if (!a || !b) return false
  const [x, y] = [Number(a), Number(b)]
  if (Number.isNaN(x) || Number.isNaN(y)) return false
  return x === y || Math.abs(x - y) <= 1e-6 * Math.max(Math.abs(x), Math.abs(y), 1)
}

export function saidasIguais(esperado, recebido) {
  const a = normalizar(esperado).split('\n')
  const b = normalizar(recebido).split('\n')
  return (
    a.length === b.length &&
    a.every((l, i) => l === b[i] || booleanosIguais(l, b[i]) || numerosIguais(l.trim(), b[i].trim()))
  )
}

export async function testar({ language, code, mode, function_name, test_cases = [] }) {
  const results = []
  for (const [index, caso] of test_cases.entries()) {
    const r =
      mode === 'function'
        ? await rodarFuncao(language, code, function_name, caso.args || [])
        : await rodar(language, code, caso.input || '')
    const expected = (caso.expected_output || '').trim()
    const received = r.output.trim()
    results.push({
      index,
      expected,
      received,
      passed: r.exit_code === 0 && saidasIguais(expected, received),
      error: r.error.trim().slice(0, 800),
    })
    if (r.exit_code === -9) break // laço infinito: não repete a espera em cada caso
  }
  return { results, passed: results.filter((r) => r.passed).length, total: test_cases.length }
}
