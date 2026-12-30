import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Header from '../components/Header.jsx'
import BackButton from '../components/BackButton.jsx'
import Alert from '../components/Alert.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import api, { getErrorMessage } from '../api/client.js'

const LESSON_TYPES = [
  { value: 'story', label: 'Historia' },
  { value: 'quiz', label: 'Quiz' },
  { value: 'interactive', label: 'Blocos' },
  { value: 'code', label: 'Código' },
]

function LessonCard({ index, lesson, onChange, onRemove }) {
  const update = (patch) => onChange(index, { ...lesson, ...patch })

  return (
    <div className="border-4 border-slate-600 light:border-slate-300 bg-panel-dark light:bg-slate-100 p-4 shadow-[4px_4px_0_0_rgba(0,0,0,0.6)]">
      <div className="mb-3 flex items-center justify-between gap-3">
        <span className="pixel-font text-[9px] text-neon-purple">LIC AO {index + 1}</span>
        <button
          type="button"
          onClick={onRemove}
          className="pixel-font border-2 border-rose-500/50 px-2 py-1 text-[7px] text-rose-400 light:text-rose-600 transition hover:border-rose-500"
        >
          REMOVER
        </button>
      </div>

      <div className="mb-3 grid gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-[10px] text-slate-300 light:text-slate-700">
          Tipo
          <select
            value={lesson.type}
            onChange={(e) => update({ type: e.target.value })}
            className="pixel-font border-2 border-slate-600 light:border-slate-300 bg-slate-900 light:bg-white px-2 py-1.5 text-[8px] text-slate-200 light:text-slate-900"
          >
            {LESSON_TYPES.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-[10px] text-slate-300 light:text-slate-700">
          Título
          <input
            value={lesson.title || ''}
            onChange={(e) => update({ title: e.target.value })}
            placeholder="Ex: Introdução as variáveis"
            className="border-2 border-slate-600 light:border-slate-300 bg-slate-900 light:bg-white px-2 py-1.5 text-[11px] text-slate-200 light:text-slate-900 placeholder-slate-500"
          />
        </label>
      </div>

      {lesson.type === 'story' && (
        <div className="space-y-3">
          <label className="flex flex-col gap-1 text-[10px] text-slate-300 light:text-slate-700">
            Narrativa (uma linha por fala)
            <textarea
              value={Array.isArray(lesson.narrative) ? lesson.narrative.map((n) => n.text).join('\n') : ''}
              onChange={(e) =>
                update({
                  narrative: e.target.value
                    .split('\n')
                    .filter((t) => t.trim())
                    .map((text) => ({ speaker: 'narrator', text })),
                })
              }
              rows={4}
              placeholder="Linha 1&#10;Linha 2&#10;Linha 3"
              className="border-2 border-slate-600 light:border-slate-300 bg-slate-900 light:bg-white px-2 py-1.5 text-[11px] text-slate-200 light:text-slate-900 placeholder-slate-500"
            />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1 text-[10px] text-slate-300 light:text-slate-700">
              Conceito (título)
              <input
                value={lesson.concept?.title || ''}
                onChange={(e) => update({ concept: { ...(lesson.concept || {}), title: e.target.value } })}
                placeholder="Ex: O que é uma variável?"
                className="border-2 border-slate-600 light:border-slate-300 bg-slate-900 light:bg-white px-2 py-1.5 text-[11px] text-slate-200 light:text-slate-900 placeholder-slate-500"
              />
            </label>
            <label className="flex flex-col gap-1 text-[10px] text-slate-300 light:text-slate-700">
              Conceito (texto)
              <input
                value={lesson.concept?.text || ''}
                onChange={(e) => update({ concept: { ...(lesson.concept || {}), text: e.target.value } })}
                placeholder="Ex: Uma variável guarda um valor..."
                className="border-2 border-slate-600 light:border-slate-300 bg-slate-900 light:bg-white px-2 py-1.5 text-[11px] text-slate-200 light:text-slate-900 placeholder-slate-500"
              />
            </label>
          </div>
        </div>
      )}

      {lesson.type === 'interactive' && (
        <div className="space-y-3">
          <label className="flex flex-col gap-1 text-[10px] text-slate-300 light:text-slate-700">
            Descrição do desafio de blocos
            <textarea
              value={lesson.challenge?.description || ''}
              onChange={(e) => update({ challenge: { ...(lesson.challenge || {}), description: e.target.value } })}
              rows={3}
              placeholder="Descreva o que o aluno deve resolver com os blocos..."
              className="border-2 border-slate-600 light:border-slate-300 bg-slate-900 light:bg-white px-2 py-1.5 text-[11px] text-slate-200 light:text-slate-900 placeholder-slate-500"
            />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1 text-[10px] text-slate-300 light:text-slate-700">
              Saída esperada
              <input
                value={lesson.challenge?.expectedOutput || ''}
                onChange={(e) => update({ challenge: { ...(lesson.challenge || {}), expectedOutput: e.target.value } })}
                placeholder="Ex: Portao aberto"
                className="border-2 border-slate-600 light:border-slate-300 bg-slate-900 light:bg-white px-2 py-1.5 text-[11px] text-slate-200 light:text-slate-900 placeholder-slate-500"
              />
            </label>
            <label className="flex flex-col gap-1 text-[10px] text-slate-300 light:text-slate-700">
              Entrada de teste
              <input
                value={lesson.challenge?.testInput || ''}
                onChange={(e) => update({ challenge: { ...(lesson.challenge || {}), testInput: e.target.value } })}
                placeholder="Ex: ABRIR"
                className="border-2 border-slate-600 light:border-slate-300 bg-slate-900 light:bg-white px-2 py-1.5 text-[11px] text-slate-200 light:text-slate-900 placeholder-slate-500"
              />
            </label>
          </div>
          <label className="flex flex-col gap-1 text-[10px] text-slate-300 light:text-slate-700">
            Blocos obrigatorios (separados por virgula: input, if, print, variable, loop)
            <input
              value={(lesson.challenge?.expectedBlocks || []).join(', ')}
              onChange={(e) =>
                update({
                  challenge: {
                    ...(lesson.challenge || {}),
                    expectedBlocks: e.target.value
                      .split(',')
                      .map((b) => b.trim().toLowerCase())
                      .filter(Boolean),
                  },
                })
              }
              placeholder="Ex: input, if, print"
              className="border-2 border-slate-600 light:border-slate-300 bg-slate-900 light:bg-white px-2 py-1.5 text-[11px] text-slate-200 light:text-slate-900 placeholder-slate-500"
            />
          </label>
        </div>
      )}

      {lesson.type === 'code' && (
        <div className="space-y-3">
          <label className="flex flex-col gap-1 text-[10px] text-slate-300 light:text-slate-700">
            Linguagem
            <select
              value={lesson.language || 'Python'}
              onChange={(e) => update({ language: e.target.value })}
              className="pixel-font border-2 border-slate-600 light:border-slate-300 bg-slate-900 light:bg-white px-2 py-1.5 text-[8px] text-slate-200 light:text-slate-900"
            >
              <option>Python</option>
              <option>JavaScript</option>
              <option>C</option>
              <option>Java</option>
            </select>
          </label>
          <div className="grid grid-cols-2 gap-2">
            <label className="flex flex-col gap-1 text-[10px] text-slate-300 light:text-slate-700">
              Nome da função
              <input
                value={lesson.function_name || ''}
                onChange={(e) => update({ function_name: e.target.value })}
                placeholder="somar"
                className="border-2 border-slate-600 light:border-slate-300 bg-slate-900 light:bg-white px-2 py-1.5 text-[11px] text-slate-200 light:text-slate-900 placeholder-slate-500"
              />
            </label>
            <label className="flex flex-col gap-1 text-[10px] text-slate-300 light:text-slate-700">
              Parâmetros (vírgula)
              <input
                value={Array.isArray(lesson.params) ? lesson.params.join(', ') : (lesson.params || '')}
                onChange={(e) => update({ params: e.target.value.split(',').map((p) => p.trim()).filter(Boolean) })}
                placeholder="a, b"
                className="border-2 border-slate-600 light:border-slate-300 bg-slate-900 light:bg-white px-2 py-1.5 text-[11px] text-slate-200 light:text-slate-900 placeholder-slate-500"
              />
            </label>
          </div>
          <div className="space-y-2">
            <span className="text-[10px] text-slate-300 light:text-slate-700">
              Casos de teste (argumentos na ordem dos parâmetros e o retorno esperado)
            </span>
            {(Array.isArray(lesson.test_cases) ? lesson.test_cases : []).map((tc, ti) => (
              <div key={ti} className="flex items-center gap-2">
                <input
                  value={Array.isArray(tc.args) ? tc.args.join(', ') : (tc.args ?? tc.input ?? '')}
                  onChange={(e) =>
                    update({
                      test_cases: lesson.test_cases.map((item, idx) =>
                        idx === ti
                          ? { ...item, args: e.target.value.split(',').map((a) => a.trim()).filter(Boolean) }
                          : item
                      ),
                    })
                  }
                  placeholder="2, 3"
                  className="w-1/2 border-2 border-slate-600 light:border-slate-300 bg-slate-900 light:bg-white px-2 py-1.5 text-[11px] text-slate-200 light:text-slate-900 placeholder-slate-500"
                />
                <input
                  value={tc.expected_output || ''}
                  onChange={(e) =>
                    update({
                      test_cases: lesson.test_cases.map((item, idx) =>
                        idx === ti ? { ...item, expected_output: e.target.value } : item
                      ),
                    })
                  }
                  placeholder="5"
                  className="w-1/2 border-2 border-slate-600 light:border-slate-300 bg-slate-900 light:bg-white px-2 py-1.5 text-[11px] text-slate-200 light:text-slate-900 placeholder-slate-500"
                />
                <button
                  type="button"
                  onClick={() => update({ test_cases: lesson.test_cases.filter((_, idx) => idx !== ti) })}
                  className="pixel-font border-2 border-rose-500/50 px-2 py-1 text-[7px] text-rose-400 light:text-rose-600"
                >
                  X
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                update({
                  test_cases: [
                    ...(Array.isArray(lesson.test_cases) ? lesson.test_cases : []),
                    { args: [], expected_output: '' },
                  ],
                })
              }
              className="pixel-font w-full border-2 border-dashed border-slate-600 light:border-slate-300 py-2 text-[8px] text-slate-400 light:text-slate-600 hover:border-neon-cyan/60 hover:text-neon-cyan"
            >
              + Adicionar caso de teste
            </button>
          </div>
        </div>
      )}

      {lesson.type === 'quiz' && (
        <div className="space-y-3">
          {Array.isArray(lesson.questions) && lesson.questions.length > 0 ? (
            lesson.questions.map((q, qi) => (
              <div key={qi} className="border-2 border-slate-700 light:border-slate-300 p-3">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="pixel-font text-[8px] text-neon-yellow">PERGUNTA {qi + 1}</span>
                  <button
                    type="button"
                    onClick={() =>
                      update({ questions: lesson.questions.filter((_, idx) => idx !== qi) })
                    }
                    className="pixel-font border-2 border-rose-500/50 px-1.5 py-0.5 text-[7px] text-rose-400 transition hover:border-rose-500"
                  >
                    X
                  </button>
                </div>
                <input
                  value={q.question}
                  onChange={(e) =>
                    update({
                      questions: lesson.questions.map((qq, idx) => idx === qi ? { ...qq, question: e.target.value } : qq),
                    })
                  }
                  placeholder="Enunciado da pergunta"
                  className="mb-2 w-full border-2 border-slate-600 light:border-slate-300 bg-slate-900 light:bg-white px-2 py-1.5 text-[11px] text-slate-200 light:text-slate-900 placeholder-slate-500"
                />
                {q.options && q.options.map((opt, oi) => (
                  <div key={oi} className="mb-1 flex items-center gap-2">
                    <input
                      value={opt}
                      onChange={(e) =>
                        update({
                          questions: lesson.questions.map((qq, idx) =>
                            idx === qi
                              ? { ...qq, options: qq.options.map((oo, ooi) => (ooi === oi ? e.target.value : oo)) }
                              : qq
                          ),
                        })
                      }
                      className="flex-1 border-2 border-slate-600 light:border-slate-300 bg-slate-900 light:bg-white px-2 py-1 text-[11px] text-slate-200 light:text-slate-900 placeholder-slate-500"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        update({ questions: lesson.questions.map((qq, idx) => idx === qi ? { ...qq, correct: oi } : qq) })
                      }
                      className={`pixel-font font-bold border-2 px-2 py-1 text-[8px] ${
                        q.correct === oi
                          ? 'border-neon-green text-neon-green'
                          : 'border-slate-600 text-slate-400 light:text-slate-600'
                      }`}
                    >
                      {q.correct === oi ? 'OK' : 'OK'}
                    </button>
                  </div>
                ))}
                <input
                  value={q.feedback || ''}
                  onChange={(e) =>
                    update({
                      questions: lesson.questions.map((qq, idx) => idx === qi ? { ...qq, feedback: e.target.value } : qq),
                    })
                  }
                  placeholder="Feedback da resposta"
                  className="mt-1 w-full border-2 border-slate-600 light:border-slate-300 bg-slate-900 light:bg-white px-2 py-1 text-[11px] text-slate-200 light:text-slate-900 placeholder-slate-500"
                />
              </div>
            ))
          ) : (
            <p className="text-[10px] text-slate-400 light:text-slate-600">Nenhuma pergunta. Adicione ao lado.</p>
          )}
          <button
            type="button"
            onClick={() =>
              update({
                questions: [
                  ...(lesson.questions || []),
                  {
                    question: '',
                    options: ['' , '' , '', ''],
                    correct: 0,
                    feedback: '',
                  },
                ],
              })
            }
            className="pixel-font border-2 border-neon-yellow/60 px-3 py-1.5 text-[8px] text-neon-yellow transition hover:bg-neon-yellow/10"
          >
            + PERGUNTA
          </button>
        </div>
      )}
    </div>
  )
}

export default function CriarTrilha() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const isTeacher = user?.role === 'TEACHER'
  const [title, setTitle] = useState('')
  const [difficulty, setDifficulty] = useState('INICIANTE')
  const [xpTotal, setXpTotal] = useState(400)
  const [lessons, setLessons] = useState([])
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  if (!isTeacher) {
    return (
      <div className="bg-pixel-decor min-h-screen">
        <Header />
        <div className="relative z-10 mx-auto max-w-2xl px-4 py-12">
          <Alert>Acesso restrito a professores.</Alert>
        </div>
      </div>
    )
  }

  const addLesson = () => {
    const type = 'story'
    const base = { id: lessons.length + 1, type, title: '' }
    if (type === 'story') base.narrative = []
    if (type === 'quiz') base.questions = []
    setLessons([...lessons, base])
  }

  const updateLesson = (index, lesson) => {
    setLessons(lessons.map((l, i) => (i === index ? lesson : l)))
  }

  const removeLesson = (index) => {
    setLessons(lessons.filter((_, i) => i !== index))
  }

  const handleSubmit = async () => {
    setError('')
    setSuccess('')
    if (title.trim().length < 3) {
      setError('Informe um título com pelo menos 3 letras.')
      return
    }
    if (lessons.length === 0) {
      setError('Adicione pelo menos uma lição.')
      return
    }
    try {
      await api.post('/tracks', {
        title: title.trim(),
        difficulty,
        xp_total: Number(xpTotal) || 400,
        lessons: lessons.map((l, i) => ({ ...l, id: i + 1 })),
      })
      setSuccess('Trilha criada com sucesso!')
      setTimeout(() => navigate('/trilhas'), 1200)
    } catch (err) {
      setError(getErrorMessage(err))
    }
  }

  return (
    <div className="bg-pixel-decor min-h-screen">
      <Header />
      <div className="relative z-10 mx-auto max-w-4xl px-4 py-8">
        <BackButton to="/trilhas" label="TRILHAS" className="mb-6" />

        <div className="mb-8 border-4 border-neon-purple/60 bg-panel light:bg-slate-200 p-6 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]">
          <h1 className="pixel-font text-base text-neon-purple [text-shadow:3px_3px_0_rgba(0,0,0,0.8)]">
            CRIAR TRILHA
          </h1>
          <p className="mt-2 text-xs text-slate-400 light:text-slate-600">
            Monte uma trilha de aprendizado personalizada com historias, quizzes, desafios de blocos e código.
          </p>
        </div>

        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="sm:col-span-1 flex flex-col gap-1 text-[10px] text-slate-300 light:text-slate-700">
              Título
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex: Lógica Avancada"
                className="border-2 border-slate-600 light:border-slate-300 bg-slate-900 light:bg-white px-2 py-1.5 text-[11px] text-slate-200 light:text-slate-900 placeholder-slate-500"
              />
            </label>
            <label className="flex flex-col gap-1 text-[10px] text-slate-300 light:text-slate-700">
              Dificuldade
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="pixel-font border-2 border-slate-600 light:border-slate-300 bg-slate-900 light:bg-white px-2 py-1.5 text-[8px] text-slate-200 light:text-slate-900"
              >
                <option value="INICIANTE">INICIANTE</option>
                <option value="INTERMEDIARIO">INTERMEDIARIO</option>
                <option value="AVANCADO">AVANCADO</option>
              </select>
            </label>
            <label className="flex flex-col gap-1 text-[10px] text-slate-300 light:text-slate-700">
              XP total
              <input
                type="number"
                value={xpTotal}
                onChange={(e) => setXpTotal(e.target.value)}
                className="border-2 border-slate-600 light:border-slate-300 bg-slate-900 light:bg-white px-2 py-1.5 text-[11px] text-slate-200 light:text-slate-900"
              />
            </label>
          </div>
        </div>

        <div className="mt-8 mb-4 flex items-center justify-between">
          <h2 className="pixel-font text-[11px] text-neon-cyan [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">
            LICOES ({lessons.length})
          </h2>
          <button
            type="button"
            onClick={addLesson}
            className="pixel-font border-4 border-neon-green/70 bg-neon-green px-4 py-2 text-[9px] text-slate-950 shadow-[0_4px_0_0_rgba(0,0,0,0.6)] transition hover:brightness-110 active:translate-y-[2px]"
          >
            + ADD LICAO
          </button>
        </div>

        <div className="space-y-4">
          {lessons.map((lesson, index) => (
            <LessonCard
              key={index}
              index={index}
              lesson={lesson}
              onChange={updateLesson}
              onRemove={() => removeLesson(index)}
            />
          ))}
          {lessons.length === 0 && (
            <div className="border-4 border-dashed border-slate-600 light:border-slate-300 p-8 text-center">
              <p className="pixel-font text-[9px] text-slate-400 light:text-slate-600">Nenhuma lição ainda. Clique em + ADD LICAO.</p>
            </div>
          )}
        </div>

        {error && (
          <div className="mt-6 border-4 border-rose-500/60 bg-rose-500/10 p-4">
            <p className="pixel-font text-[10px] text-rose-400 light:text-rose-600">{error}</p>
          </div>
        )}
        {success && (
          <div className="mt-6 border-4 border-neon-green/60 bg-neon-green/10 p-4">
            <p className="pixel-font text-[10px] text-neon-green">{success}</p>
          </div>
        )}

        <button
          type="button"
          onClick={handleSubmit}
          className="pixel-font mt-8 w-full border-4 border-neon-purple/70 bg-purple-600 py-3 text-[11px] text-white shadow-[0_4px_0_0_rgba(0,0,0,0.6)] transition hover:brightness-110 active:translate-y-[2px]"
        >
          CRIAR TRILHA
        </button>
      </div>
    </div>
  )
}
