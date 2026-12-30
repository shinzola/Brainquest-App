import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import Header from '../components/Header.jsx'
import BackButton from '../components/BackButton.jsx'
import api, { getErrorMessage } from '../api/client.js'

const BLOCK_TYPES = {
  print: {
    id: 'print',
    label: 'PRINT',
    color: 'border-neon-cyan/70 bg-neon-cyan/15 text-neon-cyan',
    params: [{ name: 'value', label: 'Texto para mostrar', placeholder: 'Ex: Olá, {nome}!', type: 'text', default: 'Ola Mundo' }],
    help: 'Mostra um texto na tela. Use {nome_variavel} para inserir o valor de uma variável.',
  },
  variable: {
    id: 'variable',
    label: 'VARIAVEL',
    color: 'border-neon-purple/70 bg-neon-purple/15 text-purple-300 light:text-purple-800',
    params: [
      { name: 'name', label: 'Nome da variável', placeholder: 'Ex: idade', type: 'text', default: 'x' },
      { name: 'value', label: 'Valor', placeholder: 'Ex: 10 ou texto', type: 'text', default: '10' },
    ],
    help: 'Cria uma variável com um nome e um valor. O valor pode ser texto ou número.',
  },
  if: {
    id: 'if',
    label: 'SE',
    color: 'border-neon-yellow/70 bg-neon-yellow/15 text-neon-yellow',
    params: [
      { name: 'variable', label: 'Qual variável?', placeholder: 'Ex: senha', type: 'text', default: '' },
      { name: 'operator', label: 'Operador', type: 'operator', default: '==' },
      { name: 'compareValue', label: 'Comparar com', placeholder: 'Ex: ABRIR', type: 'text', default: '' },
    ],
    help: 'Testa uma condição. Se verdadeira, executa o PRÓXIMO bloco. Se falsa, pula.',
  },
  loop: {
    id: 'loop',
    label: 'REPETIR',
    color: 'border-neon-pink/70 bg-neon-pink/15 text-neon-pink',
    params: [
      { name: 'count', label: 'Quantas vezes?', placeholder: 'Ex: 5', type: 'text', default: '3' },
    ],
    help: 'Repete o PRÓXIMO bloco N vezes. Coloque o bloco logo abaixo.',
  },
  input: {
    id: 'input',
    label: 'LER ENTRADA',
    color: 'border-emerald-400/70 bg-emerald-400/15 text-emerald-300',
    params: [{ name: 'var', label: 'Nome da variável', placeholder: 'Ex: nome', type: 'text', default: 'entrada' }],
    help: 'Le uma linha da entrada de teste e guarda em uma variável.',
  },
}

const OPERATORS = [
  { value: '==', label: 'igual a' },
  { value: '!=', label: 'diferente de' },
  { value: '>', label: 'maior que' },
  { value: '<', label: 'menor que' },
  { value: '>=', label: 'maior ou igual' },
  { value: '<=', label: 'menor ou igual' },
]

const EXERCISE = {
  title: 'Saudacao Personalizada',
  difficulty: 'INICIANTE',
  diffColor: 'border-emerald-400 text-emerald-300',
  xp: 40,
  description: 'Use os blocos para criar um programa que le o nome do usuário e imprime uma saudacao personalizada. O programa deve ler a entrada, armazenar em uma variável e imprimir "Olá, {nome}!" na saída.',
  expectedOutput: 'Ola, Maria!',
  testInput: 'Maria',
  requiredBlocks: ['input', 'print'],
  hints: [
    'Use o bloco LER ENTRADA para capturar o nome',
    'Use o bloco PRINT para mostrar a saudacao',
    'No PRINT, escreva Ola, {nome}! para inserir o nome',
  ],
}

