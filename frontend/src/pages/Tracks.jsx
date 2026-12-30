import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Header from '../components/Header.jsx'
import BackButton from '../components/BackButton.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import api from '../api/client.js'
import { getErrorMessage } from '../api/client.js'

const DIFF_COLORS = {
  INICIANTE: 'border-emerald-400 text-emerald-300',
  INTERMEDIARIO: 'border-amber-400 text-amber-300',
  AVANCADO: 'border-rose-400 text-rose-300',
}

export default function Tracks() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [tracks, setTracks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchTracks = async () => {
    try {
      const { data } = await api.get('/tracks')
      setTracks(data)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTracks()
  }, [])

  const handleReset = async () => {
    try {
      await api.delete('/tracks/progress')
      await fetchTracks()
    } catch (err) {
      setError(getErrorMessage(err))
    }
  }

  const level = user?.level ?? 1
  const xp = user?.xp ?? 0
  const streak = user?.streak_days ?? 0
  const xpForNextLevel = level * 1000
  const xpProgress = Math.min((xp / xpForNextLevel) * 100, 100)
  const totalModules = tracks.reduce((a, t) => a + t.lessons_count, 0)
  const completedModules = tracks.reduce((a, t) => a + t.completed_count, 0)
  const overallProgress = totalModules > 0 ? Math.round((completedModules / totalModules) * 100) : 0

  if (loading) {
    return (
      <div className="bg-pixel-decor min-h-screen">
        <Header />
        <div className="relative z-10 flex min-h-[60vh] items-center justify-center">
          <p className="pixel-font text-sm text-neon-cyan animate-pulse">CARREGANDO...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-pixel-decor min-h-screen">
      <Header />

      <div className="relative z-10 mx-auto max-w-7xl px-4 py-8 lg:flex lg:gap-6">
        <main className="flex-1">
          <div className="mb-4">
            <BackButton />
          </div>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="pixel-font mb-2 text-lg text-neon-cyan [text-shadow:3px_3px_0_rgba(0,0,0,0.8)]">
                TRILHAS DE APRENDIZADO
              </h1>
              <p className="text-sm text-slate-400 light:text-slate-600">
                Siga o caminho da lógica de programação do zero ao avancado, no seu ritmo.
              </p>
            </div>
            <div className="flex items-center gap-2">
              {user?.role === 'TEACHER' && (
                <button
                  type="button"
                  onClick={() => navigate('/trilhas/nova')}
                  className="pixel-font border-4 border-neon-purple/70 bg-purple-600 px-3 py-2 text-[8px] text-white shadow-[0_4px_0_0_rgba(0,0,0,0.6)] transition hover:brightness-110 active:translate-y-[2px]"
                >
                  + NOVA TRILHA
                </button>
              )}
              {completedModules > 0 && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="pixel-font border-4 border-rose-500/60 bg-panel light:bg-slate-200 px-3 py-2 text-[7px] text-rose-400 light:text-rose-600 shadow-[0_4px_0_0_rgba(0,0,0,0.6)] hover:bg-rose-500 hover:text-white active:translate-y-[2px]"
                >
                  ZERAR PROGRESSO
                </button>
              )}
            </div>
          </div>

          {error && (
            <div className="mb-4 border-4 border-rose-500/60 bg-rose-500/10 p-3">
              <p className="text-xs text-rose-400 light:text-rose-600">{error}</p>
            </div>
          )}

          <div className="relative">
            <div className="absolute left-6 top-0 bottom-0 w-1 bg-slate-700 light:bg-slate-300" />

            <div className="space-y-6">
              {tracks.map((track, idx) => {
                const isCompleted = track.is_completed
                const isStarted = track.completed_count > 0
                const isLocked = !track.is_unlocked
                const progress = track.progress_pct

                return (
                  <div key={track.slug} className="relative flex items-start gap-4">
                    <div
                      className={`relative z-10 flex h-12 w-12 shrink-0 items-center justify-center border-4 ${
                        isCompleted
                          ? 'border-neon-cyan bg-neon-cyan'
                          : isLocked
                            ? 'border-slate-700 light:border-slate-400 bg-slate-900 light:bg-slate-300'
                            : isStarted
                              ? 'border-neon-pink bg-slate-800 light:bg-slate-200'
                              : 'border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200'
                      } shadow-[4px_4px_0_0_rgba(0,0,0,0.7)]`}
                    >
                      <span className={`pixel-font text-[10px] ${isCompleted ? 'text-slate-950' : isLocked ? 'text-slate-400 light:text-slate-600' : 'text-slate-300 light:text-slate-700'}`}>
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                    </div>

                    <div className={`flex-1 border-4 p-5 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)] ${
                      isLocked
                        ? 'border-slate-700 light:border-slate-400 bg-slate-900/60 light:bg-slate-200/60'
                        : 'border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200'
                    }`}>
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h2 className={`pixel-font text-[11px] [text-shadow:2px_2px_0_rgba(0,0,0,0.8)] ${
                            isLocked ? 'text-slate-400 light:text-slate-600' : 'text-white light:text-slate-900'
                          }`}>
                            {track.title}
                          </h2>
                          <p className={`mt-2 text-xs ${isLocked ? 'text-slate-400 light:text-slate-600' : 'text-slate-400 light:text-slate-600'}`}>
                            {isLocked
                              ? 'Conclua a trilha anterior para desbloquear.'
                              : `${track.lessons_count} lições disponíveis.`}
                          </p>
                        </div>
                        <span className={`pixel-font shrink-0 border-2 px-2 py-1 text-[7px] ${DIFF_COLORS[track.difficulty] || track.difficulty}`}>
                          {track.difficulty}
                        </span>
                      </div>

                      <div className="mt-4 flex items-center gap-4 text-[10px] text-slate-400 light:text-slate-600">
                        <span>{track.lessons_count} lições</span>
                        <span>{track.completed_count}/{track.lessons_count} concluidas</span>
                        <span className="font-bold text-neon-cyan">{progress}%</span>
                      </div>

                      <div className="mt-2 h-2 border border-slate-600 light:border-slate-300 bg-slate-900 light:bg-slate-300">
                        <div
                          className={`h-full ${isCompleted ? 'bg-neon-cyan' : 'bg-neon-pink'}`}
                          style={{ width: `${progress}%` }}
                        />
                      </div>

                      <div className="mt-4 flex items-center gap-2">
                        {isLocked ? (
                          <span className="pixel-font border-4 border-slate-700 light:border-slate-400 bg-slate-900 light:bg-slate-300 px-4 py-2 text-[8px] text-slate-400 light:text-slate-600 shadow-[0_4px_0_0_rgba(0,0,0,0.6)]">
                            BLOQUEADA
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => navigate(`/trilhas/${track.slug}`)}
                            className={`pixel-font border-4 px-4 py-2 text-[8px] shadow-[0_4px_0_0_rgba(0,0,0,0.6)] transition active:translate-y-[2px] active:shadow-[0_2px_0_0_rgba(0,0,0,0.6)] ${
                              isCompleted
                                ? 'border-slate-600 light:border-slate-300 bg-panel-dark light:bg-slate-100 text-slate-400 light:text-slate-600'
                                : isStarted
                                  ? 'border-neon-cyan/60 bg-panel-dark light:bg-slate-100 text-neon-cyan hover:bg-neon-cyan hover:text-slate-950'
                                  : 'border-neon-purple/70 bg-purple-600 text-white hover:brightness-110'
                            }`}
                          >
                            {isCompleted ? 'REVISAR' : isStarted ? 'CONTINUAR' : 'INICIAR'}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </main>

        <aside className="mt-8 lg:mt-0 lg:w-80 lg:shrink-0">
          <div className="sticky top-4 space-y-4">
            <div className="border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 p-5 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]">
              <h3 className="pixel-font mb-4 text-[10px] text-neon-cyan [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">
                SEU PROGRESSO
              </h3>

              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400 light:text-slate-600">Nível</span>
                    <span className="pixel-font text-neon-cyan">{level}</span>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400 light:text-slate-600">XP Total</span>
                    <span className="font-bold text-white light:text-slate-900">{xp}</span>
                  </div>
                  <div className="mt-2 h-2 border border-slate-600 light:border-slate-300 bg-slate-900 light:bg-slate-300">
                    <div className="h-full bg-neon-cyan" style={{ width: `${xpProgress}%` }} />
                  </div>
                  <div className="mt-1 text-right text-[9px] text-slate-400 light:text-slate-600">
                    {xp} / {xpForNextLevel} XP
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400 light:text-slate-600">Sequência</span>
                    <span className="font-bold text-neon-pink">{streak} dias</span>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400 light:text-slate-600">Lições concluidas</span>
                    <span className="font-bold text-white light:text-slate-900">{completedModules}/{totalModules}</span>
                  </div>
                  <div className="mt-2 h-2 border border-slate-600 light:border-slate-300 bg-slate-900 light:bg-slate-300">
                    <div className="h-full bg-neon-purple" style={{ width: `${overallProgress}%` }} />
                  </div>
                  <div className="mt-1 text-right text-[9px] text-slate-400 light:text-slate-600">
                    {overallProgress}% concluído
                  </div>
                </div>

                <div className="border-t-2 border-slate-700 light:border-slate-300 pt-4">
                  <div className="text-xs text-slate-400 light:text-slate-600">Linguagem</div>
                  <div className="mt-1 pixel-font text-[10px] text-white light:text-slate-900">
                    {user?.preferred_language ?? 'Não definida'}
                  </div>
                </div>
              </div>
            </div>

            <div className="border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 p-5 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]">
              <h3 className="pixel-font mb-4 text-[10px] text-neon-purple [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">
                CONQUISTAS
              </h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3 border-2 border-neon-cyan/40 bg-slate-800 light:bg-slate-200 px-3 py-2">
                  <span className="pixel-font text-[9px] text-neon-cyan">LV.{level}</span>
                  <span className="text-[10px] text-slate-300 light:text-slate-700">Nível alcancado</span>
                </div>
                <div className={`flex items-center gap-3 border-2 px-3 py-2 ${streak >= 3 ? 'border-neon-pink/40 bg-slate-800 light:bg-slate-200' : 'border-slate-700 light:border-slate-300 bg-slate-900/50 light:bg-slate-200/50'}`}>
                  <span className={`pixel-font text-[9px] ${streak >= 3 ? 'text-neon-pink' : 'text-slate-400 light:text-slate-600'}`}>STREAK</span>
                  <span className={`text-[10px] ${streak >= 3 ? 'text-slate-300 light:text-slate-700' : 'text-slate-400 light:text-slate-600'}`}>3 dias de sequência</span>
                </div>
                <div className={`flex items-center gap-3 border-2 px-3 py-2 ${completedModules >= 5 ? 'border-neon-purple/40 bg-slate-800 light:bg-slate-200' : 'border-slate-700 light:border-slate-300 bg-slate-900/50 light:bg-slate-200/50'}`}>
                  <span className={`pixel-font text-[9px] ${completedModules >= 5 ? 'text-purple-300 light:text-purple-800' : 'text-slate-400 light:text-slate-600'}`}>EXPLORER</span>
                  <span className={`text-[10px] ${completedModules >= 5 ? 'text-slate-300 light:text-slate-700' : 'text-slate-400 light:text-slate-600'}`}>5 lições concluidas</span>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
