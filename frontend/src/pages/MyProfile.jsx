import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Header from '../components/Header.jsx'
import BackButton from '../components/BackButton.jsx'
import LevelBadge from '../components/LevelBadge.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { getErrorMessage } from '../api/client.js'
import api from '../api/client.js'
import Alert from '../components/Alert.jsx'
import Button from '../components/Button.jsx'
import InputField from '../components/InputField.jsx'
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

const AVATAR_CHOICES = [
  { seed: 'rosto_01_homem', name: 'Avatar 1', img: rosto01Homem },
  { seed: 'rosto_01_mulher', name: 'Avatar 2', img: rosto01Mulher },
  { seed: 'rosto_02_homem', name: 'Avatar 3', img: rosto02Homem },
  { seed: 'rosto_02_mulher', name: 'Avatar 4', img: rosto02Mulher },
  { seed: 'rosto_03_homem', name: 'Avatar 5', img: rosto03Homem },
  { seed: 'rosto_03_mulher', name: 'Avatar 6', img: rosto03Mulher },
  { seed: 'rosto_06_homem', name: 'Avatar 7', img: rosto06Homem },
  { seed: 'rosto_06_mulher', name: 'Avatar 8', img: rosto06Mulher },
  { seed: 'rosto_07_homem', name: 'Avatar 9', img: rosto07Homem },
  { seed: 'rosto_07_mulher', name: 'Avatar 10', img: rosto07Mulher },
]

const LANGUAGES = ['Python', 'Java', 'JavaScript', 'C']

const CATEGORY_COLORS = {
  Blocos: '#22d3ee',
  Quiz: '#a78bfa',
  Código: '#ec4899',
}

const STATUS_COLORS = {
  Corretos: '#84cc16',
  Parciais: '#fbbf24',
  Incorretos: '#f43f5e',
}

const PASSWORD_RULES = {
  length: (v) => v.length >= 8,
  upper: (v) => /[A-Z]/.test(v),
  lower: (v) => /[a-z]/.test(v),
  number: (v) => /[0-9]/.test(v),
  symbol: (v) => /[^A-Za-z0-9]/.test(v),
}

function passwordHint(v) {
  if (!v) return ''
  const missing = []
  if (!PASSWORD_RULES.length(v)) missing.push('8+ caracteres')
  if (!PASSWORD_RULES.upper(v)) missing.push('maiuscula')
  if (!PASSWORD_RULES.lower(v)) missing.push('minuscula')
  if (!PASSWORD_RULES.number(v)) missing.push('número')
  if (!PASSWORD_RULES.symbol(v)) missing.push('simbolo')
  return missing.length ? `Falta: ${missing.join(', ')}` : 'Senha valida!'
}

function validatePassword(v) {
  if (!PASSWORD_RULES.length(v)) return 'A senha deve ter pelo menos 8 caracteres.'
  if (!PASSWORD_RULES.upper(v)) return 'Inclua pelo menos 1 letra maiuscula.'
  if (!PASSWORD_RULES.lower(v)) return 'Inclua pelo menos 1 letra minuscula.'
  if (!PASSWORD_RULES.number(v)) return 'Inclua pelo menos 1 número.'
  if (!PASSWORD_RULES.symbol(v)) return 'Inclua pelo menos 1 simbolo.'
  return undefined
}

const MENU_ITEMS = [
  { key: 'dashboard', label: 'Dashboard' },
  { key: 'perfil', label: 'Atualizar Perfil' },
]

