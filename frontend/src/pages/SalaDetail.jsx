import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Header from '../components/Header.jsx'
import BackButton from '../components/BackButton.jsx'
import Alert from '../components/Alert.jsx'
import LevelBadge from '../components/LevelBadge.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { getErrorMessage } from '../api/client.js'
import api from '../api/client.js'

const TYPE_LABELS = {
  block: { label: 'Blocos', color: 'border-neon-green/60 text-neon-green' },
  quiz: { label: 'Quiz', color: 'border-neon-yellow/60 text-neon-yellow' },
  code: { label: 'Código', color: 'border-neon-cyan/60 text-neon-cyan' },
}

export default function SalaDetail() {
  const { salaId } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const isTeacher = user?.role === 'TEACHER'

  const [sala, setSala] = useState(null)
  const [members, setMembers] = useState([])
  const [exercises, setExercises] = useState([])
  const [ranking, setRanking] = useState([])
  const [progress, setProgress] = useState([])
  const [diag, setDiag] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchAll = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const reqs = [
        api.get(`/classrooms/${salaId}`),
        api.get(`/classrooms/${salaId}/members`),
        api.get(`/classrooms/${salaId}/exercises`),
        api.get(`/classrooms/${salaId}/ranking`),
      ]
      if (isTeacher) {
        reqs.push(api.get(`/classrooms/${salaId}/progress`))
        reqs.push(api.get(`/classrooms/${salaId}/difficulties`))
      }
      const [salaRes, membersRes, exercisesRes, rankingRes, progressRes, diagRes] = await Promise.all(reqs)
      setSala(salaRes.data)
      setMembers(membersRes.data)
      setExercises(exercisesRes.data)
      setRanking(rankingRes.data)
      if (progressRes) setProgress(progressRes.data)
      if (diagRes) setDiag(diagRes.data)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [salaId, isTeacher])

  useEffect(() => {
    fetchAll()
  }, [fetchAll])

  const handleDeleteExercise = async (exerciseId) => {
    if (!confirm('Tem certeza que deseja excluir este exercício?')) return
    try {
      await api.delete(`/classrooms/${salaId}/exercises/${exerciseId}`)
      await fetchAll()
    } catch (err) {
      setError(getErrorMessage(err))
    }
  }

  if (loading) {
    return (
      <div className="bg-pixel-decor min-h-screen">
        <Header />
        <div className="pixel-font p-12 text-center text-[10px] text-slate-400 light:text-slate-600">Carregando...</div>
      </div>
    )
  }

  if (error && !sala) {
    return (
      <div className="bg-pixel-decor min-h-screen">
        <Header />
        <div className="relative z-10 mx-auto max-w-3xl px-4 py-8">
          <Alert>{error}</Alert>
          <button
            type="button"
            onClick={() => navigate('/salas')}
            className="pixel-font mt-4 border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 px-4 py-2 text-[10px] text-neon-cyan transition hover:border-neon-cyan/60"
          >
            Voltar para salas
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-pixel-decor min-h-screen">
      <Header />

      <div className="relative z-10 mx-auto max-w-5xl px-4 py-8">
        <BackButton to="/salas" label="SALAS" className="mb-6" />

        {sala && (
          <div className="mb-8 border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 p-6 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="pixel-font text-base text-neon-cyan [text-shadow:3px_3px_0_rgba(0,0,0,0.8)]">
                  {sala.name}
                </h1>
                {sala.description && (
                  <p className="mt-2 text-xs text-slate-400 light:text-slate-600">{sala.description}</p>
                )}
                <div className="mt-3 flex flex-wrap gap-3">
                  <span className="pixel-font border-2 border-slate-600 light:border-slate-300 bg-panel-dark light:bg-slate-100 px-2 py-1 text-[8px] text-slate-300 light:text-slate-700">
                    {sala.member_count} {sala.member_count === 1 ? 'membro' : 'membros'}
                  </span>
                  <span className="pixel-font border-2 border-slate-600 light:border-slate-300 bg-panel-dark light:bg-slate-100 px-2 py-1 text-[8px] text-slate-300 light:text-slate-700">
                    Prof: {sala.teacher_name}
                  </span>
                  {isTeacher && (
                    <span className="pixel-font border-2 border-neon-yellow/50 bg-panel-dark light:bg-slate-100 px-2 py-1 text-[8px] text-neon-yellow">
                      Código: {sala.invite_code}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <div className="mb-4 flex items-center justify-between gap-4">
              <h2 className="pixel-font text-[11px] text-neon-purple [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">
                EXERCÍCIOS
              </h2>
              {isTeacher && (
                <button
                  type="button"
                  onClick={() => navigate(`/salas/${salaId}/criar-exercício`)}
                  className="pixel-font border-4 border-neon-green/70 bg-neon-green px-3 py-2 text-[9px] text-slate-950 shadow-[0_4px_0_0_rgba(0,0,0,0.6)] transition hover:brightness-110 active:translate-y-[2px] active:shadow-[0_2px_0_0_rgba(0,0,0,0.6)]"
                >
                  + Criar Exercício
                </button>
              )}
            </div>

            <Alert>{error}</Alert>

            {exercises.length === 0 ? (
              <div className="border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 p-6 text-center shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]">
                <p className="pixel-font text-[10px] text-slate-400 light:text-slate-600">
                  {isTeacher ? 'Nenhum exercício criado ainda.' : 'Nenhum exercício disponível.'}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {exercises.map((ex) => {
                  const typeInfo = TYPE_LABELS[ex.type] || TYPE_LABELS.code
                  return (
                    <div
                      key={ex.id}
                      className="flex flex-wrap items-center justify-between gap-3 gap-3 border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 p-4 shadow-[4px_4px_0_0_rgba(0,0,0,0.7)] transition hover:border-neon-cyan/40"
                    >
                      <div className="flex items-center gap-3">
                        <span className={`pixel-font border-2 bg-panel-dark light:bg-slate-100 px-2 py-1 text-[8px] ${typeInfo.color}`}>
                          {typeInfo.label}
                        </span>
                        <div>
                          <h3 className="pixel-font text-[10px] text-white light:text-slate-900">{ex.title}</h3>
                          {ex.description && (
                            <p className="mt-1 text-[10px] text-slate-400 light:text-slate-600">{ex.description}</p>
                          )}
                          {ex.language && (
                            <span className="mt-1 inline-block pixel-font text-[7px] text-slate-400 light:text-slate-600">
                              {ex.language}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {isTeacher && (
                          <button
                            type="button"
                            onClick={() => navigate(`/salas/${salaId}/criar-exercício?editar=${ex.id}`)}
                            className="pixel-font border-2 border-neon-cyan/50 px-2 py-1 text-[8px] text-neon-cyan transition hover:border-neon-cyan hover:bg-neon-cyan/10"
                          >
                            Editar
                          </button>
                        )}
                        {isTeacher && (
                          <button
                            type="button"
                            onClick={() => handleDeleteExercise(ex.id)}
                            className="pixel-font border-2 border-rose-500/50 px-2 py-1 text-[8px] text-rose-400 light:text-rose-600 transition hover:border-rose-500 hover:bg-rose-500/10"
                          >
                            Excluir
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => navigate(`/salas/${salaId}/exercício/${ex.id}`)}
                          className="pixel-font border-2 border-neon-cyan/60 px-3 py-1 text-[8px] text-neon-cyan transition hover:border-neon-cyan hover:bg-neon-cyan/10"
                        >
                          {isTeacher ? 'Ver' : 'Resolver'}
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          <div>
            <h2 className="pixel-font mb-4 text-[11px] text-neon-purple [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">
              MEMBROS
            </h2>
            <div className="border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 p-4 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]">
              {members.length === 0 ? (
                <p className="pixel-font text-[9px] text-slate-400 light:text-slate-600">Nenhum membro ainda.</p>
              ) : (
                <div className="space-y-2">
                  {members.map((m) => (
                    <div
                      key={m.user_id}
                      className="flex items-center gap-3 border-2 border-slate-700 light:border-slate-300 bg-panel-dark light:bg-slate-100 px-3 py-2"
                    >
                      <div className="flex h-8 w-8 items-center justify-center border-2 border-slate-600 light:border-slate-300 bg-slate-800 light:bg-slate-200">
                        <span className="pixel-font text-[8px] text-neon-cyan">
                          {m.username.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="pixel-font truncate text-[9px] text-white light:text-slate-900">{m.username}</div>
                        {m.preferred_language && (
                          <div className="text-[8px] text-slate-400 light:text-slate-600">{m.preferred_language}</div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="mt-8">
            <h2 className="pixel-font mb-4 text-[11px] text-neon-pink [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">
              RANKING DA SALA
            </h2>
            <div className="border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 p-4 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]">
              {ranking.length === 0 ? (
                <p className="pixel-font text-[9px] text-slate-400 light:text-slate-600">Sem competidores ainda.</p>
              ) : (
                <div className="space-y-2">
                  {ranking.map((r) => (
                    <div
                      key={r.user_id}
                      className={`flex items-center gap-3 border-2 bg-panel-dark light:bg-slate-100 px-3 py-2 ${
                        r.position === 1
                          ? 'border-neon-yellow/60'
                          : r.position === 2
                            ? 'border-slate-400'
                            : r.position === 3
                              ? 'border-amber-600'
                              : 'border-slate-700 light:border-slate-300'
                      }`}
                    >
                      <div className={`flex h-7 w-7 shrink-0 items-center justify-center border-2 ${
                        r.position === 1 ? 'border-neon-yellow/70 bg-neon-yellow/10' : 'border-slate-600 light:border-slate-300'
                      }`}>
                        <span className={`pixel-font text-[9px] ${r.position <= 3 ? 'text-neon-yellow' : 'text-neon-cyan'}`}>
                          {r.position}
                        </span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="pixel-font truncate text-[9px] text-white light:text-slate-900">
                          {r.username}
                          {r.title && (
                            <span className="ml-1 text-neon-green">[{r.title}]</span>
                          )}
                        </div>
                        {r.preferred_language && (
                          <div className="text-[8px] text-slate-400 light:text-slate-600">{r.preferred_language}</div>
                        )}
                      </div>
                      <div className="shrink-0 text-right">
                        <div className="pixel-font text-[9px] text-neon-cyan">LV.{r.level}</div>
                        <div className="text-[8px] text-slate-400 light:text-slate-600">XP na sala: {r.classroom_xp}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {isTeacher && (
          <div className="mt-8">
            <h2 className="pixel-font mb-4 text-[11px] text-neon-yellow [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">
              ACERTOS E ERROS POR ALUNO
            </h2>
            <div tabIndex={0} role="region" aria-label="Tabela, role para o lado" className="overflow-x-auto border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 p-4 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]">
              {progress.length === 0 ? (
                <p className="pixel-font text-[9px] text-slate-400 light:text-slate-600">
                  Nenhuma submissão ainda.
                </p>
              ) : (
                <table className="w-full min-w-[640px] border-collapse text-left">
                  <thead>
                    <tr className="border-b-4 border-slate-600 light:border-slate-300">
                      <th className="pixel-font px-2 py-2 text-[8px] text-neon-cyan">ALUNO</th>
                      {exercises.map((ex) => (
                        <th
                          key={ex.id}
                          title={ex.title}
                          className="pixel-font px-2 py-2 text-center text-[8px] text-neon-purple"
                        >
                          {ex.title.length > 14 ? `${ex.title.slice(0, 14)}...` : ex.title}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {progress.map((row) => (
                      <tr key={row.user_id} className="border-b-2 border-slate-700 light:border-slate-300 last:border-b-0">
                        <td className="pixel-font px-2 py-2 text-[8px] text-white light:text-slate-900">{row.username}</td>
                        {exercises.map((ex) => {
                          const exRow = row.exercises.find((r) => r.exercise_id === ex.id) ?? { exercise_id: ex.id, best_status: '-' }
                          const cls =
                            exRow.best_status === 'CORRECT'
                              ? 'text-neon-green'
                              : exRow.best_status === 'PARTIAL'
                                ? 'text-neon-yellow'
                                : exRow.best_status === '-'
                                  ? 'text-slate-400 light:text-slate-600'
                                  : 'text-rose-400 light:text-rose-600'
                          const label =
                            exRow.best_status === 'CORRECT'
                              ? 'ACERTOU'
                              : exRow.best_status === 'PARTIAL'
                                ? 'PARCIAL'
                                : exRow.best_status === '-'
                                  ? '—'
                                  : 'ERROU'
                          return (
                            <td
                              key={exRow.exercise_id}
                              title={exRow.best_status === '-' ? 'Sem tentativa' : `${exRow.attempts} tentativa(s)`}
                              className={`pixel-font px-2 py-2 text-center text-[8px] ${cls}`}
                            >
                              {label}
                            </td>
                          )
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
            <h2 className="pixel-font mb-4 mt-8 text-[11px] text-orange-400 [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">
              DIAGNÓSTICO DA TURMA
            </h2>
            <div className="border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 p-4 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]">
              {!diag || diag.exercises.length === 0 ? (
                <p className="pixel-font text-[9px] text-slate-400 light:text-slate-600">Sem exercícios para analisar.</p>
              ) : (
                <>
                  <p className="mb-3 text-[11px] text-slate-400 light:text-slate-600">
                    Exercícios ordenados do mais difícil para o mais fácil. Erro % = tentativas erradas antes do primeiro acerto.
                  </p>
                  <div tabIndex={0} role="region" aria-label="Tabela, role para o lado" className="overflow-x-auto">
                    <table className="w-full min-w-[640px] border-collapse text-left">
                      <thead>
                        <tr className="border-b-4 border-slate-600 light:border-slate-300">
                          {['EXERCÍCIO', 'TIPO', 'RESOLVERAM', 'DE PRIMEIRA', 'ERRO %', 'SITUAÇÃO'].map((h) => (
                            <th key={h} className="pixel-font px-2 py-2 text-[8px] text-neon-cyan">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {diag.exercises.map((r) => (
                          <tr key={r.exercise_id} className="border-b-2 border-slate-700 light:border-slate-300">
                            <td className="px-2 py-2 text-[11px] text-white light:text-slate-900">
                              {r.title}
                              {r.stuck_students.length > 0 && (
                                <span className="block text-[9px] text-rose-400 light:text-rose-600">
                                  Sem resolver: {r.stuck_students.join(', ')}
                                </span>
                              )}
                            </td>
                            <td className="px-2 py-2 text-[10px] text-slate-300 light:text-slate-700">{r.type}</td>
                            <td className="pixel-font px-2 py-2 text-[9px] text-white light:text-slate-900">{r.solved}/{r.students_total}</td>
                            <td className="pixel-font px-2 py-2 text-[9px] text-white light:text-slate-900">{r.first_try}/{r.attempted}</td>
                            <td className="pixel-font px-2 py-2 text-[9px] text-white light:text-slate-900">{r.error_rate}%</td>
                            <td className="px-2 py-2"><LevelBadge level={r.level} /></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <h3 className="pixel-font mb-2 mt-5 text-[9px] text-rose-400">ALUNOS QUE PRECISAM DE APOIO</h3>
                  <div className="space-y-1">
                    {diag.students.filter((st) => st.unsolved.length > 0 || st.wrong >= 3).map((st) => (
                      <div key={st.user_id} className="border-2 border-slate-600 light:border-slate-300 px-3 py-2 text-[11px] text-slate-300 light:text-slate-700">
                        <span className="pixel-font text-[8px] text-white light:text-slate-900">{st.username}</span>
                        {` — ${st.wrong} erro(s)`}
                        {st.unsolved.length > 0 ? `; não resolveu: ${st.unsolved.join(', ')}` : ''}
                      </div>
                    ))}
                    {diag.students.filter((st) => st.unsolved.length > 0 || st.wrong >= 3).length === 0 && (
                      <p className="text-[11px] text-slate-400 light:text-slate-600">Nenhum aluno com dificuldade relevante.</p>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
