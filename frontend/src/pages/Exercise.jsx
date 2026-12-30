import { useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import Editor from '@monaco-editor/react'
import '../lib/monaco.js'
import Header from '../components/Header.jsx'
import BackButton from '../components/BackButton.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useTheme } from '../context/ThemeContext.jsx'
import api, { getErrorMessage } from '../api/client.js'

const LANGUAGE_MAP = {
  Python: { monaco: 'python', ext: 'py', template: 'def main():\n    pass\n\nif __name__ == "__main__":\n    main()\n' },
  Java: { monaco: 'java', ext: 'java', template: 'public class Main {\n    public static void main(String[] args) {\n        \n    }\n}\n' },
  JavaScript: { monaco: 'javascript', ext: 'js', template: 'function main() {\n    \n}\n\nmain();\n' },
  C: { monaco: 'c', ext: 'c', template: '#include <stdio.h>\n\nint main() {\n    \n    return 0;\n}\n' },
}

const EXERCISE = {
  title: 'Soma de Dois Números',
  difficulty: 'INICIANTE',
  diffColor: 'border-emerald-400 text-emerald-300',
  xp: 50,
  description: 'Você recebe dois números inteiros como entrada. Seu objetivo é escrever um programa que leia esses dois números da entrada padrão (separados por espaço) e imprima a soma na saída padrão.',
  examples: [
    { input: '3 5', output: '8', explanation: '3 + 5 = 8' },
    { input: '10 -2', output: '8', explanation: '10 + (-2) = 8' },
    { input: '0 0', output: '0', explanation: '0 + 0 = 0' },
  ],
  constraints: [
    '-10^9 <= A, B <= 10^9',
    'O resultado deve ser um número inteiro',
  ],
  starterCode: {
    Python: 'def main():\n    a, b = map(int, input().split())\n    print(a + b)\n\nif __name__ == "__main__":\n    main()\n',
    Java: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int a = sc.nextInt();\n        int b = sc.nextInt();\n        System.out.println(a + b);\n    }\n}\n',
    JavaScript: 'function main() {\n    const input = require("fs").readFileSync(0, "utf8").trim();\n    const [a, b] = input.split(/\\s+/).map(Number);\n    console.log(a + b);\n}\n\nmain();\n',
    C: '#include <stdio.h>\n\nint main() {\n    int a, b;\n    scanf("%d %d", &a, &b);\n    printf("%d\\n", a + b);\n    return 0;\n}\n',
  },
}

