// Executa Python de verdade no navegador (Pyodide), fora da página principal.
const EXECUTOR = `
import io, sys, traceback

def executar(codigo, entrada):
    saida, erro, status = io.StringIO(), "", 0
    antes = sys.stdout, sys.stderr, sys.stdin
    sys.stdout, sys.stderr, sys.stdin = saida, saida, io.StringIO(entrada)
    try:
        exec(compile(codigo, "main.py", "exec"), {"__name__": "__main__"})
    except SystemExit as e:
        status = e.code if isinstance(e.code, int) else (0 if e.code is None else 1)
    except BaseException as e:
        tb = e.__traceback__.tb_next if e.__traceback__ else None
        erro, status = "".join(traceback.format_exception(type(e), e, tb)), 1
    finally:
        sys.stdout, sys.stderr, sys.stdin = antes
    return [saida.getvalue(), erro, status]
`

const pronto = (async () => {
  const { loadPyodide } = await import(/* @vite-ignore */ `${self.location.origin}/pyodide/pyodide.mjs`)
  const py = await loadPyodide({ indexURL: `${self.location.origin}/pyodide/` })
  py.runPython(EXECUTOR)
  return py.globals.get('executar')
})()

pronto.then(
  () => self.postMessage({ tipo: 'pronto' }),
  (e) => self.postMessage({ tipo: 'falha', erro: String(e?.message || e) }),
)

self.onmessage = async ({ data }) => {
  const executar = await pronto
  const resultado = executar(data.codigo, data.entrada)
  const [output, error, exit_code] = resultado.toJs()
  resultado.destroy()
  self.postMessage({ tipo: 'resultado', id: data.id, output, error, exit_code })
}