function createBlock(typeId) {
  const type = BLOCK_TYPES[typeId]
  return {
    id: `${typeId}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    typeId,
    params: type.params.reduce((acc, p) => {
      acc[p.name] = p.default
      return acc
    }, {}),
  }
}

function evaluateConditionParts(leftVal, op, rightVal) {
  const leftNum = Number(leftVal)
  const rightNum = Number(rightVal)
  const bothNumeric = !isNaN(leftNum) && !isNaN(rightNum)
  const l = bothNumeric ? leftNum : leftVal
  const r = bothNumeric ? rightNum : rightVal
  switch (op) {
    case '==': return l === r
    case '!=': return l !== r
    case '>=': return l >= r
    case '<=': return l <= r
    case '>': return l > r
    case '<': return l < r
  }
  return false
}

function executeBlocks(blocks, testInput) {
  const variables = {}
  const output = []
  const inputLines = (testInput || '').split('\n')
  let inputIndex = 0

  function resolveVal(val) {
    const matches = val.match(/\{(\w+)\}/g)
    if (!matches) return val
    for (const m of matches) {
      const varName = m.slice(1, -1)
      val = val.replace(m, variables[varName] !== undefined ? String(variables[varName]) : '')
    }
    return val
  }

  function execBlock(block) {
    switch (block.typeId) {
      case 'print':
        output.push(resolveVal(block.params.value))
        break
      case 'variable': {
        const val = resolveVal(block.params.value)
        variables[block.params.name] = isNaN(Number(val)) ? val : Number(val)
        break
      }
      case 'input':
        variables[block.params.var] = inputLines[inputIndex] || ''
        inputIndex++
        break
    }
  }

  let i = 0
  while (i < blocks.length) {
    const block = blocks[i]
    switch (block.typeId) {
      case 'print':
      case 'variable':
      case 'input':
        execBlock(block)
        i++
        break
      case 'if': {
        const varName = block.params.variable
        const varVal = variables[varName] !== undefined ? String(variables[varName]) : ''
        const isTrue = evaluateConditionParts(varVal, block.params.operator || '==', block.params.compareValue)
        if (i + 1 < blocks.length) {
          if (isTrue) execBlock(blocks[i + 1])
          i += 2
        } else { i++ }
        break
      }
      case 'loop': {
        const count = parseInt(block.params.count) || 0
        if (i + 1 < blocks.length) {
          for (let iter = 0; iter < count; iter++) {
            execBlock(blocks[i + 1])
          }
          i += 2
        } else { i++ }
        break
      }
      default:
        i++
    }
  }
  return output.join('\n')
}

function validateRequiredBlocks(workspace, requiredBlocks) {
  const usedTypes = workspace.map((b) => b.typeId)
  const missing = requiredBlocks.filter((t) => !usedTypes.includes(t))
  if (missing.length > 0) {
    const labels = missing.map((t) => BLOCK_TYPES[t]?.label || t).join(', ')
    return { valid: false, message: `Blocos obrigatorios faltando: ${labels}. Você deve usar TODOS os blocos exigidos.` }
  }
  let expectedIdx = 0
  for (const type of usedTypes) {
    if (expectedIdx < requiredBlocks.length && type === requiredBlocks[expectedIdx]) {
      expectedIdx++
    }
  }
  if (expectedIdx < requiredBlocks.length) {
    const labels = requiredBlocks.map((t) => BLOCK_TYPES[t]?.label || t).join(' -> ')
    return { valid: false, message: `Ordem incorreta. Os blocos devem seguir: ${labels}` }
  }
  return { valid: true }
}

function getDefinedVars(workspace) {
  const vars = []
  for (const b of workspace) {
    if (b.typeId === 'input' && b.params.var) vars.push(b.params.var)
    if (b.typeId === 'variable' && b.params.name) vars.push(b.params.name)
  }
  return vars
}

export default function BlockExercise() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const trackSlug = searchParams.get('track')
  const lessonId = searchParams.get('lesson')
  const [workspace, setWorkspace] = useState([])
  const [output, setOutput] = useState('')
  const [testResults, setTestResults] = useState(null)
  const [running, setRunning] = useState(false)
  const [showHints, setShowHints] = useState(false)
  const [lessonCompleted, setLessonCompleted] = useState(false)

  const definedVars = getDefinedVars(workspace)

  const addBlock = (typeId) => {
    setWorkspace([...workspace, createBlock(typeId)])
    setOutput('')
    setTestResults(null)
  }

  const removeBlock = (blockId) => {
    setWorkspace(workspace.filter((b) => b.id !== blockId))
    setOutput('')
    setTestResults(null)
  }

  const updateParam = (blockId, paramName, value) => {
    setWorkspace(workspace.map((b) => {
      if (b.id === blockId) {
        return { ...b, params: { ...b.params, [paramName]: value } }
      }
      return b
    }))
    setOutput('')
    setTestResults(null)
  }

  const moveBlock = (index, dir) => {
    const newIndex = index + dir
    if (newIndex < 0 || newIndex >= workspace.length) return
    const newWorkspace = [...workspace]
    const tmp = newWorkspace[index]
    newWorkspace[index] = newWorkspace[newIndex]
    newWorkspace[newIndex] = tmp
    setWorkspace(newWorkspace)
    setOutput('')
    setTestResults(null)
  }

  const insertVarRef = (blockId, varName) => {
    setWorkspace(workspace.map((b) => {
      if (b.id === blockId && b.typeId === 'print') {
        return { ...b, params: { ...b.params, value: b.params.value + `{${varName}}` } }
      }
      return b
    }))
    setOutput('')
    setTestResults(null)
  }

  const handleRun = () => {
    setRunning(true)
    setOutput('Executando...')
    setTestResults(null)

    setTimeout(() => {
      const validation = validateRequiredBlocks(workspace, EXERCISE.requiredBlocks)
      if (!validation.valid) {
        setOutput('Validação falhou')
        setTestResults({
          passed: false,
          message: validation.message,
          expected: EXERCISE.expectedOutput,
          received: '',
        })
        setRunning(false)
        return
      }
      const result = executeBlocks(workspace, EXERCISE.testInput)
      setOutput(result || 'Sem saída')
      const passed = result.trim() === EXERCISE.expectedOutput.trim()
      setTestResults({
        passed,
        message: passed
          ? `Sucesso! Saída correta. +${EXERCISE.xp} XP`
          : 'Saída incorreta. Revise seus blocos.',
        expected: EXERCISE.expectedOutput,
        received: result,
      })
      setRunning(false)

      if (passed && trackSlug && lessonId && !lessonCompleted) {
        api
          .post(`/tracks/${trackSlug}/lessons/${lessonId}/complete`)
          .then(() => setLessonCompleted(true))
          .catch((err) =>
            setOutput((prev) => `${prev}\n\nAviso: não foi possível registrar a conclusão (${getErrorMessage(err)}).`),
          )
      }
    }, 800)
  }

  const handleReset = () => {
    setWorkspace([])
    setOutput('')
    setTestResults(null)
  }

  const renderParam = (block, param) => {
    if (param.type === 'operator') {
      return (
        <div key={param.name} className="flex flex-col">
          <label className="text-[8px] font-bold uppercase text-slate-400 light:text-slate-600">
            {param.label}
          </label>
          <div className="mt-1 flex flex-wrap gap-1">
            {OPERATORS.map((op) => (
              <button
                key={op.value}
                type="button"
                onClick={() => updateParam(block.id, param.name, op.value)}
                className={`pixel-font border-2 px-2 py-1 text-[8px] transition ${
                  block.params[param.name] === op.value
                    ? 'border-neon-yellow bg-neon-yellow/30 text-neon-yellow'
                    : 'border-slate-600 light:border-slate-300 text-slate-400 light:text-slate-600 hover:border-neon-yellow/50'
                }`}
                title={op.label}
              >
                {op.value}
              </button>
            ))}
          </div>
        </div>
      )
    }

    return (
      <div key={param.name} className="flex flex-col">
        <label className="text-[8px] font-bold uppercase text-slate-400 light:text-slate-600">
          {param.label}
        </label>
        <input
          type="text"
          value={block.params[param.name]}
          onChange={(e) => updateParam(block.id, param.name, e.target.value)}
          placeholder={param.placeholder}
          className="border-2 border-slate-600 light:border-slate-300 bg-panel-dark light:bg-slate-100 px-2 py-1 text-xs text-white light:text-slate-900 outline-none focus:border-neon-cyan placeholder:text-slate-600 light:placeholder:text-slate-400"
        />
      </div>
    )
  }

  return (
    <div className="bg-pixel-decor min-h-screen">
      <Header />

      <div className="relative z-10 mx-auto max-w-7xl px-4 py-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <BackButton to="/trilhas" />
            <h1 className="pixel-font text-sm text-neon-cyan [text-shadow:3px_3px_0_rgba(0,0,0,0.8)]">
              {EXERCISE.title}
            </h1>
            <span className="pixel-font border-2 border-neon-pink/60 px-2 py-1 text-[7px] text-neon-pink">
              BLOCOS
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className={`pixel-font border-2 px-2 py-1 text-[7px] ${EXERCISE.diffColor}`}>
              {EXERCISE.difficulty}
            </span>
            <span className="pixel-font border-2 border-neon-yellow/60 px-2 py-1 text-[7px] text-neon-yellow">
              {EXERCISE.xp} XP
            </span>
          </div>
        </div>

        <div className="mb-6 border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 p-6 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]">
          <h2 className="pixel-font mb-4 text-[11px] text-neon-cyan [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">
            ENUNCIADO
          </h2>
          <p className="text-sm leading-relaxed text-slate-300 light:text-slate-700">{EXERCISE.description}</p>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="border-2 border-slate-700 light:border-slate-300 bg-panel-dark light:bg-slate-100 p-3">
              <span className="text-[9px] font-bold uppercase text-slate-400 light:text-slate-600">Entrada de teste</span>
              <pre className="mt-1 text-xs text-neon-cyan">{EXERCISE.testInput}</pre>
            </div>
            <div className="border-2 border-slate-700 light:border-slate-300 bg-panel-dark light:bg-slate-100 p-3">
              <span className="text-[9px] font-bold uppercase text-slate-400 light:text-slate-600">Saída esperada</span>
              <pre className="mt-1 text-xs text-neon-green">{EXERCISE.expectedOutput}</pre>
            </div>
          </div>
          <div className="mt-4 border-2 border-neon-pink/40 bg-neon-pink/5 p-3">
            <span className="text-[9px] font-bold uppercase text-neon-pink">Blocos obrigatorios</span>
            <div className="mt-2 flex flex-wrap gap-2">
              {EXERCISE.requiredBlocks.map((t) => (
                <span key={t} className={`pixel-font border-2 px-2 py-1 text-[7px] ${BLOCK_TYPES[t].color}`}>
                  {BLOCK_TYPES[t].label}
                </span>
              ))}
            </div>
            <p className="mt-2 text-[10px] text-slate-400 light:text-slate-600">
              Você deve usar todos os blocos acima na ordem correta. Não basta apenas imprimir o resultado.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowHints((v) => !v)}
            className="pixel-font mt-4 border-2 border-neon-purple/60 px-3 py-2 text-[8px] text-neon-purple transition hover:bg-neon-purple hover:text-white"
          >
            {showHints ? 'ESCONDER DICAS' : 'MOSTRAR DICAS'}
          </button>
          {showHints && (
            <ul className="mt-3 space-y-2">
              {EXERCISE.hints.map((h, i) => (
                <li key={i} className="flex items-start gap-2 text-xs text-slate-400 light:text-slate-600">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 bg-neon-purple" />
                  {h}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-1">
            <div className="sticky top-4 space-y-4">
              <div className="border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 p-4 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]">
                <h2 className="pixel-font mb-4 text-[10px] text-neon-purple [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">
                  PALETA DE BLOCOS
                </h2>
                <div className="space-y-2">
                  {Object.values(BLOCK_TYPES).map((type) => (
                    <div key={type.id} className="space-y-1">
                      <button
                        type="button"
                        onClick={() => addBlock(type.id)}
                        className={`pixel-font flex w-full items-center justify-between border-4 px-3 py-3 text-[9px] shadow-[0_4px_0_0_rgba(0,0,0,0.5)] transition hover:-translate-y-[1px] active:translate-y-[2px] active:shadow-[0_2px_0_0_rgba(0,0,0,0.5)] ${type.color}`}
                      >
                        <span>{type.label}</span>
                        <span className="text-[12px]">+</span>
                      </button>
                      <p className="px-1 text-[9px] leading-tight text-slate-400 light:text-slate-600">{type.help}</p>
                    </div>
                  ))}
                </div>
              </div>

              {definedVars.length > 0 && (
                <div className="border-4 border-neon-cyan/40 bg-panel light:bg-slate-200 p-4 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]">
                  <h2 className="pixel-font mb-3 text-[9px] text-neon-cyan [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">
                    VARIAVEIS CRIADAS
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {definedVars.map((v) => (
                      <span key={v} className="pixel-font border-2 border-neon-purple/60 bg-neon-purple/15 px-2 py-1 text-[8px] text-neon-purple">
                        {v}
                      </span>
                    ))}
                  </div>
                  <p className="mt-2 text-[9px] leading-tight text-slate-400 light:text-slate-600">
                    Clique em uma variável abaixo do bloco PRINT para inseri-la no texto.
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-2 space-y-4">
            <div className="border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]">
              <div className="flex items-center justify-between border-b-4 border-slate-700 light:border-slate-300 px-4 py-3">
                <h2 className="pixel-font text-[10px] text-neon-cyan [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">
                  AREA DE MONTAGEM
                </h2>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleReset}
                    className="pixel-font border-2 border-rose-500/60 px-3 py-1 text-[7px] text-rose-400 light:text-rose-600 transition hover:bg-rose-500 hover:text-white"
                  >
                    LIMPAR
                  </button>
                  <button
                    type="button"
                    onClick={handleRun}
                    disabled={running || workspace.length === 0}
                    className="pixel-font border-4 border-neon-purple/70 bg-purple-600 px-4 py-2 text-[8px] text-white shadow-[0_4px_0_0_rgba(0,0,0,0.6)] transition hover:brightness-110 active:translate-y-[2px] active:shadow-[0_2px_0_0_rgba(0,0,0,0.6)] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {running ? 'EXECUTANDO...' : 'EXECUTAR'}
                  </button>
                </div>
              </div>

              <div className="min-h-[300px] space-y-2 p-4">
                {workspace.length === 0 ? (
                  <div className="flex h-[280px] items-center justify-center">
                    <p className="pixel-font text-[9px] text-slate-400 light:text-slate-600">
                      Adicione blocos da paleta para comecar
                    </p>
                  </div>
                ) : (
                  workspace.map((block, index) => {
                    const type = BLOCK_TYPES[block.typeId]
                    const isControlBlock = block.typeId === 'if' || block.typeId === 'loop'
                    const hasNext = index < workspace.length - 1
                    return (
                      <div key={block.id}>
                        <div
                          className={`border-4 p-3 shadow-[4px_4px_0_0_rgba(0,0,0,0.5)] ${type.color}`}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex flex-wrap items-center gap-3">
                              <span className="pixel-font text-[8px] opacity-60">
                                {String(index + 1).padStart(2, '0')}
                              </span>
                              <span className="pixel-font text-[9px]">{type.label}</span>
                              {isControlBlock && hasNext && (
                                <span className="pixel-font text-[7px] opacity-50">
                                  {block.typeId === 'if' ? 'controla o próximo' : 'repete o próximo'}
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => moveBlock(index, -1)}
                                disabled={index === 0}
                                className="border-2 border-slate-600 light:border-slate-300 px-2 py-1 text-[8px] text-slate-400 light:text-slate-600 transition hover:text-white light:hover:text-slate-900 disabled:opacity-30"
                              >
                                CIMA
                              </button>
                              <button
                                type="button"
                                onClick={() => moveBlock(index, 1)}
                                disabled={index === workspace.length - 1}
                                className="border-2 border-slate-600 light:border-slate-300 px-2 py-1 text-[8px] text-slate-400 light:text-slate-600 transition hover:text-white light:hover:text-slate-900 disabled:opacity-30"
                              >
                                BAIXO
                              </button>
                              <button
                                type="button"
                                onClick={() => removeBlock(block.id)}
                                className="border-2 border-rose-500/60 px-2 py-1 text-[8px] text-rose-400 light:text-rose-600 transition hover:bg-rose-500 hover:text-white"
                              >
                                X
                              </button>
                            </div>
                          </div>

                          <div className="mt-2 flex flex-wrap items-end gap-3">
                            {type.params.map((param) => renderParam(block, param))}
                          </div>

                          {block.typeId === 'print' && definedVars.length > 0 && (
                            <div className="mt-2 flex flex-wrap items-center gap-1">
                              <span className="text-[8px] text-slate-400 light:text-slate-600">Inserir variável:</span>
                              {definedVars.map((v) => (
                                <button
                                  key={v}
                                  type="button"
                                  onClick={() => insertVarRef(block.id, v)}
                                  className="pixel-font border-2 border-neon-purple/40 px-1.5 py-0.5 text-[7px] text-neon-purple transition hover:bg-neon-purple hover:text-white"
                                >
                                  {v}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>

                        {isControlBlock && hasNext && (
                          <div className="flex justify-center py-1">
                            <div className={`h-4 w-1 ${block.typeId === 'if' ? 'bg-neon-yellow/50' : 'bg-neon-pink/50'}`} />
                          </div>
                        )}
                      </div>
                    )
                  })
                )}
              </div>
            </div>

            <div className="border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 p-4 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]">
              <h2 className="pixel-font mb-3 text-[10px] text-neon-cyan [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">
                SAÍDA
              </h2>
              <pre className="min-h-[80px] overflow-auto bg-panel-dark light:bg-slate-100 p-3 text-xs text-slate-300 light:text-slate-700">
                {output || 'Aguardando execução...'}
              </pre>

              {testResults && (
                <div className={`mt-4 border-4 p-4 ${testResults.passed ? 'border-neon-green/60 bg-neon-green/10' : 'border-rose-500 bg-rose-500/10'}`}>
                  <div className="flex items-center gap-2">
                    <span className={`h-3 w-3 ${testResults.passed ? 'bg-neon-green' : 'bg-rose-500'}`} />
                    <span className={`pixel-font text-[10px] ${testResults.passed ? 'text-neon-green' : 'text-rose-400 light:text-rose-600'}`}>
                      {testResults.passed ? 'SUCESSO' : 'FALHOU'}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-slate-300 light:text-slate-700">{testResults.message}</p>
                  {!testResults.passed && (
                    <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <div className="border-2 border-slate-700 light:border-slate-300 bg-panel-dark light:bg-slate-100 p-2">
                        <span className="text-[8px] font-bold uppercase text-slate-400 light:text-slate-600">Esperado</span>
                        <pre className="mt-1 text-xs text-neon-green">{testResults.expected}</pre>
                      </div>
                      <div className="border-2 border-slate-700 light:border-slate-300 bg-panel-dark light:bg-slate-100 p-2">
                        <span className="text-[8px] font-bold uppercase text-slate-400 light:text-slate-600">Recebido</span>
                        <pre className="mt-1 text-xs text-rose-400 light:text-rose-600">{testResults.received}</pre>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {lessonCompleted && (
                <div className="mt-4 border-4 border-neon-green bg-neon-green/10 p-4 shadow-[4px_4px_0_0_rgba(74,222,128,0.3)]">
                  <p className="pixel-font text-[10px] text-neon-green">MISSÃO CONCLUÍDA — TENTATIVA FINALIZADA</p>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300 light:text-slate-700">
                    A saída ficou igual à esperada e a lição foi registrada. A próxima lição da trilha está liberada.
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate(`/trilhas/${trackSlug}`)}
                    className="pixel-font mt-4 border-4 border-neon-green/70 bg-neon-green px-4 py-2 text-[9px] text-slate-950 shadow-[0_4px_0_0_rgba(0,0,0,0.6)] transition hover:brightness-110 active:translate-y-[2px] active:shadow-[0_2px_0_0_rgba(0,0,0,0.6)]"
                  >
                    VOLTAR PARA A TRILHA
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
