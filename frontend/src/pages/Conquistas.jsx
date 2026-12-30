import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Header from '../components/Header.jsx'
import BackButton from '../components/BackButton.jsx'
import InputField from '../components/InputField.jsx'
import Button from '../components/Button.jsx'
import Alert from '../components/Alert.jsx'
import api, { getErrorMessage } from '../api/client.js'
import { useAuth } from '../context/AuthContext.jsx'

const MANAGER_ROLES = ['TEACHER', 'ADMIN', 'CONTENT_MANAGER']

const CATEGORY_OPTIONS = [
  { value: 'exercises', label: 'Exercícios' },
  { value: 'xp', label: 'Experiência' },
  { value: 'streak', label: 'Sequência' },
  { value: 'social', label: 'Social' },
  { value: 'special', label: 'Especial' },
]

const REQ_TYPE_OPTIONS = [
  { value: 'exercises_solved', label: 'Exercícios resolvidos' },
  { value: 'total_xp', label: 'XP total' },
  { value: 'max_streak', label: 'Sequência máxima (dias)' },
  { value: 'total_submissions', label: 'Total de submissões' },
  { value: 'classrooms_joined', label: 'Salas que entrou' },
  { value: 'classrooms_created', label: 'Salas criadas' },
  { value: 'quiz_solved', label: 'Quizzes resolvidos' },
  { value: 'code_solved', label: 'Exercícios de código resolvidos' },
  { value: 'first_try_correct', label: 'Acertos de primeira' },
  { value: 'tracks_completed', label: 'Trilhas concluidas' },
]

const ICON_OPTIONS = [
  'trophy_bronze', 'trophy_silver', 'trophy_gold', 'crown',
  'spark', 'flame', 'inferno', 'streak_bronze', 'streak_silver',
  'streak_gold', 'handshake', 'effort',
]

