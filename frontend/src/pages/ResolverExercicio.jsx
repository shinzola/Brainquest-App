import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Header from '../components/Header.jsx'
import Alert from '../components/Alert.jsx'
import { getErrorMessage } from '../api/client.js'
import api from '../api/client.js'

const BLOCK_DEFS = {
  PRINT: { label: 'IMPRIMIR', template: 'print("{val}")', hasInput: true },
  VAR: { label: 'VARIAVEL', template: '{name} = {val}', hasInput: true },
  SE: { label: 'SE', template: 'if {cond}:\n    {body}', hasInput: true },
  LOOP: { label: 'LOOP', template: 'for i in range({n}):\n    {body}', hasInput: true },
  LER: { label: 'LER', template: '{name} = input()', hasInput: true },
}

function generateBlockCode(blocks) {
  let code = ''
  for (const b of blocks) {
    const def = BLOCK_DEFS[b.type]
    if (!def) continue
    if (def.hasInput) {
      code += def.template.replace(/\{val\}/g, b.value || '').replace(/\{name\}/g, b.value || 'x').replace(/\{cond\}/g, b.value || 'True').replace(/\{n\}/g, b.value || '1').replace(/\{body\}/g, b.value || 'pass')
    } else {
      code += def.template
    }
    code += '\n'
  }
  return code
}

