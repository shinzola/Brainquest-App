import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Header from '../components/Header.jsx'
import api, { getErrorMessage } from '../api/client.js'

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

const ICON_SVG = {
  trophy_bronze: '#cd7f32',
  trophy_silver: '#c0c0c0',
  trophy_gold: '#ffd700',
  crown: '#ffd700',
  spark: '#fbbf24',
  flame: '#f97316',
  inferno: '#ef4444',
  streak_bronze: '#cd7f32',
  streak_silver: '#c0c0c0',
  streak_gold: '#ffd700',
  handshake: '#22c55e',
  effort: '#a855f7',
}

function PixelIcon({ name, size = 20 }) {
  const color = ICON_SVG[name] || '#64748b'
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" shapeRendering="crispEdges" className="[image-rendering:pixelated]">
      <rect x="4" y="2" width="8" height="2" fill={color} />
      <rect x="3" y="4" width="10" height="4" fill={color} />
      <rect x="5" y="8" width="2" height="3" fill={color} />
      <rect x="9" y="8" width="2" height="3" fill={color} />
      <rect x="4" y="11" width="8" height="2" fill={color} />
      <rect x="3" y="13" width="10" height="1" fill={color} opacity="0.6" />
    </svg>
  )
}

export default function PerfilPublico() {
  const { userId } = useParams()
  const [profile, setProfile] = useState(null)
  const [achievements, setAchievements] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    async function fetchProfile() {
      try {
        const [profRes, achRes] = await Promise.all([
          api.get(`/perfis/user/${userId}/public`),
          api.get(`/achievements/user/${userId}`),
        ])
        if (cancelled) return
        setProfile(profRes.data)
        setAchievements(achRes.data)
      } catch (err) {
        if (!cancelled) setError(getErrorMessage(err))
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    fetchProfile()
    return () => { cancelled = true }
  }, [userId])

  return (
    <div className="bg-pixel-decor min-h-screen">
      <Header />
      <div className="relative z-10 mx-auto max-w-3xl px-4 py-8">
        <Link
          to="/ranking"
          className="pixel-font mb-6 inline-block border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 px-4 py-2 text-[9px] text-slate-300 light:text-slate-700 shadow-[0_4px_0_0_rgba(0,0,0,0.6)] transition hover:text-white light:hover:text-slate-900 active:translate-y-[2px]"
        >
          VOLTAR AO RANKING
        </Link>

        {loading ? (
          <div className="flex justify-center py-20">
            <span className="pixel-font text-[10px] text-neon-cyan animate-pulse">CARREGANDO...</span>
          </div>
        ) : error ? (
          <div className="border-4 border-rose-500/60 bg-rose-500/10 p-6 text-center">
            <p className="pixel-font text-[10px] text-rose-400 light:text-rose-600">{error}</p>
          </div>
        ) : profile ? (
          <>
            <div className="mb-8 border-4 border-neon-cyan/60 bg-panel light:bg-slate-200 p-6 shadow-[8px_8px_0_0_rgba(0,0,0,0.7)]">
              <div className="flex flex-wrap items-center gap-6">
                {AVATAR_IMG[profile.avatar_seed] && (
                  <img
                    src={AVATAR_IMG[profile.avatar_seed]}
                    alt={profile.username}
                    className="h-24 w-24 object-cover [image-rendering:pixelated] border-4 border-neon-cyan/60"
                  />
                )}
                <div className="flex-1">
                  <div className="pixel-font text-[16px] text-neon-cyan [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">
                    {profile.username}
                  </div>
                  {profile.title && (
                    <div className="pixel-font mt-2 inline-block border-2 border-neon-green/60 bg-neon-green/10 px-2 py-1 text-[8px] text-neon-green">
                      {profile.title}
                    </div>
                  )}
                  <div className="mt-2 text-xs text-slate-400 light:text-slate-600">
                    Linguagem: <span className="font-bold text-white light:text-slate-900">{profile.preferred_language ?? '—'}</span>
                  </div>
                  <div className="mt-1 text-[10px] text-slate-500 light:text-slate-500">
                    Membro desde {new Date(profile.member_since).toLocaleDateString('pt-BR')}
                  </div>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { label: 'NIVEL', value: profile.level, color: 'text-neon-cyan' },
                  { label: 'XP', value: profile.total_xp, color: 'text-neon-yellow' },
                  { label: 'SEQUENCIA', value: `${profile.current_streak} dias`, color: 'text-neon-pink' },
                  { label: 'CONQUISTAS', value: profile.unlocked_achievements, color: 'text-neon-green' },
                ].map((s) => (
                  <div key={s.label} className="border-4 border-slate-600 light:border-slate-300 bg-slate-800 light:bg-slate-100 px-3 py-3 text-center shadow-[4px_4px_0_0_rgba(0,0,0,0.6)]">
                    <div className={`text-base font-extrabold ${s.color}`}>{s.value}</div>
                    <div className="mt-1 text-[8px] font-bold uppercase tracking-widest text-slate-400 light:text-slate-600">{s.label}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 p-6 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]">
              <h2 className="pixel-font mb-4 text-[11px] text-neon-yellow [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">
                CONQUISTAS DESBLOQUEADAS ({achievements.length})
              </h2>
              {achievements.length === 0 ? (
                <p className="text-xs text-slate-500 light:text-slate-500">
                  Ainda nao desbloqueou nenhuma conquista.
                </p>
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {achievements.map((ach) => (
                    <div key={ach.id} className="border-2 border-slate-600 light:border-slate-300 bg-slate-800 light:bg-slate-100 p-3">
                      <div className="flex items-center gap-2">
                        <PixelIcon name={ach.icon} />
                        <span className="pixel-font text-[7px] text-white light:text-slate-900">{ach.title_name}</span>
                      </div>
                      <p className="mt-2 text-[10px] leading-snug text-slate-400 light:text-slate-600">{ach.title}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        ) : null}
      </div>
    </div>
  )
}
