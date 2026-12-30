import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Header from '../components/Header.jsx'
import BackButton from '../components/BackButton.jsx'
import Alert from '../components/Alert.jsx'
import { getErrorMessage } from '../api/client.js'
import api from '../api/client.js'
import { useToast } from '../context/ToastContext.jsx'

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

const STATUS_STYLES = {
  CORRECT: 'border-neon-green bg-neon-green/10 text-neon-green',
  PARTIAL: 'border-neon-yellow bg-neon-yellow/10 text-neon-yellow',
  INCORRECT: 'border-rose-500 bg-rose-500/10 text-rose-400 light:text-rose-600',
}

export default function ResolverExercicio() {
  const { salaId, exerciseId } = useParams()
  const navigate = useNavigate()
  const { push: pushToast } = useToast()

  const [exercise, setExercise] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [templates, setTemplates] = useState({})
  const [language, setLanguage] = useState('Python')
  const [code, setCode] = useState('')
  const [runResult, setRunResult] = useState(null)
  const [testResults, setTestResults] = useState(null)
  const [runLoading, setRunLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [solved, setSolved] = useState(false)
  const [feedback, setFeedback] = useState(null)

  const [quizAnswers, setQuizAnswers] = useState({})
  const [quizResult, setQuizResult] = useState(null)

  const [workspace, setWorkspace] = useState([])
  const [blockInput, setBlockInput] = useState('')

  const availableLanguages =
    exercise?.type === 'code' && Array.isArray(exercise.content?.languages) && exercise.content.languages.length
      ? exercise.content.languages
      : [exercise?.language || 'Python']

  const fetchExercise = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const { data } = await api.get(`/classrooms/${salaId}/exercises/${exerciseId}`)
      setExercise(data)
      if (data.type === 'code') {
        const langs =
          Array.isArray(data.content?.languages) && data.content.languages.length
            ? data.content.languages
            : [data.language || 'Python']
        const first = langs[0]
        const content = data.content || {}
        const isFunction = content.mode === 'function'
        const templRes = await api
          .get('/code/templates', {
            params: isFunction
              ? {
                  mode: 'function',
                  function_name: content.function_name || '',
                  params: (content.params || []).join(','),
                }
              : { mode: 'stdin' },
          })
          .catch(() => ({ data: {} }))
        setTemplates(templRes.data || {})
        setLanguage(first)
        setCode((templRes.data && templRes.data[first]) || '')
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

  const notifyAchievements = (list) => {
    if (!Array.isArray(list)) return
    for (const ach of list) {
      pushToast({
        type: 'achievement',
        title: `Conquista desbloqueada: ${ach.title}`,
        description: ach.description,
      })
    }
  }

  const notifyXp = (xpEarned) => {
    if (xpEarned > 0) {
      pushToast({
        type: 'xp',
        title: `+${xpEarned} XP`,
        description: 'Exercício resolvido com sucesso!',
      })
    }
  }

  const changeLanguage = (lang) => {
    setLanguage(lang)
    setCode(templates[lang] || '')
    setRunResult(null)
    setTestResults(null)
    setFeedback(null)
  }

  const handleRunCode = async () => {
    setRunLoading(true)
    setRunResult(null)
    setTestResults(null)
    setError('')
    try {
      const content = exercise.content || {}
      const { data } = await api.post('/code/test', {
        language,
        code,
        mode: content.mode === 'function' ? 'function' : 'stdin',
        function_name: content.function_name || 'main',
        test_cases: (content.test_cases || []).map((tc) => ({
          args: tc.args || [],
          input: tc.input || '',
          expected_output: tc.expected_output || '',
        })),
      })
      setTestResults(data)
      const allPassed = data.total > 0 && data.passed === data.total
      if (allPassed && !solved && !submitting) {
        await handleSubmitCode()
      }
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setRunLoading(false)
    }
  }

  const handleSubmitCode = async () => {
    setSubmitting(true)
    setError('')
    try {
      const { data } = await api.post(`/classrooms/${salaId}/exercises/${exerciseId}/submit`, {
        answer: { code },
        language,
      })
      setFeedback(data)
      if (data.status === 'CORRECT') setSolved(true)
      notifyAchievements(data.new_achievements)
      notifyXp(data.xp_earned)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  const handleSubmitQuiz = async () => {
    const questions = exercise.content?.questions || []
    if (Object.keys(quizAnswers).length < questions.length) return
    setSubmitting(true)
    setError('')
    try {
      const answers = questions.map((_, i) => quizAnswers[i])
      const { data } = await api.post(`/classrooms/${salaId}/exercises/${exerciseId}/submit`, {
        answer: { answers },
        language: null,
      })
      let correct = 0
      for (let i = 0; i < questions.length; i++) {
        if (answers[i] === questions[i].correct_index) correct++
      }
      setQuizResult({ correct, total: questions.length })
      setFeedback(data)
      if (data.status === 'CORRECT') setSolved(true)
      notifyAchievements(data.new_achievements)
      notifyXp(data.xp_earned)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  const handleSubmitBlocks = async () => {
    const generatedCode = generateBlockCode(workspace)
    setSubmitting(true)
    setError('')
    try {
      const { data: runData } = await api.post('/code/run', {
        language: 'Python',
        code: generatedCode,
        input: '',
      })
      const { data } = await api.post(`/classrooms/${salaId}/exercises/${exerciseId}/submit`, {
        answer: { output: runData.output, used_blocks: workspace.map((b) => b.type) },
        language: 'Python',
      })
      setRunResult(runData)
      setFeedback(data)
      if (data.status === 'CORRECT') setSolved(true)
      notifyAchievements(data.new_achievements)
      notifyXp(data.xp_earned)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setSubmitting(false)
    }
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
        <div className="pixel-font p-12 text-center text-[10px] text-slate-400 light:text-slate-600">Carregando exercício...</div>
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
        <BackButton to={`/salas/${salaId}`} label="VOLTAR PARA A SALA" className="mb-6" />

        {solved && (
          <div className="mb-6 border-4 border-neon-green bg-neon-green/10 p-4 shadow-[4px_4px_0_0_rgba(74,222,128,0.3)]">
            <p className="pixel-font text-[10px] text-neon-green">EXERCÍCIO CONCLUÍDO — TENTATIVA FINALIZADA</p>
            <p className="mt-2 text-xs leading-relaxed text-slate-300 light:text-slate-700">
              Todos os testes passaram e sua submissão foi registrada. O XP já foi creditado e o progresso da sala foi atualizado.
            </p>
            <button
              type="button"
              onClick={() => navigate(`/salas/${salaId}`)}
              className="pixel-font mt-4 border-4 border-neon-green/70 bg-neon-green px-4 py-2 text-[9px] text-slate-950 shadow-[0_4px_0_0_rgba(0,0,0,0.6)] transition hover:brightness-110 active:translate-y-[2px] active:shadow-[0_2px_0_0_rgba(0,0,0,0.6)]"
            >
              VOLTAR PARA A SALA
            </button>
          </div>
        )}

        {exercise && (
          <>
            <div className="mb-6 border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 p-6 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]">
              <div className="mb-2 flex flex-wrap items-center gap-3">
                <span className="pixel-font border-2 border-slate-600 light:border-slate-300 bg-panel-dark light:bg-slate-100 px-2 py-1 text-[8px] uppercase text-neon-cyan">
                  {exercise.type === 'code' ? 'Código' : exercise.type === 'quiz' ? 'Quiz' : 'Blocos'}
                </span>
                {typeof exercise.content?.xp === 'number' && (
                  <span className="pixel-font border-2 border-neon-green/50 bg-panel-dark light:bg-slate-100 px-2 py-1 text-[8px] text-neon-green">
                    +{exercise.content.xp} XP ao passar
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
                    {exercise.content?.mode === 'function' && (
                      <p className="mb-2 text-xs text-slate-300 light:text-slate-700">
                        Escreva a função{' '}
                        <code className="border-2 border-neon-cyan/40 bg-panel-dark light:bg-slate-100 px-1.5 py-0.5 font-mono text-neon-cyan">
                          {exercise.content?.function_name}({(exercise.content?.params || []).join(', ')})
                        </code>{' '}
                        e devolva o resultado com return.
                      </p>
                    )}
                    <span className="pixel-font text-[8px] text-neon-yellow">CASOS DE TESTE:</span>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-400 light:text-slate-600">
                      A entrada de cada teste é injetada automaticamente: leia da entrada padrão, não fixe valores no código.
                      A comparação ignora espaços no fim das linhas e aceita 5 ou 5.0.
                    </p>
                    <div className="mt-2 space-y-2">
                      {(exercise.content?.test_cases || []).map((tc, idx) => (
                        <div key={idx} className="border-4 border-slate-700 light:border-slate-300 bg-panel-dark light:bg-slate-100 p-3">
                          <div className="pixel-font mb-1 text-[7px] text-slate-400 light:text-slate-600">
                            TESTE {idx + 1}
                            {Array.isArray(tc.args) && tc.args.length
                              ? ` — ARGUMENTOS: ${tc.args.join(', ')}`
                              : ' — ENTRADA OCULTA'}
                          </div>
                          <pre className="text-sm text-neon-green overflow-x-auto">{tc.expected_output}</pre>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 p-6 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]">
                  <h3 className="pixel-font mb-3 text-[10px] text-neon-purple [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">
                    SEU CÓDIGO
                  </h3>
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    <span className="pixel-font text-[8px] text-slate-400 light:text-slate-600">LINGUAGEM:</span>
                    {availableLanguages.map((lang) => {
                      const active = language === lang
                      return (
                        <button
                          key={lang}
                          type="button"
                          onClick={() => changeLanguage(lang)}
                          className={`pixel-font border-4 px-2.5 py-1.5 text-[8px] transition active:translate-y-[2px] ${
                            active
                              ? 'border-neon-cyan bg-slate-800 light:bg-slate-200 text-neon-cyan shadow-[3px_3px_0_0_#22d3ee]'
                              : 'border-slate-600 light:border-slate-300 bg-panel-dark light:bg-slate-100 text-white light:text-slate-900 hover:border-slate-400 light:hover:border-slate-500'
                          }`}
                        >
                          {lang}
                        </button>
                      )
                    })}
                  </div>
                  <textarea
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    rows={12}
                    spellCheck={false}
                    className="w-full resize-none border-4 border-slate-600 light:border-slate-300 bg-panel-dark light:bg-slate-100 p-3 font-mono text-sm text-slate-100 light:text-slate-900 outline-none transition focus:border-neon-cyan focus:shadow-[0_0_0_3px_rgba(34,211,238,0.15)]"
                    placeholder="Escreva seu código aqui..."
                  />
                  <div className="mt-4 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={handleRunCode}
                      disabled={runLoading}
                      className="pixel-font border-4 border-neon-cyan/70 bg-neon-cyan px-6 py-2.5 text-[10px] text-slate-950 shadow-[0_4px_0_0_rgba(0,0,0,0.6)] transition hover:brightness-110 active:translate-y-[2px] active:shadow-[0_2px_0_0_rgba(0,0,0,0.6)] disabled:opacity-60"
                    >
                      {runLoading ? 'Testando...' : 'Rodar testes'}
                    </button>
                    <button
                      type="button"
                      onClick={handleSubmitCode}
                      disabled={submitting}
                      className="pixel-font border-4 border-neon-green/70 bg-neon-green px-6 py-2.5 text-[10px] text-slate-950 shadow-[0_4px_0_0_rgba(0,0,0,0.6)] transition hover:brightness-110 active:translate-y-[2px] active:shadow-[0_2px_0_0_rgba(0,0,0,0.6)] disabled:opacity-60"
                    >
                      {submitting ? 'Enviando...' : 'Enviar resposta'}
                    </button>
                  </div>
                </div>

                {testResults && (
                  <div className="border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 p-6 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]">
                    <h3 className="pixel-font mb-3 text-[10px] text-neon-cyan [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">
                      TESTES: {testResults.passed} DE {testResults.total} PASSARAM
                    </h3>
                    <div className="space-y-2">
                      {(testResults.results || []).map((r) => (
                        <div
                          key={r.index}
                          className={`border-4 p-3 ${r.passed ? 'border-neon-green/60 bg-neon-green/10' : 'border-rose-500/60 bg-rose-500/10'}`}
                        >
                          <p className={`pixel-font text-[8px] ${r.passed ? 'text-neon-green' : 'text-rose-400 light:text-rose-600'}`}>
                            TESTE {r.index + 1}: {r.passed ? 'PASSOU' : 'FALHOU'}
                          </p>
                          <p className="mt-2 text-xs text-slate-300 light:text-slate-700">
                            esperado: <span className="font-mono text-neon-green">{r.expected || '(vazio)'}</span>
                            {' · '}
                            recebido: <span className="font-mono text-neon-yellow">{r.received || '(vazio)'}</span>
                          </p>
                          {!r.passed && r.error && (
                            <pre className="mt-2 overflow-x-auto whitespace-pre-wrap border-2 border-rose-500/30 bg-panel-dark light:bg-slate-100 p-2 text-[11px] text-rose-300 light:text-rose-600">{r.error}</pre>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {feedback && (
                  <div className={`border-4 p-6 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)] ${STATUS_STYLES[feedback.status] || STATUS_STYLES.INCORRECT}`}>
                    <h3 className="pixel-font mb-3 text-[10px] [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">
                      CORRECAO: {feedback.status === 'CORRECT' ? 'TODOS OS TESTES PASSARAM' : feedback.status === 'PARTIAL' ? 'TESTES PARCIAIS' : 'TESTES FALHARAM'}
                    </h3>
                    <pre className="text-xs overflow-x-auto whitespace-pre-wrap">{feedback.output || feedback.message}</pre>
                    {feedback.xp_earned > 0 && (
                      <p className="pixel-font mt-3 text-[9px] text-neon-green">+{feedback.xp_earned} XP ganhos!</p>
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
                      Você acertou {quizResult.correct} de {quizResult.total}!
                    </p>
                    {quizResult.correct === quizResult.total ? (
                      <p className="pixel-font mt-2 text-[9px] text-neon-green">Resposta perfeita!</p>
                    ) : (
                      <button
                        type="button"
                        onClick={() => { setQuizAnswers({}); setQuizResult(null); setSolved(false); setFeedback(null) }}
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
                    disabled={submitting || Object.keys(quizAnswers).length < (exercise.content?.questions || []).length}
                    className="pixel-font w-full border-4 border-neon-purple/70 bg-purple-600 py-3 text-[10px] text-white shadow-[0_4px_0_0_rgba(0,0,0,0.6)] transition hover:brightness-110 active:translate-y-[2px] disabled:opacity-60"
                  >
                    {submitting ? 'Enviando...' : 'Enviar respostas'}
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
                    <span className="pixel-font text-[8px] text-neon-yellow">SAÍDA ESPERADA:</span>
                    <pre className="mt-2 border-4 border-slate-700 light:border-slate-300 bg-panel-dark light:bg-slate-100 p-3 text-sm text-neon-green overflow-x-auto">
{exercise.content?.expected_output}
                    </pre>
                  </div>
                </div>

                <div className="border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 p-6 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]">
                  <h3 className="pixel-font mb-4 text-[10px] text-neon-green [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">
                    BLOCOS DISPONÍVEIS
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
                    placeholder="Valor para o próximo bloco (ex: Hello World)"
                    className="mb-4 w-full border-4 border-slate-600 light:border-slate-300 bg-panel-dark light:bg-slate-100 px-3 py-2 text-sm text-slate-100 light:text-slate-900 placeholder-slate-500 light:placeholder-slate-400 outline-none focus:border-neon-cyan"
                  />

                  <h3 className="pixel-font mb-3 text-[10px] text-neon-purple [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">
                    MONTAGEM
                  </h3>
                  {workspace.length === 0 ? (
                    <p className="pixel-font text-[9px] text-slate-400 light:text-slate-600">Selecione blocos acima para começar.</p>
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
                  <div className="mt-4 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={handleRunBlocks}
                      disabled={runLoading || workspace.length === 0}
                      className="pixel-font border-4 border-neon-cyan/70 bg-neon-cyan px-6 py-2.5 text-[10px] text-slate-950 shadow-[0_4px_0_0_rgba(0,0,0,0.6)] transition hover:brightness-110 active:translate-y-[2px] active:shadow-[0_2px_0_0_rgba(0,0,0,0.6)] disabled:opacity-60"
                    >
                      {runLoading ? 'Executando...' : 'Executar blocos'}
                    </button>
                    <button
                      type="button"
                      onClick={handleSubmitBlocks}
                      disabled={submitting || workspace.length === 0}
                      className="pixel-font border-4 border-neon-green/70 bg-neon-green px-6 py-2.5 text-[10px] text-slate-950 shadow-[0_4px_0_0_rgba(0,0,0,0.6)] transition hover:brightness-110 active:translate-y-[2px] active:shadow-[0_2px_0_0_rgba(0,0,0,0.6)] disabled:opacity-60"
                    >
                      {submitting ? 'Enviando...' : 'Enviar resposta'}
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
                    <pre className="border-4 border-slate-700 light:border-slate-300 bg-panel-dark light:bg-slate-100 p-3 text-sm text-neon-green overflow-x-auto">{runResult.output || '(sem saída)'}</pre>
                  </div>
                )}

                {feedback && (
                  <div className={`border-4 p-6 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)] ${STATUS_STYLES[feedback.status] || STATUS_STYLES.INCORRECT}`}>
                    <h3 className="pixel-font mb-3 text-[10px] [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">
                      CORRECAO: {feedback.status === 'CORRECT' ? 'CORRETA' : 'INCORRETA'}
                    </h3>
                    <pre className="text-xs overflow-x-auto whitespace-pre-wrap">{feedback.output || feedback.message}</pre>
                    {feedback.xp_earned > 0 && (
                      <p className="pixel-font mt-3 text-[9px] text-neon-green">+{feedback.xp_earned} XP ganhos!</p>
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