export default function MyProfile() {
  const { user, updateProfile, refreshUser } = useAuth()
  const [activeSection, setActiveSection] = useState('dashboard')

  const [form, setForm] = useState({
    username: user?.username ?? '',
    email: user?.email ?? '',
    full_name: user?.full_name ?? '',
    password: '',
    confirmPassword: '',
  })
  const [fieldErrors, setFieldErrors] = useState({})
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  const [selectedAvatar, setSelectedAvatar] = useState(user?.avatar_seed ?? '')
  const [selectedLanguage, setSelectedLanguage] = useState(user?.preferred_language ?? '')
  const [stats, setStats] = useState(null)
  const [statsError, setStatsError] = useState('')
  const [reportOpen, setReportOpen] = useState(false)

  useEffect(() => {
    let cancelled = false
    async function fetchStats() {
      try {
        const [{ data }] = await Promise.all([
          api.get('/stats/me'),
          refreshUser().catch(() => null),
        ])
        if (!cancelled) {
          setStats(data)
          setStatsError('')
        }
      } catch (err) {
        if (!cancelled) setStatsError(getErrorMessage(err))
      }
    }
    const onVisible = () => {
      if (document.visibilityState === 'visible') fetchStats()
    }
    fetchStats()
    const timer = setInterval(onVisible, 10000)
    window.addEventListener('focus', onVisible)
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      cancelled = true
      clearInterval(timer)
      window.removeEventListener('focus', onVisible)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [refreshUser])

  const statCards = [
    { label: 'Nível', value: user?.level ?? 1 },
    { label: 'XP', value: user?.xp ?? 0 },
    { label: 'XP HOJE', value: stats?.today_xp ?? 0 },
    { label: 'Sequência', value: `${user?.streak_days ?? 0} dias` },
  ]

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    setFieldErrors({ ...fieldErrors, [e.target.name]: undefined })
  }

  const handleProfileSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    const errors = {}
    if (!form.username || form.username.trim().length < 3) errors.username = 'Usuário deve ter no mínimo 3 caracteres.'
    if (!form.email) errors.email = 'Informe um e-mail.'
    if (form.password) {
      const pwErr = validatePassword(form.password)
      if (pwErr) errors.password = pwErr
      if (form.confirmPassword !== form.password) errors.confirmPassword = 'As senhas não coincidem.'
    }
    setFieldErrors(errors)
    if (Object.keys(errors).length) return

    const payload = {
      username: form.username.trim(),
      email: form.email.trim(),
    }
    if (form.full_name) payload.full_name = form.full_name.trim()
    if (form.password) payload.password = form.password
    if (selectedAvatar) payload.avatar_seed = selectedAvatar
    if (selectedLanguage) payload.preferred_language = selectedLanguage

    setLoading(true)
    try {
      await updateProfile(payload)
      setSuccess('Perfil atualizado com sucesso!')
      setForm({ ...form, password: '', confirmPassword: '' })
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-pixel-decor min-h-screen">
      <Header showHome={false} />

      <div className="relative z-10 mx-auto flex max-w-7xl gap-0 px-0 lg:gap-6 lg:px-4 lg:py-6">
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r-4 border-slate-700 light:border-slate-300 bg-panel light:bg-slate-200 lg:block">
          <div className="border-b-4 border-slate-700 light:border-slate-300 p-6">
            <div className="flex items-center gap-3">
              {AVATAR_IMG[user?.avatar_seed] && (
                <img
                  src={AVATAR_IMG[user.avatar_seed]}
                  alt="Avatar"
                  className="h-12 w-12 object-cover [image-rendering:pixelated]"
                />
              )}
              <div>
                <div className="pixel-font text-[10px] text-neon-cyan">{user?.username ?? 'Usuário'}</div>
                <div className="mt-1 text-[9px] text-slate-400 light:text-slate-600">Nível {user?.level ?? 1}</div>
              </div>
            </div>
          </div>

          <nav className="p-3">
            {MENU_ITEMS.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setActiveSection(item.key)}
                className={`pixel-font mb-1 flex w-full items-center gap-3 border-4 px-4 py-3 text-left text-[10px] transition ${
                  activeSection === item.key
                    ? 'border-neon-cyan/60 bg-slate-800 light:bg-slate-200 text-neon-cyan shadow-[4px_4px_0_0_rgba(34,211,238,0.2)]'
                    : 'border-transparent bg-transparent text-slate-400 light:text-slate-600 hover:border-slate-600 light:hover:border-slate-300 hover:bg-slate-800/50 light:hover:bg-slate-100/50 hover:text-white light:hover:text-slate-900'
                }`}
              >
                <span className={`h-2 w-2 ${activeSection === item.key ? 'bg-neon-cyan' : 'bg-slate-600 light:bg-slate-400'}`} />
                {item.label}
              </button>
            ))}
            <Link
              to="/trilhas"
              className="pixel-font mt-1 flex w-full items-center gap-3 border-4 border-transparent px-4 py-3 text-left text-[10px] text-slate-400 light:text-slate-600 transition hover:border-slate-600 light:hover:border-slate-300 hover:bg-slate-800/50 light:hover:bg-slate-100/50 hover:text-white light:hover:text-slate-900"
            >
              <span className="h-2 w-2 bg-slate-600 light:bg-slate-400" />
              Trilhas
            </Link>
          </nav>
        </aside>

        <div className="flex-1 px-4 py-6 lg:px-0">
          <div className="mb-4">
            <BackButton />
          </div>
          <div className="mb-6 flex items-center gap-4 lg:hidden">
            <select aria-label="Seção do perfil"
              value={activeSection}
              onChange={(e) => setActiveSection(e.target.value)}
              className="pixel-font border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 px-3 py-2 text-[9px] text-neon-cyan"
            >
              {MENU_ITEMS.map((item) => (
                <option key={item.key} value={item.key}>{item.label}</option>
              ))}
            </select>
          </div>

          {activeSection === 'dashboard' && (
            <div>
              <h1 className="pixel-font mb-8 text-base text-neon-cyan [text-shadow:3px_3px_0_rgba(0,0,0,0.8)]">
                DASHBOARD
              </h1>

              <div className="mb-8 flex flex-wrap items-center gap-6">
                <div className="flex items-center gap-4 border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 px-6 py-4 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]">
                  {AVATAR_IMG[user?.avatar_seed] && (
                    <img
                      src={AVATAR_IMG[user.avatar_seed]}
                      alt="Avatar"
                      className="h-16 w-16 object-cover [image-rendering:pixelated]"
                    />
                  )}
                  <div className="text-left">
                    <div className="pixel-font text-xs text-neon-cyan">{user?.username ?? 'Usuário'}</div>
                    {user?.title && (
                      <div className="pixel-font mt-1 inline-block border-2 border-neon-green/60 bg-neon-green/10 px-2 py-0.5 text-[7px] text-neon-green">
                        {user.title}
                      </div>
                    )}
                    <div className="mt-1 text-xs text-slate-400 light:text-slate-600">
                      Linguagem: <span className="font-bold text-white light:text-slate-900">{user?.preferred_language ?? '—'}</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {statCards.map((s) => (
                    <div key={s.label} className="border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 px-4 py-3 text-center shadow-[4px_4px_0_0_rgba(0,0,0,0.7)]">
                      <div className="text-lg font-extrabold text-white light:text-slate-900">{s.value}</div>
                      <div className="mt-1 text-[9px] font-bold uppercase tracking-widest text-neon-cyan">{s.label}</div>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setReportOpen(true)}
                  className="pixel-font border-4 border-neon-yellow/60 bg-neon-yellow/10 px-4 py-3 text-[10px] text-neon-yellow shadow-[0_4px_0_0_rgba(0,0,0,0.6)] transition hover:bg-neon-yellow/20 active:translate-y-[2px] active:shadow-[0_2px_0_0_rgba(0,0,0,0.6)]"
                >
                  GERAR RELATÓRIO
                </button>
              </div>

              {statsError && (
                <div className="mb-6 border-4 border-rose-500/60 bg-rose-500/10 p-4">
                  <p className="pixel-font text-[9px] text-rose-400 light:text-rose-600">{statsError}</p>
                </div>
              )}

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 p-6 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)] lg:col-span-2">
                  <h2 className="pixel-font mb-2 text-[11px] text-neon-yellow [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">
                    DIAGNÓSTICO DE DESEMPENHO
                  </h2>
                  <p className="mb-4 text-[11px] text-slate-400 light:text-slate-600">
                    Mostra onde você erra mais e quais atividades pedem revisão.
                  </p>
                  <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {[
                      { label: 'TAXA DE ACERTO', value: `${stats?.accuracy_pct ?? 0}%` },
                      { label: 'DE PRIMEIRA', value: `${stats?.first_try_pct ?? 0}%` },
                      { label: 'TENTATIVAS P/ ACERTAR', value: stats?.avg_attempts_to_solve ?? 0 },
                      { label: 'EXERCÍCIOS', value: (stats?.difficulties ?? []).length },
                    ].map((m) => (
                      <div key={m.label} className="border-4 border-slate-600 light:border-slate-300 bg-slate-800 light:bg-slate-100 p-3 text-center">
                        <div className="text-lg font-extrabold text-white light:text-slate-900">{m.value}</div>
                        <div className="mt-1 text-[8px] font-bold uppercase tracking-widest text-neon-cyan">{m.label}</div>
                      </div>
                    ))}
                  </div>

                  <div className="mb-4 space-y-2">
                    {(stats?.insights ?? []).map((i, idx) => (
                      <div
                        key={idx}
                        className={`border-l-8 border-y-2 border-r-2 px-3 py-2 text-[11px] ${
                          i.kind === 'critical'
                            ? 'border-rose-500 bg-rose-500/10 text-rose-200 light:text-rose-800'
                            : i.kind === 'warn'
                              ? 'border-orange-400 bg-orange-400/10 text-orange-100 light:text-orange-800'
                              : i.kind === 'good'
                                ? 'border-neon-green bg-neon-green/10 text-emerald-100 light:text-emerald-800'
                                : 'border-neon-cyan bg-neon-cyan/10 text-slate-200 light:text-slate-700'
                        }`}
                      >
                        {i.text}
                      </div>
                    ))}
                  </div>

                  {(stats?.type_accuracy ?? []).length > 0 && (
                    <div className="mb-4 space-y-2">
                      <h3 className="pixel-font text-[9px] text-neon-purple">ACERTO POR TIPO</h3>
                      {stats.type_accuracy.map((t) => (
                        <div key={t.name}>
                          <div className="mb-1 flex justify-between text-[10px] text-slate-300 light:text-slate-700">
                            <span>{t.name} ({t.correct}/{t.attempts} tentativas certas)</span>
                            <span className="pixel-font text-[8px]">{t.accuracy}%</span>
                          </div>
                          <div className="h-4 border-2 border-slate-600 light:border-slate-400 bg-slate-900 light:bg-slate-100">
                            <div className="h-full bg-neon-purple" style={{ width: `${t.accuracy}%` }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {(stats?.difficulties ?? []).length > 0 && (
                    <div tabIndex={0} role="region" aria-label="Tabela, role para o lado" className="overflow-x-auto">
                      <table className="w-full min-w-[560px] border-collapse text-left">
                        <thead>
                          <tr className="border-b-4 border-slate-600 light:border-slate-300">
                            {['EXERCÍCIO', 'TIPO', 'TENT.', 'ERROS', 'ERRO %', 'SITUAÇÃO'].map((h) => (
                              <th key={h} className="pixel-font px-2 py-2 text-[8px] text-neon-cyan">{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {stats.difficulties.map((d) => (
                            <tr key={d.exercise_id} className="border-b-2 border-slate-700 light:border-slate-300">
                              <td className="px-2 py-2 text-[11px] text-white light:text-slate-900">
                                {d.title}
                                {d.classroom ? <span className="block text-[9px] text-slate-400 light:text-slate-600">{d.classroom}</span> : null}
                              </td>
                              <td className="px-2 py-2 text-[10px] text-slate-300 light:text-slate-700">{d.type}</td>
                              <td className="pixel-font px-2 py-2 text-[9px] text-white light:text-slate-900">{d.attempts}</td>
                              <td className="pixel-font px-2 py-2 text-[9px] text-rose-400 light:text-rose-600">{d.wrong}</td>
                              <td className="pixel-font px-2 py-2 text-[9px] text-white light:text-slate-900">{d.error_rate}%</td>
                              <td className="px-2 py-2"><LevelBadge level={d.level} /></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                <div className="border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 p-6 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]">
                  <h2 className="pixel-font mb-6 text-[11px] text-neon-cyan [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">
                    DESAFIOS POR DIA
                  </h2>
                  <ResponsiveContainer width="100%" height={240}>
                    <BarChart data={stats?.daily ?? []}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                      <XAxis dataKey="day" stroke="#64748b" fontSize={11} />
                      <YAxis stroke="#64748b" fontSize={11} allowDecimals={false} />
                      <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '4px solid #475569', fontSize: 12 }} labelStyle={{ color: '#22d3ee' }} />
                      <Bar dataKey="desafios" fill="#22d3ee" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 p-6 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]">
                  <h2 className="pixel-font mb-6 text-[11px] text-neon-pink [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">
                    XP GANHO POR DIA
                  </h2>
                  <ResponsiveContainer width="100%" height={240}>
                    <LineChart data={stats?.daily ?? []}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                      <XAxis dataKey="day" stroke="#64748b" fontSize={11} />
                      <YAxis stroke="#64748b" fontSize={11} allowDecimals={false} />
                      <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '4px solid #475569', fontSize: 12 }} labelStyle={{ color: '#ec4899' }} />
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
                      <Pie data={stats?.categories ?? []} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={({ name, value }) => `${name}: ${value}`} labelLine={false} style={{ fontSize: 11 }}>
                        {(stats?.categories ?? []).map((entry) => (<Cell key={entry.name} fill={CATEGORY_COLORS[entry.name] ?? '#64748b'} />))}
                      </Pie>
                      <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '4px solid #475569', fontSize: 12 }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 p-6 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]">
                  <h2 className="pixel-font mb-6 text-[11px] text-neon-cyan [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">
                    RESULTADOS POR STATUS
                  </h2>
                  <ResponsiveContainer width="100%" height={240}>
                    <BarChart data={stats?.statuses ?? []}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                      <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
                      <YAxis stroke="#64748b" fontSize={11} allowDecimals={false} />
                      <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '4px solid #475569', fontSize: 12 }} labelStyle={{ color: '#22d3ee' }} />
                      <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                        {(stats?.statuses ?? []).map((entry) => (<Cell key={entry.name} fill={STATUS_COLORS[entry.name] ?? '#64748b'} />))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 p-6 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)] lg:col-span-2">
                  <h2 className="pixel-font mb-6 text-[11px] text-neon-pink [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">
                    PROGRESSO NAS TRILHAS
                  </h2>
                  <ResponsiveContainer width="100%" height={240}>
                    <BarChart data={(stats?.tracks ?? []).map((t) => ({ ...t, concluidas: t.completed }))}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                      <XAxis dataKey="title" stroke="#64748b" fontSize={10} interval={0} angle={-12} textAnchor="end" height={60} />
                      <YAxis stroke="#64748b" fontSize={11} allowDecimals={false} domain={[0, 7]} />
                      <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '4px solid #475569', fontSize: 12 }} labelStyle={{ color: '#ec4899' }} />
                      <Bar dataKey="concluidas" name="lições" fill="#ec4899" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="total" name="total" fill="#475569" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'perfil' && (
            <div>
              <h1 className="pixel-font mb-8 text-base text-neon-cyan [text-shadow:3px_3px_0_rgba(0,0,0,0.8)]">
                ATUALIZAR PERFIL
              </h1>

              <form onSubmit={handleProfileSubmit} className="max-w-2xl space-y-6" noValidate>
                <Alert>{error}</Alert>
                {success && (
                  <div className="border-2 border-emerald-500 bg-emerald-500/10 px-4 py-3 text-xs font-bold uppercase tracking-wide text-emerald-300 light:text-emerald-600 shadow-[4px_4px_0_0_rgba(16,185,129,0.3)]">
                    {success}
                  </div>
                )}

                <div className="border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 p-6 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]">
                  <h3 className="pixel-font mb-4 text-[10px] text-neon-purple [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">
                    DADOS DA CONTA
                  </h3>
                  <div className="space-y-4">
                    <InputField
                      id="username" name="username" label="Nome de usuário" placeholder="seu_usuario"
                      value={form.username} onChange={handleChange}
                      error={fieldErrors.username}
                    />
                    <InputField
                      id="email" name="email" type="email" label="E-mail" placeholder="seu@email.com"
                      value={form.email} onChange={handleChange}
                      error={fieldErrors.email}
                    />
                    <InputField
                      id="full_name" name="full_name" label="Nome completo (opcional)" placeholder="Seu nome"
                      value={form.full_name} onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 p-6 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]">
                  <h3 className="pixel-font mb-4 text-[10px] text-neon-purple [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">
                    ALTERAR SENHA
                  </h3>
                  <div className="space-y-4">
                    <InputField
                      id="password" name="password" type="password" label="Nova senha" placeholder="Deixe vazio para manter"
                      value={form.password} onChange={handleChange}
                      error={fieldErrors.password}
                    />
                    {form.password && (
                      <p className={`pixel-font text-[8px] ${fieldErrors.password ? 'text-rose-400 light:text-rose-600' : 'text-neon-cyan'}`}>
                        {passwordHint(form.password)}
                      </p>
                    )}
                    <InputField
                      id="confirmPassword" name="confirmPassword" type="password" label="Confirmar nova senha" placeholder="Repita a senha"
                      value={form.confirmPassword} onChange={handleChange}
                      error={fieldErrors.confirmPassword}
                    />
                  </div>
                </div>

                <div className="border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 p-6 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]">
                  <h3 className="pixel-font mb-4 text-[10px] text-neon-purple [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">
                    AVATAR
                  </h3>
                  <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
                    {AVATAR_CHOICES.map((avatar) => {
                      const active = selectedAvatar === avatar.seed
                      return (
                        <button
                          key={avatar.seed}
                          type="button"
                          onClick={() => setSelectedAvatar(avatar.seed)}
                          className={`flex flex-col items-center gap-1 border-4 p-2 transition active:translate-y-[2px] ${
                            active
                              ? 'border-neon-cyan bg-slate-800 light:bg-slate-200 shadow-[4px_4px_0_0_#22d3ee]'
                              : 'border-slate-600 light:border-slate-300 bg-panel-dark light:bg-slate-100 shadow-[4px_4px_0_0_rgba(0,0,0,0.7)] hover:border-slate-400 light:hover:border-slate-500'
                          }`}
                        >
                          <img src={avatar.img} alt={avatar.name} className="h-16 w-16 object-cover [image-rendering:pixelated] sm:h-20 sm:w-20" />
                          <span className="pixel-font text-[7px] text-white light:text-slate-900">{avatar.name}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 p-6 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]">
                  <h3 className="pixel-font mb-4 text-[10px] text-neon-purple [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">
                    LINGUAGEM DE PROGRAMACAO
                  </h3>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {LANGUAGES.map((language) => {
                      const active = selectedLanguage === language
                      return (
                        <button
                          key={language}
                          type="button"
                          onClick={() => setSelectedLanguage(language)}
                          className={`pixel-font flex min-h-[60px] items-center justify-center border-4 px-3 py-3 text-xs text-white light:text-slate-900 transition active:translate-y-[2px] sm:text-sm ${
                            active
                              ? 'border-neon-pink bg-slate-800 light:bg-slate-200 shadow-[4px_4px_0_0_#ec4899]'
                              : 'border-slate-600 light:border-slate-300 bg-panel-dark light:bg-slate-100 shadow-[4px_4px_0_0_rgba(0,0,0,0.7)] hover:border-slate-400 light:hover:border-slate-500'
                          }`}
                        >
                          {language}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="pt-2">
                  <Button loading={loading}>Salvar alterações</Button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>

      {reportOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="report-print max-h-[90vh] w-full max-w-2xl overflow-y-auto border-4 border-neon-yellow/70 bg-slate-900 light:bg-slate-100 p-6 shadow-[8px_8px_0_0_rgba(0,0,0,0.8)]">
            <div className="mb-5 border-b-4 border-neon-yellow/60 pb-4">
              <h2 className="pixel-font text-[14px] text-neon-yellow [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">
                RELATÓRIO DE ATIVIDADE
              </h2>
              <p className="mt-2 text-[10px] text-slate-400 light:text-slate-600">
                BrainQuest | Jogador: <span className="font-bold text-white light:text-slate-900">{user?.username ?? '—'}</span>
                {user?.title ? ` | Título: ${user.title}` : ''}
              </p>
              <p className="mt-1 text-[10px] text-slate-400 light:text-slate-600">
                Gerado em: {new Date().toLocaleString('pt-BR')} (atualiza sozinho)
              </p>
            </div>

            <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: 'NIVEL', value: user?.level ?? 1 },
                { label: 'XP TOTAL', value: user?.xp ?? 0 },
                { label: 'SEQUENCIA', value: `${user?.streak_days ?? 0} dias` },
                { label: 'XP HOJE', value: stats?.today_xp ?? 0 },
              ].map((r) => (
                <div key={r.label} className="border-4 border-slate-600 light:border-slate-300 bg-slate-800 light:bg-slate-200 p-3 text-center">
                  <div className="text-base font-extrabold text-white light:text-slate-900">{r.value}</div>
                  <div className="mt-1 text-[8px] font-bold uppercase tracking-widest text-neon-cyan">{r.label}</div>
                </div>
              ))}
            </div>

            <div className="mb-5 space-y-4">
              <div>
                <h3 className="pixel-font mb-2 text-[9px] text-orange-400">DIAGNÓSTICO</h3>
                <div className="space-y-1">
                  {[
                    { label: 'Taxa de acerto', value: `${stats?.accuracy_pct ?? 0}%` },
                    { label: 'Resolvidos de primeira', value: `${stats?.first_try_pct ?? 0}%` },
                    { label: 'Média de tentativas até acertar', value: stats?.avg_attempts_to_solve ?? 0 },
                  ].map((row) => (
                    <div key={row.label} className="flex items-center justify-between border-2 border-slate-600 light:border-slate-300 px-3 py-2">
                      <span className="text-[11px] text-slate-300 light:text-slate-700">{row.label}</span>
                      <span className="pixel-font text-[9px] text-white light:text-slate-900">{row.value}</span>
                    </div>
                  ))}
                </div>
                <h3 className="pixel-font mb-2 mt-3 text-[9px] text-rose-400">PONTOS DE DIFICULDADE</h3>
                <div className="space-y-1">
                  {(stats?.difficulties ?? []).filter((d) => d.level !== 'TRANQUILO').slice(0, 8).map((d) => (
                    <div key={d.exercise_id} className="flex items-center justify-between gap-2 border-2 border-slate-600 light:border-slate-300 px-3 py-2">
                      <span className="text-[11px] text-slate-300 light:text-slate-700">{d.title} ({d.wrong} erro(s))</span>
                      <span className="pixel-font text-[8px] text-white light:text-slate-900">{d.level}</span>
                    </div>
                  ))}
                  {(stats?.difficulties ?? []).filter((d) => d.level !== 'TRANQUILO').length === 0 && (
                    <p className="text-[11px] text-slate-400 light:text-slate-600">Nenhuma dificuldade registrada.</p>
                  )}
                </div>
                {(stats?.insights ?? []).length > 0 && (
                  <ul className="mt-3 list-disc space-y-1 pl-5 text-[11px] text-slate-300 light:text-slate-700">
                    {stats.insights.map((i, idx) => <li key={idx}>{i.text}</li>)}
                  </ul>
                )}
              </div>

              <div>
                <h3 className="pixel-font mb-2 text-[9px] text-neon-yellow">ÚLTIMOS 7 DIAS</h3>
                <div className="space-y-1">
                  {(stats?.daily ?? []).map((d) => (
                    <div key={d.date || d.day} className="flex items-center justify-between border-2 border-slate-600 light:border-slate-300 px-3 py-2">
                      <span className="text-[11px] text-slate-300 light:text-slate-700">{d.day}{d.date ? ` ${d.date.slice(8, 10)}/${d.date.slice(5, 7)}` : ''}</span>
                      <span className="pixel-font text-[9px] text-white light:text-slate-900">{d.desafios} atividades | {d.xp} XP</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="pixel-font mb-2 text-[9px] text-neon-cyan">SUBMISSÕES</h3>
                <div className="space-y-1">
                  {[
                    { label: 'Total de atividades (exercícios e lições)', value: stats?.total_submissions ?? 0 },
                    { label: 'Corretas', value: stats?.total_correct ?? 0 },
                    { label: 'Parciais', value: stats?.total_partial ?? 0 },
                    { label: 'Incorretas', value: stats?.total_incorrect ?? 0 },
                  ].map((row) => (
                    <div key={row.label} className="flex items-center justify-between border-2 border-slate-600 light:border-slate-300 px-3 py-2">
                      <span className="text-[11px] text-slate-300 light:text-slate-700">{row.label}</span>
                      <span className="pixel-font text-[9px] text-white light:text-slate-900">{row.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="pixel-font mb-2 text-[9px] text-neon-purple">DESEMPENHO POR CATEGORIA</h3>
                <div className="space-y-1">
                  {(stats?.categories ?? []).map((c) => (
                    <div key={c.name} className="flex items-center justify-between border-2 border-slate-600 light:border-slate-300 px-3 py-2">
                      <span className="text-[11px] text-slate-300 light:text-slate-700">{c.name}</span>
                      <span className="pixel-font text-[9px] text-white light:text-slate-900">{c.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="pixel-font mb-2 text-[9px] text-neon-pink">PROGRESSO NAS TRILHAS</h3>
                <div className="space-y-1">
                  {(stats?.tracks ?? []).map((t) => (
                    <div key={t.slug} className="flex items-center justify-between border-2 border-slate-600 light:border-slate-300 px-3 py-2">
                      <span className="text-[11px] text-slate-300 light:text-slate-700">{t.title}</span>
                      <span className="pixel-font text-[9px] text-white light:text-slate-900">{t.completed}/{t.total}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="no-print flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => window.print()}
                className="pixel-font flex-1 border-4 border-neon-yellow/60 bg-neon-yellow/10 px-4 py-3 text-[9px] text-neon-yellow transition hover:bg-neon-yellow/20 active:translate-y-[1px]"
              >
                IMPRIMIR / SALVAR PDF
              </button>
              <button
                type="button"
                onClick={() => setReportOpen(false)}
                className="pixel-font flex-1 border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 px-4 py-3 text-[9px] text-slate-300 light:text-slate-700 transition hover:bg-slate-800 light:hover:bg-slate-300 active:translate-y-[1px]"
              >
                FECHAR
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