export default function ResolverExercicio() {
  const { salaId, exerciseId } = useParams()
  const navigate = useNavigate()

  const [exercise, setExercise] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [code, setCode] = useState('')
  const [runResult, setRunResult] = useState(null)
  const [runLoading, setRunLoading] = useState(false)
  const [solved, setSolved] = useState(false)

  const [quizAnswers, setQuizAnswers] = useState({})
  const [quizResult, setQuizResult] = useState(null)

  const [workspace, setWorkspace] = useState([])
  const [blockInput, setBlockInput] = useState('')

  const fetchExercise = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const { data } = await api.get(`/classrooms/${salaId}/exercises/${exerciseId}`)
      setExercise(data)
      if (data.type === 'code' && data.content?.starter_code) {
        setCode(data.content.starter_code)
      } else if (data.type === 'code') {
        setCode('')
      }
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [salaId, exerciseId])

  useEffect(() => {
    fetchExercise()
  }, [fetchExercise])

  const handleRunCode = async () => {
    setRunLoading(true)
    setRunResult(null)
    setError('')
    try {
      const { data } = await api.post('/code/run', {
        language: exercise.language || 'Python',
        code,
        input: exercise.content?.test_input || '',
      })
      setRunResult(data)
      const expected = (exercise.content?.expected_output || '').trim()
      const actual = (data.output || '').trim()
      if (expected && actual === expected) {
        setSolved(true)
      }
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setRunLoading(false)
    }
  }

  const handleSubmitQuiz = () => {
    const questions = exercise.content?.questions || []
    let correct = 0
    for (let i = 0; i < questions.length; i++) {
      if (quizAnswers[i] === questions[i].correct_index) correct++
    }
    setQuizResult({ correct, total: questions.length })
    if (correct === questions.length) setSolved(true)
  }

  const handleRunBlocks = async () => {
    setRunLoading(true)
    setRunResult(null)
    setError('')
    const generatedCode = generateBlockCode(workspace)
    try {
      const { data } = await api.post('/code/run', {
        language: 'Python',
        code: generatedCode,
        input: '',
      })
      setRunResult(data)
      const expected = (exercise.content?.expected_output || '').trim()
      const actual = (data.output || '').trim()
      if (expected && actual === expected) {
        setSolved(true)
      }
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setRunLoading(false)
    }
  }

  const addBlock = (blockType) => {
    setWorkspace([...workspace, { type: blockType, value: blockInput }])
    setBlockInput('')
  }

  const removeBlock = (idx) => {
    setWorkspace(workspace.filter((_, i) => i !== idx))
  }

  if (loading) {
    return (
      <div className="bg-pixel-decor min-h-screen">
        <Header />
        <div className="pixel-font p-12 text-center text-[10px] text-slate-400 light:text-slate-600">Carregando exercicio...</div>
      </div>
    )
  }

  if (error && !exercise) {
    return (
      <div className="bg-pixel-decor min-h-screen">
        <Header />
        <div className="relative z-10 mx-auto max-w-3xl px-4 py-8">
          <Alert>{error}</Alert>
          <button
            type="button"
            onClick={() => navigate(`/salas/${salaId}`)}
            className="pixel-font mt-4 border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 px-4 py-2 text-[10px] text-neon-cyan transition hover:border-neon-cyan/60"
          >
            Voltar para a sala
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-pixel-decor min-h-screen">
      <Header />

      <div className="relative z-10 mx-auto max-w-4xl px-4 py-8">
        <button
          type="button"
          onClick={() => navigate(`/salas/${salaId}`)}
          className="pixel-font mb-6 border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 px-3 py-2 text-[9px] text-slate-300 light:text-slate-700 transition hover:border-neon-cyan/60 hover:text-white light:hover:text-slate-900"
        >
          {'< Voltar para a sala'}
        </button>

        {solved && (
          <div className="mb-6 border-4 border-neon-green bg-neon-green/10 px-4 py-3 text-xs font-bold uppercase tracking-wide text-neon-green shadow-[4px_4px_0_0_rgba(74,222,128,0.3)]">
            Exercicio concluido! Voce acertou!
          </div>
        )}

        {exercise && (
          <>
            <div className="mb-6 border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 p-6 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]">
              <div className="mb-2 flex flex-wrap items-center gap-3">
                <span className="pixel-font border-2 border-slate-600 light:border-slate-300 bg-panel-dark light:bg-slate-100 px-2 py-1 text-[8px] uppercase text-neon-cyan">
                  {exercise.type === 'code' ? 'Codigo' : exercise.type === 'quiz' ? 'Quiz' : 'Blocos'}
                </span>
                {exercise.language && (
                  <span className="pixel-font border-2 border-slate-600 light:border-slate-300 bg-panel-dark light:bg-slate-100 px-2 py-1 text-[8px] text-slate-300 light:text-slate-700">
                    {exercise.language}
                  </span>
                )}
              </div>
              <h1 className="pixel-font text-sm text-neon-cyan [text-shadow:3px_3px_0_rgba(0,0,0,0.8)]">
                {exercise.title}
              </h1>
              {exercise.description && (
                <p className="mt-2 text-xs text-slate-400 light:text-slate-600">{exercise.description}</p>
              )}
            </div>

            {exercise.type === 'code' && (
              <div className="space-y-4">
                <div className="border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 p-6 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]">
                  <h3 className="pixel-font mb-3 text-[10px] text-neon-cyan [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">
                    ENUNCIADO
                  </h3>
                  <p className="text-sm text-slate-200 light:text-slate-800">{exercise.content?.statement}</p>
                  <div className="mt-4">
                    <span className="pixel-font text-[8px] text-neon-yellow">SAIDA ESPERADA:</span>
                    <pre className="mt-2 border-4 border-slate-700 light:border-slate-300 bg-panel-dark light:bg-slate-100 p-3 text-sm text-neon-green overflow-x-auto">
{exercise.content?.expected_output}
                    </pre>
                  </div>
                </div>

                <div className="border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 p-6 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]">
                  <h3 className="pixel-font mb-3 text-[10px] text-neon-purple [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">
                    SEU CODIGO ({exercise.language})
                  </h3>
                  <textarea
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    rows={12}
                    spellCheck={false}
                    className="w-full resize-none border-4 border-slate-600 light:border-slate-300 bg-panel-dark light:bg-slate-100 p-3 font-mono text-sm text-slate-100 light:text-slate-900 outline-none transition focus:border-neon-cyan focus:shadow-[0_0_0_3px_rgba(34,211,238,0.15)]"
                    placeholder="Escreva seu codigo aqui..."
                  />
                  <div className="mt-4">
                    <button
                      type="button"
                      onClick={handleRunCode}
                      disabled={runLoading}
                      className="pixel-font border-4 border-neon-green/70 bg-neon-green px-6 py-2.5 text-[10px] text-white shadow-[0_4px_0_0_rgba(0,0,0,0.6)] transition hover:brightness-110 active:translate-y-[2px] active:shadow-[0_2px_0_0_rgba(0,0,0,0.6)] disabled:opacity-60"
                    >
                      {runLoading ? 'Executando...' : 'Executar'}
                    </button>
                  </div>
                </div>

                {runResult && (
                  <div className="border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 p-6 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]">
                    <h3 className="pixel-font mb-3 text-[10px] text-neon-cyan [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">
                      RESULTADO
                    </h3>
                    {runResult.error && (
                      <div className="mb-3">
                        <span className="pixel-font text-[8px] text-rose-400 light:text-rose-600">ERRO:</span>
                        <pre className="mt-1 border-4 border-rose-500/30 bg-panel-dark light:bg-slate-100 p-3 text-xs text-rose-300 light:text-rose-600 overflow-x-auto">{runResult.error}</pre>
                      </div>
                    )}
                    <div>
                      <span className="pixel-font text-[8px] text-neon-green">SAIDA:</span>
                      <pre className="mt-1 border-4 border-slate-700 light:border-slate-300 bg-panel-dark light:bg-slate-100 p-3 text-sm text-neon-green overflow-x-auto">{runResult.output || '(sem saida)'}</pre>
                    </div>
                    {solved && (
                      <p className="pixel-font mt-3 text-[9px] text-neon-green">Saida correta! Exercicio resolvido!</p>
                    )}
                    {!solved && runResult.output && (
                      <p className="pixel-font mt-3 text-[9px] text-rose-400 light:text-rose-600">Saida incorreta. Tente novamente.</p>
                    )}
                  </div>
                )}
              </div>
            )}

            {exercise.type === 'quiz' && (
              <div className="space-y-4">
                {(exercise.content?.questions || []).map((q, qIdx) => (
                  <div key={qIdx} className="border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 p-6 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]">
                    <h3 className="pixel-font mb-4 text-[10px] text-neon-yellow [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">
                      {qIdx + 1}. {q.question}
                    </h3>
                    <div className="space-y-2">
                      {q.options.map((opt, optIdx) => {
                        const selected = quizAnswers[qIdx] === optIdx
                        const showResult = quizResult !== null
                        const isCorrect = q.correct_index === optIdx
                        let cls = 'border-slate-600 light:border-slate-300 bg-panel-dark light:bg-slate-100 text-white light:text-slate-900 hover:border-slate-400 light:hover:border-slate-500'
                        if (selected && !showResult) cls = 'border-neon-cyan bg-slate-800 light:bg-slate-200 text-neon-cyan'
                        if (showResult && isCorrect) cls = 'border-neon-green bg-neon-green/10 text-neon-green'
                        if (showResult && selected && !isCorrect) cls = 'border-rose-500 bg-rose-500/10 text-rose-400 light:text-rose-600'
                        return (
                          <button
                            key={optIdx}
                            type="button"
                            disabled={showResult}
                            onClick={() => setQuizAnswers({ ...quizAnswers, [qIdx]: optIdx })}
                            className={`pixel-font flex w-full items-center gap-3 border-4 px-4 py-3 text-left text-[9px] transition ${cls} disabled:cursor-default`}
                          >
                            <span className="flex h-6 w-6 shrink-0 items-center justify-center border-2 border-current text-[8px]">
                              {String.fromCharCode(65 + optIdx)}
                            </span>
                            <span className="flex-1">{opt}</span>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                ))}
                {quizResult ? (
                  <div className="border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 p-6 text-center shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]">
                    <p className="pixel-font text-[11px] text-neon-cyan">
                      Voce acertou {quizResult.correct} de {quizResult.total}!
                    </p>
                    {quizResult.correct === quizResult.total ? (
                      <p className="pixel-font mt-2 text-[9px] text-neon-green">Resposta perfeita!</p>
                    ) : (
                      <button
                        type="button"
                        onClick={() => { setQuizAnswers({}); setQuizResult(null); setSolved(false) }}
                        className="pixel-font mt-4 border-4 border-slate-600 light:border-slate-300 bg-panel-dark light:bg-slate-100 px-4 py-2 text-[9px] text-neon-cyan transition hover:border-neon-cyan/60"
                      >
                        Tentar novamente
                      </button>
                    )}
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={handleSubmitQuiz}
                    disabled={Object.keys(quizAnswers).length < (exercise.content?.questions || []).length}
                    className="pixel-font w-full border-4 border-neon-purple/70 bg-neon-purple py-3 text-[10px] text-white shadow-[0_4px_0_0_rgba(0,0,0,0.6)] transition hover:brightness-110 active:translate-y-[2px] disabled:opacity-60"
                  >
                    Enviar respostas
                  </button>
                )}
              </div>
            )}

            {exercise.type === 'block' && (
              <div className="space-y-4">
                <div className="border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 p-6 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]">
                  <h3 className="pixel-font mb-3 text-[10px] text-neon-cyan [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">
                    ENUNCIADO
                  </h3>
                  <p className="text-sm text-slate-200 light:text-slate-800">{exercise.content?.statement}</p>
                  <div className="mt-4">
                    <span className="pixel-font text-[8px] text-neon-yellow">SAIDA ESPERADA:</span>
                    <pre className="mt-2 border-4 border-slate-700 light:border-slate-300 bg-panel-dark light:bg-slate-100 p-3 text-sm text-neon-green overflow-x-auto">
{exercise.content?.expected_output}
                    </pre>
                  </div>
                </div>

                <div className="border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 p-6 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]">
                  <h3 className="pixel-font mb-4 text-[10px] text-neon-green [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">
                    BLOCOS DISPONIVEIS
                  </h3>
                  <div className="mb-4 flex flex-wrap gap-2">
                    {(exercise.content?.available_blocks || []).map((blockType) => {
                      const def = BLOCK_DEFS[blockType]
                      if (!def) return null
                      return (
                        <button
                          key={blockType}
                          type="button"
                          onClick={() => addBlock(blockType)}
                          className="pixel-font border-4 border-neon-green/60 bg-slate-800 light:bg-slate-200 px-3 py-2 text-[8px] text-neon-green transition hover:border-neon-green hover:bg-neon-green/10 active:translate-y-[2px]"
                        >
                          {def.label}
                        </button>
                      )
                    })}
                  </div>
                  <input
                    value={blockInput}
                    onChange={(e) => setBlockInput(e.target.value)}
                    placeholder="Valor para o proximo bloco (ex: Hello World)"
                    className="mb-4 w-full border-4 border-slate-600 light:border-slate-300 bg-panel-dark light:bg-slate-100 px-3 py-2 text-sm text-slate-100 light:text-slate-900 placeholder-slate-500 light:placeholder-slate-400 outline-none focus:border-neon-cyan"
                  />

                  <h3 className="pixel-font mb-3 text-[10px] text-neon-purple [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">
                    MONTAGEM
                  </h3>
                  {workspace.length === 0 ? (
                    <p className="pixel-font text-[9px] text-slate-400 light:text-slate-600">Selecione blocos acima para comecar.</p>
                  ) : (
                    <div className="space-y-2">
                      {workspace.map((b, idx) => {
                        const def = BLOCK_DEFS[b.type]
                        return (
                          <div key={idx} className="flex items-center gap-2 border-4 border-slate-700 light:border-slate-300 bg-panel-dark light:bg-slate-100 px-3 py-2">
                            <span className="pixel-font text-[8px] text-neon-green">{def?.label}</span>
                            <span className="text-xs text-slate-300 light:text-slate-700">{b.value || '(vazio)'}</span>
                            <button
                              type="button"
                              onClick={() => removeBlock(idx)}
                              className="pixel-font ml-auto border-2 border-rose-500/50 px-2 py-0.5 text-[7px] text-rose-400 light:text-rose-600 transition hover:border-rose-500"
                            >
                              X
                            </button>
                          </div>
                        )
                      })}
                    </div>
                  )}
                  <div className="mt-4">
                    <button
                      type="button"
                      onClick={handleRunBlocks}
                      disabled={runLoading || workspace.length === 0}
                      className="pixel-font border-4 border-neon-green/70 bg-neon-green px-6 py-2.5 text-[10px] text-white shadow-[0_4px_0_0_rgba(0,0,0,0.6)] transition hover:brightness-110 active:translate-y-[2px] disabled:opacity-60"
                    >
                      {runLoading ? 'Executando...' : 'Executar blocos'}
                    </button>
                  </div>
                </div>

                {runResult && (
                  <div className="border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 p-6 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]">
                    <h3 className="pixel-font mb-3 text-[10px] text-neon-cyan [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">
                      RESULTADO
                    </h3>
                    {runResult.error && (
                      <pre className="mb-3 border-4 border-rose-500/30 bg-panel-dark light:bg-slate-100 p-3 text-xs text-rose-300 light:text-rose-600 overflow-x-auto">{runResult.error}</pre>
                    )}
                    <pre className="border-4 border-slate-700 light:border-slate-300 bg-panel-dark light:bg-slate-100 p-3 text-sm text-neon-green overflow-x-auto">{runResult.output || '(sem saida)'}</pre>
                    {solved && (
                      <p className="pixel-font mt-3 text-[9px] text-neon-green">Saida correta! Exercicio resolvido!</p>
                    )}
                    {!solved && runResult.output && (
                      <p className="pixel-font mt-3 text-[9px] text-rose-400 light:text-rose-600">Saida incorreta. Tente novamente.</p>
                    )}
                  </div>
                )}
              </div>
            )}

            <Alert>{error}</Alert>
          </>
        )}
      </div>
    </div>
  )
}
