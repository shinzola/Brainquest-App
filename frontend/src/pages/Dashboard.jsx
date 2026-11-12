import Header from '../components/Header.jsx'
import BackButton from '../components/BackButton.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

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

const weeklyData = [
  { day: 'Seg', desafios: 4, xp: 120 },
  { day: 'Ter', desafios: 6, xp: 180 },
  { day: 'Qua', desafios: 3, xp: 90 },
  { day: 'Qui', desafios: 8, xp: 240 },
  { day: 'Sex', desafios: 5, xp: 150 },
  { day: 'Sáb', desafios: 7, xp: 210 },
  { day: 'Dom', desafios: 2, xp: 60 },
]

const categoryData = [
  { name: 'Lógica', value: 12, color: '#22d3ee' },
  { name: 'Loops', value: 8, color: '#ec4899' },
  { name: 'Funções', value: 6, color: '#a78bfa' },
  { name: 'Arrays', value: 4, color: '#84cc16' },
]

const difficultyData = [
  { name: 'Fácil', concluidos: 18, cor: '#84cc16' },
  { name: 'Médio', concluidos: 10, cor: '#fbbf24' },
  { name: 'Difícil', concluidos: 4, cor: '#f43f5e' },
]

export default function Dashboard() {
  const { user } = useAuth()

  const stats = [
    { label: 'Nível', value: user?.level ?? 1, emoji: '⭐' },
    { label: 'XP', value: user?.xp ?? 0, emoji: '⚡' },
    { label: 'Sequência', value: `${user?.streak_days ?? 0} dias`, emoji: '🔥' },
  ]

  return (
    <div className="bg-pixel-decor min-h-screen">
      <Header showHome={false} />

      <main className="relative z-10 mx-auto max-w-5xl px-6 py-12">
        <div className="mb-6">
          <BackButton />
        </div>
        <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4 border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 px-6 py-4 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]">
            <img
              src={AVATAR_IMG[user?.avatar_seed]}
              alt="Avatar"
              className="h-16 w-16 object-cover [image-rendering:pixelated]"
            />
            <div className="text-left">
              <div className="pixel-font text-xs text-neon-cyan">{user?.username ?? 'Usuário'}</div>
              <div className="mt-1 text-xs text-slate-400 light:text-slate-600">
                Linguagem: <span className="font-bold text-white light:text-slate-900">{user?.preferred_language ?? '—'}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {stats.map((s) => (
              <div key={s.label} className="border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 px-4 py-3 text-center shadow-[4px_4px_0_0_rgba(0,0,0,0.7)]">
                <div className="text-2xl">{s.emoji}</div>
                <div className="mt-1 text-lg font-extrabold text-white light:text-slate-900">{s.value}</div>
                <div className="mt-1 text-[9px] font-bold uppercase tracking-widest text-neon-cyan">{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 p-6 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]">
            <h2 className="pixel-font mb-6 text-[11px] text-neon-cyan [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">
              DESAFIOS POR DIA
            </h2>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="day" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1e293b', border: '4px solid #475569', fontSize: 12 }}
                  labelStyle={{ color: '#22d3ee' }}
                />
                <Bar dataKey="desafios" fill="#22d3ee" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 p-6 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]">
            <h2 className="pixel-font mb-6 text-[11px] text-neon-pink [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">
              XP GANHO POR DIA
            </h2>
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="day" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1e293b', border: '4px solid #475569', fontSize: 12 }}
                  labelStyle={{ color: '#ec4899' }}
                />
                <Line type="monotone" dataKey="xp" stroke="#ec4899" strokeWidth={3} dot={{ fill: '#ec4899', r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 p-6 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]">
            <h2 className="pixel-font mb-6 text-[11px] text-neon-purple [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">
              DESAFIOS POR CATEGORIA
            </h2>
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie
                  data={categoryData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  label={({ name, value }) => `${name}: ${value}`}
                  labelLine={false}
                  style={{ fontSize: 11 }}
                >
                  {categoryData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#1e293b', border: '4px solid #475569', fontSize: 12 }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 p-6 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]">
            <h2 className="pixel-font mb-6 text-[11px] text-neon-cyan [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">
              CONCLUIDOS POR DIFICULDADE
            </h2>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={difficultyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1e293b', border: '4px solid #475569', fontSize: 12 }}
                  labelStyle={{ color: '#22d3ee' }}
                />
                <Bar dataKey="concluidos" radius={[4, 4, 0, 0]}>
                  {difficultyData.map((entry) => (
                    <Cell key={entry.name} fill={entry.cor} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </main>
    </div>
  )
}
