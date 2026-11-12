import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Header from '../components/Header.jsx'
import BackButton from '../components/BackButton.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { getErrorMessage } from '../api/client.js'
import api from '../api/client.js'
import { xpProgress } from '../utils/xp.js'

import rosto01Homem from '../assets/rosto_01_homem.png'
import rosto01Mulher from '../assets/rosto_01_mulher.png'
import rosto02Homem from '../assets/rosto_02_homem.png'
import rosto02Mulher from '../assets/rosto_02_mulher.png'
import rosto03Homem from '../assets/rosto_03_homem.png'
import rosto03Mulher from '../assets/rosto_03_mulher.png'
import rosto06Homem from '../assets/rosto_06_homem.png'
import rosto06Mulher from '../assets/rosto_06_mulher.png'
import rosto07Homem from '../assets/rosto_07_homem.png'
import rosto07Mulher from '../assets/rosto_07_mulher.png'

const AVATAR_IMG = {
  rosto_01_homem: rosto01Homem,
  rosto_01_mulher: rosto01Mulher,
  rosto_02_homem: rosto02Homem,
  rosto_02_mulher: rosto02Mulher,
  rosto_03_homem: rosto03Homem,
  rosto_03_mulher: rosto03Mulher,
  rosto_06_homem: rosto06Homem,
  rosto_06_mulher: rosto06Mulher,
  rosto_07_homem: rosto07Homem,
  rosto_07_mulher: rosto07Mulher,
}

const PODIUM_STYLES = [
  { order: 2, height: 'h-28', border: 'border-neon-yellow', bg: 'bg-neon-yellow/10', text: 'text-neon-yellow', label: '2', medal: 'PRATA' },
  { order: 1, height: 'h-40', border: 'border-neon-cyan', bg: 'bg-neon-cyan/10', text: 'text-neon-cyan', label: '1', medal: 'OURO' },
  { order: 3, height: 'h-20', border: 'border-neon-purple', bg: 'bg-neon-purple/10', text: 'text-neon-purple', label: '3', medal: 'BRONZE' },
]