const CATEGORY_STYLES = {
  exercises: { label: 'EXERCÍCIOS', color: 'neon-cyan', border: 'border-neon-cyan/60', bg: 'bg-neon-cyan/10', text: 'text-neon-cyan' },
  xp: { label: 'EXPERIENCIA', color: 'neon-yellow', border: 'border-neon-yellow/60', bg: 'bg-neon-yellow/10', text: 'text-neon-yellow' },
  streak: { label: 'SEQUENCIA', color: 'neon-pink', border: 'border-neon-pink/60', bg: 'bg-neon-pink/10', text: 'text-neon-pink' },
  social: { label: 'SOCIAL', color: 'neon-green', border: 'border-neon-green/60', bg: 'bg-neon-green/10', text: 'text-neon-green' },
  special: { label: 'ESPECIAL', color: 'neon-purple', border: 'border-neon-purple/60', bg: 'bg-neon-purple/10', text: 'text-neon-purple' },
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

function PixelIcon({ name, size = 32 }) {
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

function AchievementCard({ ach, unlocked, equipped, managerActions, onEquip, onUnequip }) {
  const cat = CATEGORY_STYLES[ach.category] || CATEGORY_STYLES.special

  if (!unlocked) {
    return (
      <div className="relative border-4 border-slate-700 light:border-slate-400 bg-slate-800/60 light:bg-slate-200/60 p-4 shadow-[0_4px_0_0_rgba(0,0,0,0.6)] opacity-60">
        <div className="mb-3 flex items-center gap-3">
          <div className="grayscale">
            <PixelIcon name={ach.icon} />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="pixel-font truncate text-[10px] text-slate-400 light:text-slate-400">{ach.title}</h3>
            <span className="pixel-font inline-block mt-1 border-2 border-slate-700 light:border-slate-400 px-1.5 py-0.5 text-[6px] text-slate-400 light:text-slate-400">
              BLOQUEADA
            </span>
          </div>
        </div>
        <p className="text-xs leading-relaxed text-slate-400 light:text-slate-600">{ach.description}</p>
        <div className="mt-3 border-t-2 border-slate-700 light:border-slate-400 pt-2">
          <p className="pixel-font text-[7px] text-slate-400 light:text-slate-600">
            TITULO: <span className="text-slate-400 light:text-slate-400">{ach.title_name}</span>
          </p>
          {managerActions && (
            <div className="mt-2 flex gap-2">
              <button
                type="button"
                onClick={managerActions.onEdit}
                className="pixel-font flex-1 border-2 border-neon-cyan/40 px-2 py-1 text-[8px] text-neon-cyan transition hover:border-neon-cyan hover:bg-neon-cyan/10"
              >
                Editar
              </button>
              <button
                type="button"
                onClick={managerActions.onDelete}
                className="pixel-font flex-1 border-2 border-rose-500/40 px-2 py-1 text-[8px] text-rose-400 light:text-rose-600 transition hover:border-rose-500 hover:bg-rose-500/10"
              >
                Excluir
              </button>
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className={`relative border-4 ${cat.border} ${cat.bg} p-4 shadow-[0_4px_0_0_rgba(0,0,0,0.6)] transition hover:-translate-y-[2px]`}>
      {equipped && (
        <div className="absolute -right-2 -top-2 z-10 border-2 border-neon-green bg-slate-900 light:bg-slate-100 px-2 py-1 shadow-[2px_2px_0_0_rgba(0,0,0,0.6)]">
          <span className="pixel-font text-[6px] text-neon-green">EQUIPADO</span>
        </div>
      )}
      <div className="mb-3 flex items-center gap-3">
        <PixelIcon name={ach.icon} />
        <div className="min-w-0 flex-1">
          <h3 className={`pixel-font truncate text-[10px] ${cat.text}`}>{ach.title}</h3>
          <span className={`pixel-font inline-block mt-1 border-2 ${cat.border} px-1.5 py-0.5 text-[6px] ${cat.text}`}>
            DESBLOQUEADA
          </span>
        </div>
      </div>
      <p className="text-xs leading-relaxed text-slate-300 light:text-slate-700">{ach.description}</p>
      <div className="mt-3 border-t-2 border-slate-700 light:border-slate-300 pt-2">
        <p className={`pixel-font text-[7px] ${cat.text}`}>
          TITULO: <span className="text-white light:text-slate-900">{ach.title_name}</span>
        </p>
        {managerActions && (
          <div className="mt-2 flex gap-2">
            <button
              type="button"
              onClick={managerActions.onEdit}
              className="pixel-font flex-1 border-2 border-neon-cyan/50 px-2 py-1 text-[8px] text-neon-cyan transition hover:border-neon-cyan hover:bg-neon-cyan/10"
            >
              Editar
            </button>
            <button
              type="button"
              onClick={managerActions.onDelete}
              className="pixel-font flex-1 border-2 border-rose-500/50 px-2 py-1 text-[8px] text-rose-400 light:text-rose-600 transition hover:border-rose-500 hover:bg-rose-500/10"
            >
              Excluir
            </button>
          </div>
        )}
        {equipped ? (
          <button
            type="button"
            onClick={onUnequip}
            className="pixel-font mt-2 w-full border-2 border-rose-500/60 bg-rose-500/20 px-2 py-1.5 text-[8px] text-rose-400 light:text-rose-600 transition hover:bg-rose-500/30 active:translate-y-[1px]"
          >
            REMOVER TITULO
          </button>
        ) : (
          <button
            type="button"
            onClick={onEquip}
            className={`pixel-font mt-2 w-full border-2 ${cat.border} ${cat.bg} px-2 py-1.5 text-[8px] ${cat.text} transition hover:brightness-125 active:translate-y-[1px]`}
          >
            EQUIPAR TITULO
          </button>
        )}
      </div>
    </div>
  )
}

export default function Conquistas() {
  const { user } = useAuth()
  const canManage = MANAGER_ROLES.includes(user?.role)

  const [allAchievements, setAllAchievements] = useState([])
  const [myAchievements, setMyAchievements] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionMsg, setActionMsg] = useState('')

  const [showForm, setShowForm] = useState(false)
  const [formMode, setFormMode] = useState('create')
  const [form, setForm] = useState({
    code: '', title: '', description: '', icon: 'trophy_bronze',
    category: 'special', requirement_type: 'exercises_solved',
    requirement_value: 1, title_name: '',
  })
  const [formError, setFormError] = useState('')
  const [formLoading, setFormLoading] = useState(false)

  const resetForm = () => {
    setForm({
      achId: null, code: '', title: '', description: '', icon: 'trophy_bronze',
      category: 'special', requirement_type: 'exercises_solved',
      requirement_value: 1, title_name: '',
    })
    setFormError('')
  }

  const openCreate = () => {
    resetForm()
    setFormMode('create')
    setShowForm(true)
  }

  const openEdit = (ach) => {
    setForm({
      achId: ach.id, code: ach.code || '', title: ach.title || '', description: ach.description || '',
      icon: ach.icon || 'trophy_bronze', category: ach.category || 'special',
      requirement_type: ach.requirement_type || 'exercises_solved',
      requirement_value: ach.requirement_value ?? 1, title_name: ach.title_name || '',
    })
    setFormMode('edit')
    setShowForm(true)
  }

  const handleFormSubmit = async (e) => {
    e.preventDefault()
    setFormError('')
    setActionMsg('')
    if (form.title.trim().length < 3) {
      setFormError('O título deve ter no mínimo 3 caracteres.')
      return
    }
    setFormLoading(true)
    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        icon: form.icon,
        category: form.category,
        requirement_type: form.requirement_type,
        requirement_value: Number(form.requirement_value) || 1,
        title_name: form.title_name.trim() || form.title.trim(),
      }
      if (formMode === 'create') {
        if (form.code.trim()) payload.code = form.code.trim()
        await api.post('/achievements', payload)
        setActionMsg('Conquista criada com sucesso!')
      } else {
        await api.patch(`/achievements/${form.achId}`, payload)
        setActionMsg('Conquista atualizada com sucesso!')
      }
      setShowForm(false)
      resetForm()
      await fetchData()
    } catch (err) {
      setFormError(getErrorMessage(err))
    } finally {
      setFormLoading(false)
    }
  }

  const handleDeleteAchievement = async (ach) => {
    if (!confirm(`Excluir a conquista "${ach.title}"? Ela será removida de todos os usuários.`)) return
    setActionMsg('')
    try {
      await api.delete(`/achievements/${ach.id}`)
      setActionMsg('Conquista excluída.')
      await fetchData()
    } catch (err) {
      setError(getErrorMessage(err))
    }
  }

  const fetchData = useCallback(async () => {
    try {
      const [allRes, myRes] = await Promise.all([
        api.get('/achievements'),
        api.get('/achievements/me'),
      ])
      setAllAchievements(allRes.data)
      setMyAchievements(myRes.data)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const handleEquip = async (achievementId) => {
    setActionMsg('')
    try {
      await api.patch(`/achievements/${achievementId}/equip`)
      setMyAchievements((prev) =>
        prev.map((ua) => ({
          ...ua,
          is_equipped: ua.achievement_id === achievementId,
        }))
      )
      setActionMsg('Título equipado com sucesso!')
    } catch (err) {
      setError(getErrorMessage(err))
    }
  }

  const handleUnequip = async () => {
    setActionMsg('')
    try {
      await api.delete('/achievements/unequip')
      setMyAchievements((prev) =>
        prev.map((ua) => ({ ...ua, is_equipped: false }))
      )
      setActionMsg('Título removido.')
    } catch (err) {
      setError(getErrorMessage(err))
    }
  }

  const myMap = new Map(myAchievements.map((ua) => [ua.achievement_id, ua]))
  const unlockedCount = myAchievements.length
  const totalCount = allAchievements.length
  const equippedTitle = myAchievements.find((ua) => ua.is_equipped)?.title_name || null

  const grouped = {}
  for (const ach of allAchievements) {
    if (!grouped[ach.category]) grouped[ach.category] = []
    grouped[ach.category].push(ach)
  }
  const categoryOrder = ['exercises', 'xp', 'streak', 'social', 'special']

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
      <div className="relative z-10 mx-auto max-w-6xl px-4 py-8">
        <div className="mb-4">
          <BackButton />
        </div>
        <div className="mb-8 border-4 border-neon-cyan/60 bg-panel light:bg-slate-200 p-6 shadow-[0_4px_0_0_rgba(0,0,0,0.6)]">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="pixel-font text-[16px] text-neon-cyan [text-shadow:2px_2px_0_rgba(0,0,0,0.8)] sm:text-[20px]">
                CONQUISTAS
              </h1>
              <p className="mt-2 text-sm text-slate-300 light:text-slate-700">
                Desbloqueie títulos ao jogar e equipá-los no seu perfil.
              </p>
            </div>
            <div className="flex flex-col items-end gap-2">
              {canManage && (
                <button
                  type="button"
                  onClick={() => { showForm ? setShowForm(false) : openCreate() }}
                  className="pixel-font border-4 border-neon-green/70 bg-neon-green px-4 py-2 text-[9px] text-slate-950 shadow-[0_4px_0_0_rgba(0,0,0,0.6)] transition hover:brightness-110 active:translate-y-[2px] active:shadow-[0_2px_0_0_rgba(0,0,0,0.6)]"
                >
                  {showForm ? 'Cancelar' : '+ Criar Conquista'}
                </button>
              )}
              <div className="border-4 border-neon-yellow/60 bg-neon-yellow/10 px-4 py-2 shadow-[0_4px_0_0_rgba(0,0,0,0.6)]">
                <span className="pixel-font text-[10px] text-neon-yellow">
                  {unlockedCount} / {totalCount}
                </span>
              </div>
              {equippedTitle && (
                <div className="border-2 border-neon-green/60 bg-neon-green/10 px-3 py-1">
                  <span className="pixel-font text-[7px] text-neon-green">
                    TITULO: {equippedTitle}
                  </span>
                </div>
              )}
            </div>
          </div>
          <div className="mt-4 h-3 w-full overflow-hidden border-2 border-slate-600 light:border-slate-400 bg-slate-800 light:bg-slate-300">
            <div
              className="h-full bg-gradient-to-r from-neon-cyan to-neon-green transition-all duration-500"
              style={{ width: `${totalCount > 0 ? (unlockedCount / totalCount) * 100 : 0}%` }}
            />
          </div>
        </div>

        {showForm && (
          <form onSubmit={handleFormSubmit} className="mb-8 border-4 border-neon-green/60 light:border-slate-300 bg-panel light:bg-slate-200 p-6 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]">
            <h2 className="pixel-font mb-4 text-[11px] text-neon-green [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">
              {formMode === 'create' ? 'NOVA CONQUISTA' : 'EDITAR CONQUISTA'}
            </h2>
            <Alert>{formError}</Alert>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <InputField
                id="ach-title" name="title" label="Título" placeholder="Ex: Maratonista"
                value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
              <InputField
                id="ach-title-name" name="titleName" label="Título equipavel" placeholder="Ex: Mestre (aparece no perfil)"
                value={form.title_name} onChange={(e) => setForm({ ...form, title_name: e.target.value })}
              />
              <div className="sm:col-span-2">
                <InputField
                  id="ach-desc" name="description" label="Descrição" placeholder="Ex: Resolva 15 exercícios diferentes."
                  value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>
              {formMode === 'create' && (
                <InputField
                  id="ach-code" name="code" label="Código (opcional)" placeholder="Ex: fifteen_solves"
                  value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })}
                />
              )}
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-300 light:text-slate-600">Icone</label>
                <select
                  value={form.icon}
                  onChange={(e) => setForm({ ...form, icon: e.target.value })}
                  className="w-full border-4 border-slate-600 light:border-slate-300 bg-panel-dark light:bg-slate-100 px-3 py-2 text-sm text-slate-100 light:text-slate-900 outline-none transition focus:border-neon-green"
                >
                  {ICON_OPTIONS.map((ic) => (
                    <option key={ic} value={ic}>{ic}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-300 light:text-slate-600">Categoria</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full border-4 border-slate-600 light:border-slate-300 bg-panel-dark light:bg-slate-100 px-3 py-2 text-sm text-slate-100 light:text-slate-900 outline-none transition focus:border-neon-green"
                >
                  {CATEGORY_OPTIONS.map((c) => (
                    <option key={c.value} value={c.value}>{c.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-300 light:text-slate-600">Requisito</label>
                <select
                  value={form.requirement_type}
                  onChange={(e) => setForm({ ...form, requirement_type: e.target.value })}
                  className="w-full border-4 border-slate-600 light:border-slate-300 bg-panel-dark light:bg-slate-100 px-3 py-2 text-sm text-slate-100 light:text-slate-900 outline-none transition focus:border-neon-green"
                >
                  {REQ_TYPE_OPTIONS.map((r) => (
                    <option key={r.value} value={r.value}>{r.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-300 light:text-slate-600">Quantidade</label>
                <input
                  type="number"
                  min="1"
                  value={form.requirement_value}
                  onChange={(e) => setForm({ ...form, requirement_value: e.target.value })}
                  className="w-full border-4 border-slate-600 light:border-slate-300 bg-panel-dark light:bg-slate-100 px-3 py-2 text-sm text-slate-100 light:text-slate-900 outline-none transition focus:border-neon-green"
                />
              </div>
            </div>
            <div className="mt-5 flex gap-3">
              <Button loading={formLoading}>{formMode === 'create' ? 'Criar conquista' : 'Salvar alterações'}</Button>
              <button
                type="button"
                onClick={() => { setShowForm(false); resetForm() }}
                className="pixel-font border-4 border-slate-600 light:border-slate-300 bg-panel-dark light:bg-slate-100 px-4 py-2 text-[10px] text-slate-400 light:text-slate-600 transition hover:border-slate-400"
              >
                Cancelar
              </button>
            </div>
          </form>
        )}

        {error && (
          <div className="mb-6 border-4 border-rose-500/60 bg-rose-500/10 p-4 shadow-[0_4px_0_0_rgba(0,0,0,0.6)]">
            <p className="pixel-font text-[10px] text-rose-400 light:text-rose-600">{error}</p>
          </div>
        )}

        {actionMsg && (
          <div className="mb-6 border-4 border-neon-green/60 bg-neon-green/10 p-4 shadow-[0_4px_0_0_rgba(0,0,0,0.6)]">
            <p className="pixel-font text-[10px] text-neon-green">{actionMsg}</p>
          </div>
        )}

        {categoryOrder.map((catKey) => {
          const items = grouped[catKey]
          if (!items || items.length === 0) return null
          const cat = CATEGORY_STYLES[catKey]
          return (
            <div key={catKey} className="mb-8">
              <h2 className={`pixel-font mb-4 text-[12px] ${cat.text} [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]`}>
                {cat.label}
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((ach) => {
                  const mine = myMap.get(ach.id)
                  const unlocked = !!mine
                  const equipped = mine?.is_equipped || false
                  return (
                    <AchievementCard
                      key={ach.id}
                      ach={ach}
                      unlocked={unlocked}
                      equipped={equipped}
                      managerActions={canManage ? {
                        onEdit: () => openEdit(ach),
                        onDelete: () => handleDeleteAchievement(ach),
                      } : null}
                      onEquip={() => handleEquip(ach.id)}
                      onUnequip={handleUnequip}
                    />
                  )
                })}
              </div>
            </div>
          )
        })}

        <div className="mt-8 text-center">
          <Link
            to="/perfil"
            className="pixel-font inline-block border-4 border-neon-cyan/60 bg-panel light:bg-slate-200 px-6 py-3 text-[10px] text-neon-cyan shadow-[0_4px_0_0_rgba(0,0,0,0.6)] transition hover:-translate-y-[1px] hover:border-neon-cyan hover:text-white light:hover:text-slate-900 active:translate-y-[2px]"
          >
            VOLTAR AO PERFIL
          </Link>
        </div>
      </div>
    </div>
  )
}