export default function Exercise() {
  const { user } = useAuth()
  const { isDark } = useTheme()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const trackSlug = searchParams.get('track')
  const lessonId = searchParams.get('lesson')
  const userLang = user?.preferred_language || 'Python'
  const [language] = useState(userLang)
  const [code, setCode] = useState(EXERCISE.starterCode[userLang] || '')
  const [output, setOutput] = useState('')
  const [running, setRunning] = useState(false)
  const [testResults, setTestResults] = useState(null)
  const [lessonCompleted, setLessonCompleted] = useState(false)
  const editorRef = useRef(null)

  const langConfig = LANGUAGE_MAP[language] || LANGUAGE_MAP.Python

  const handleEditorMount = (editor) => {
    editorRef.current = editor
  }

  const handleRun = async () => {
    setRunning(true)
    setOutput('Executando os testes...\n')
    setTestResults(null)
    try {
      const { data } = await api.post('/code/test', {
        language,
        code,
        mode: 'stdin',
        function_name: 'main',
        test_cases: EXERCISE.examples.map((ex) => ({
          input: ex.input,
          expected_output: ex.output,
        })),
      })
      const results = data.results || []
      const allPassed = results.length > 0 && results.every((r) => r.passed)
      const first = results[0]
      setOutput(
        first
          ? `Teste 1 (entrada oculta)\nEsperado: ${first.expected}\nRecebido: ${first.received || '(vazio)'}` +
              (first.error ? `\n\nERRO:\n${first.error}` : '')
          : 'Nenhum teste executado.',
      )
      setTestResults({
        passed: allPassed,
        message: allPassed
          ? `Todos os ${results.length} testes passaram! +${EXERCISE.xp} XP`
          : `${data.passed} de ${data.total} testes passaram. A entrada de cada teste é injetada automaticamente: não fixe valores no código.`,
        tests: results.map((r) => ({
          name: `Teste ${r.index + 1}`,
          expected: r.expected,
          received: r.received,
          passed: r.passed,
          error: r.error,
        })),
      })

      if (allPassed && trackSlug && lessonId && !lessonCompleted) {
        try {
          await api.post(`/tracks/${trackSlug}/lessons/${lessonId}/complete`)
          setLessonCompleted(true)
        } catch (err) {
          setOutput((prev) => `${prev}\n\nAviso: não foi possível registrar a conclusão da lição (${getErrorMessage(err)}).`)
        }
      }
    } catch (err) {
      setOutput(`Erro ao executar: ${getErrorMessage(err)}`)
    } finally {
      setRunning(false)
    }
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

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="space-y-4">
            <div className="border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 p-6 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]">
              <h2 className="pixel-font mb-4 text-[11px] text-neon-cyan [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">
                ENUNCIADO
              </h2>
              <p className="text-sm leading-relaxed text-slate-300 light:text-slate-700">{EXERCISE.description}</p>
            </div>

            <div className="border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 p-6 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]">
              <h2 className="pixel-font mb-4 text-[11px] text-neon-purple [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">
                EXEMPLOS
              </h2>
              <div className="space-y-3">
                {EXERCISE.examples.map((ex, i) => (
                  <div key={i} className="border-2 border-slate-700 light:border-slate-300 bg-panel-dark light:bg-slate-100 p-3">
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                      <div>
                        <span className="text-[9px] font-bold uppercase text-slate-400 light:text-slate-600">Entrada</span>
                        <pre className="mt-1 text-xs text-neon-cyan">{ex.input}</pre>
                      </div>
                      <div>
                        <span className="text-[9px] font-bold uppercase text-slate-400 light:text-slate-600">Saída</span>
                        <pre className="mt-1 text-xs text-neon-green">{ex.output}</pre>
                      </div>
                      <div>
                        <span className="text-[9px] font-bold uppercase text-slate-400 light:text-slate-600">Explicação</span>
                        <pre className="mt-1 text-xs text-slate-400 light:text-slate-600">{ex.explanation}</pre>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 p-6 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]">
              <h2 className="pixel-font mb-4 text-[11px] text-neon-pink [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">
                REGRAS
              </h2>
              <ul className="space-y-2">
                {EXERCISE.constraints.map((c, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-slate-400 light:text-slate-600">
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 bg-neon-pink" />
                    {c}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="space-y-4">
            <div className="border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]">
              <div className="flex items-center justify-between border-b-4 border-slate-700 light:border-slate-300 px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="pixel-font border-2 border-neon-cyan bg-slate-800 light:bg-slate-200 px-2 py-1 text-[7px] text-neon-cyan">
                    {language}
                  </span>
                </div>
                <span className="pixel-font text-[7px] text-slate-400 light:text-slate-600">
                  {langConfig.ext.toUpperCase()}
                </span>
              </div>

              <div className="h-[400px] overflow-hidden">
                <Editor
                  height="400px"
                  language={langConfig.monaco}
                  value={code}
                  onMount={handleEditorMount}
                  onChange={(val) => setCode(val || '')}
                  theme={isDark ? 'vs-dark' : 'vs'}
                  options={{
                    fontFamily: '"Press Start 2P", "Courier New", monospace',
                    fontSize: 13,
                    minimap: { enabled: false },
                    scrollBeyondLastLine: false,
                    padding: { top: 12, bottom: 12 },
                    lineNumbers: 'on',
                    renderWhitespace: 'selection',
                    tabSize: 4,
                    automaticLayout: true,
                  }}
                />
              </div>

              <div className="flex items-center justify-between border-t-4 border-slate-700 light:border-slate-300 px-4 py-3">
                <span className="pixel-font text-[7px] text-slate-400 light:text-slate-600">
                  {code.split('\n').length} linhas
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleRun}
                    disabled={running}
                    className="pixel-font border-4 border-neon-cyan/60 bg-panel-dark light:bg-slate-100 px-4 py-2 text-[8px] text-neon-cyan shadow-[0_4px_0_0_rgba(0,0,0,0.6)] transition hover:bg-neon-cyan hover:text-slate-950 active:translate-y-[2px] active:shadow-[0_2px_0_0_rgba(0,0,0,0.6)] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {running ? 'EXECUTANDO...' : 'EXECUTAR'}
                  </button>
                  <button
                    type="button"
                    onClick={handleRun}
                    disabled={running}
                    className="pixel-font border-4 border-neon-purple/70 bg-purple-600 px-4 py-2 text-[8px] text-white shadow-[0_4px_0_0_rgba(0,0,0,0.6)] transition hover:brightness-110 active:translate-y-[2px] active:shadow-[0_2px_0_0_rgba(0,0,0,0.6)] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    ENVIAR
                  </button>
                </div>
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

                  <div className="mt-4 space-y-2">
                    {testResults.tests.map((test, i) => (
                      <div key={i} className="border-2 border-slate-700 light:border-slate-300 bg-panel-dark light:bg-slate-100 p-2">
                        <div className="flex flex-wrap items-center gap-3">
                          <span className={`h-2 w-2 shrink-0 ${test.passed ? 'bg-neon-green' : 'bg-rose-500'}`} />
                          <span className="pixel-font text-[8px] text-slate-400 light:text-slate-600">{test.name}</span>
                          <span className="pixel-font text-[7px] text-slate-400 light:text-slate-600">ENTRADA OCULTA</span>
                          <span className="text-[10px] text-slate-400 light:text-slate-600">
                            Esperado: <span className="text-neon-green">{test.expected}</span>
                          </span>
                          <span className="text-[10px] text-slate-400 light:text-slate-600">
                            Recebido: <span className={test.passed ? 'text-neon-green' : 'text-rose-400 light:text-rose-600'}>{test.received || '(vazio)'}</span>
                          </span>
                        </div>
                        {!test.passed && test.error && (
                          <pre className="mt-2 overflow-x-auto whitespace-pre-wrap border-2 border-rose-500/30 bg-panel light:bg-slate-200 p-2 text-[10px] text-rose-300 light:text-rose-600">{test.error}</pre>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {lessonCompleted && (
                <div className="mt-4 border-4 border-neon-green bg-neon-green/10 p-4 shadow-[4px_4px_0_0_rgba(74,222,128,0.3)]">
                  <p className="pixel-font text-[10px] text-neon-green">MISSÃO CONCLUÍDA — TENTATIVA FINALIZADA</p>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300 light:text-slate-700">
                    Os {testResults?.tests?.length || 3} testes passaram e a lição foi registrada. A próxima lição da trilha está liberada.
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