export default function Ranking() {
  const { user } = useAuth()
  const [entries, setEntries] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    async function fetchRanking() {
      try {
        const { data } = await api.get('/ranking')
        if (!cancelled) setEntries(data)
      } catch (err) {
        if (!cancelled) setError(getErrorMessage(err))
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    fetchRanking()
    return () => { cancelled = true }
  }, [])

  const top3 = entries.slice(0, 3)
  const rest = entries.slice(3)
  const myEntry = entries.find((e) => e.user_id === user?.id)

  return (
    <div className="bg-pixel-decor min-h-screen">
      <Header showHome={false} />

      <div className="relative z-10 mx-auto max-w-4xl px-4 py-6">
        <div className="mb-4">
          <BackButton />
        </div>
        <div className="mb-8 text-center">
          <h1 className="pixel-font text-base text-neon-yellow [text-shadow:3px_3px_0_rgba(0,0,0,0.8)]">
            RANKING
          </h1>
          <p className="mt-3 text-xs text-slate-400 light:text-slate-600">
            Os melhores programadores de Byteburg ordenados por experiência total acumulada
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <span className="pixel-font text-[10px] text-neon-cyan animate-pulse">Carregando...</span>
          </div>
        ) : error ? (
          <div className="border-4 border-rose-500/60 bg-rose-500/10 p-6 text-center">
            <p className="pixel-font text-[10px] text-rose-400 light:text-rose-600">{error}</p>
          </div>
        ) : entries.length === 0 ? (
          <div className="border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 p-8 text-center shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]">
            <p className="pixel-font text-[10px] text-slate-400 light:text-slate-600">Nenhum jogador no ranking ainda</p>
            <p className="mt-2 text-xs text-slate-500 light:text-slate-500">Conclua trilhas para ganhar XP e aparecer aqui!</p>
          </div>
        ) : (
          <>
            {top3.length > 0 && (
              <div className="mb-8 flex items-end justify-center gap-3 sm:gap-6">
                {PODIUM_STYLES.map((ps) => {
                  const entry = top3[parseInt(ps.label) - 1]
                  if (!entry) return <div key={ps.label} className="flex-1 max-w-[140px]" />
                  return (
                    <div key={ps.label} className={`flex-1 ${ps.order === 1 ? 'max-w-[160px]' : 'max-w-[140px]'}`}>
                      <Link to={`/perfil/${entry.user_id}`} className="group block text-center">
                        {AVATAR_IMG[entry.avatar_seed] && (
                          <img
                            src={AVATAR_IMG[entry.avatar_seed]}
                            alt={entry.username}
                            className={`mx-auto ${ps.order === 1 ? 'h-20 w-20' : 'h-16 w-16'} object-cover [image-rendering:pixelated] border-4 ${ps.border}`}
                          />
                        )}
                        <div className={`pixel-font mt-2 text-[10px] ${ps.text} group-hover:underline`}>{entry.username}</div>
                        {entry.title && (
                          <div className="pixel-font mx-auto mt-1 inline-block border border-neon-green/50 px-1 text-[6px] text-neon-green">
                            {entry.title}
                          </div>
                        )}
                        <div className="mt-1 text-[9px] text-slate-500 light:text-slate-500">Nivel {entry.level}</div>
                      </Link>
                      <div className={`${ps.height} border-4 ${ps.border} ${ps.bg} flex flex-col items-center justify-center shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]`}>
                        <span className={`pixel-font text-lg ${ps.text}`}>{ps.label}</span>
                        <span className={`pixel-font mt-1 text-[7px] ${ps.text}`}>{ps.medal}</span>
                        <span className="mt-2 text-xs font-bold text-white light:text-slate-900">{entry.total_xp} XP</span>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}

            <div className="mb-4 border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 p-4 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]">
              <div className="flex items-center justify-between">
                <h2 className="pixel-font text-[10px] text-neon-cyan">CLASSIFICACAO COMPLETA</h2>
                <span className="text-[9px] text-slate-500 light:text-slate-500">{entries.length} jogadores</span>
              </div>
            </div>

            <div className="space-y-2">
              {rest.map((entry) => {
                const isMe = entry.user_id === user?.id
                return (
                  <Link
                    key={entry.user_id}
                    to={`/perfil/${entry.user_id}`}
                    className={`group flex items-center gap-4 border-4 px-4 py-3 shadow-[4px_4px_0_0_rgba(0,0,0,0.6)] transition hover:-translate-y-[1px] ${
                      isMe ? 'border-neon-green/60 bg-neon-green/10' : 'border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200'
                    }`}
                  >
                    <span className="pixel-font w-8 text-center text-[10px] text-slate-400 light:text-slate-600">
                      {entry.position}
                    </span>
                    {AVATAR_IMG[entry.avatar_seed] && (
                      <img
                        src={AVATAR_IMG[entry.avatar_seed]}
                        alt={entry.username}
                        className="h-10 w-10 object-cover [image-rendering:pixelated] border-2 border-slate-600 light:border-slate-300"
                      />
                    )}
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="pixel-font text-[10px] text-neon-cyan group-hover:underline">{entry.username}</span>
                        {entry.title && (
                          <span className="pixel-font border border-neon-green/50 px-1 text-[6px] text-neon-green">{entry.title}</span>
                        )}
                        {isMe && (
                          <span className="pixel-font border-2 border-neon-green/60 px-1 text-[6px] text-neon-green">VOCE</span>
                        )}
                      </div>
                      <div className="mt-1 text-[9px] text-slate-500 light:text-slate-500">
                        Nivel {entry.level} {entry.preferred_language ? `| ${entry.preferred_language}` : ''}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-bold text-white light:text-slate-900">{entry.total_xp}</div>
                      <div className="text-[8px] uppercase tracking-widest text-neon-yellow">XP</div>
                    </div>
                  </Link>
                )
              })}
            </div>

            {myEntry && myEntry.position > 3 && (
              <div className="mt-4 border-4 border-neon-green/40 bg-neon-green/5 p-3 text-center">
                <span className="pixel-font text-[9px] text-neon-green">
                  Sua posição: {myEntry.position} | {myEntry.total_xp} XP | Nivel {myEntry.level}
                </span>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
