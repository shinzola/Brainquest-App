import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Header from '../components/Header.jsx'
import BackButton from '../components/BackButton.jsx'
import Button from '../components/Button.jsx'
import InputField from '../components/InputField.jsx'
import Alert from '../components/Alert.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { getErrorMessage } from '../api/client.js'
import api from '../api/client.js'

export default function Salas() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const isTeacher = user?.role === 'TEACHER'

  const [salas, setSalas] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showCreate, setShowCreate] = useState(false)
  const [joinCode, setJoinCode] = useState('')
  const [joinError, setJoinError] = useState('')
  const [joinLoading, setJoinLoading] = useState(false)

  const [createForm, setCreateForm] = useState({ name: '', description: '' })
  const [createError, setCreateError] = useState('')
  const [createLoading, setCreateLoading] = useState(false)
  const [editForm, setEditForm] = useState(null)
  const [editError, setEditError] = useState('')
  const [editLoading, setEditLoading] = useState(false)

  const fetchSalas = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const { data } = await api.get('/classrooms')
      setSalas(data)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchSalas()
  }, [fetchSalas])

  const handleCreate = async (e) => {
    e.preventDefault()
    setCreateError('')
    if (createForm.name.trim().length < 3) {
      setCreateError('O nome deve ter no mínimo 3 caracteres.')
      return
    }
    setCreateLoading(true)
    try {
      await api.post('/classrooms', {
        name: createForm.name.trim(),
        description: createForm.description.trim() || null,
      })
      setShowCreate(false)
      setCreateForm({ name: '', description: '' })
      await fetchSalas()
    } catch (err) {
      setCreateError(getErrorMessage(err))
    } finally {
      setCreateLoading(false)
    }
  }

  const handleJoin = async (e) => {
    e.preventDefault()
    setJoinError('')
    if (joinCode.trim().length < 4) {
      setJoinError('Digite o código da sala.')
      return
    }
    setJoinLoading(true)
    try {
      await api.post('/classrooms/join', { invite_code: joinCode.trim() })
      setJoinCode('')
      await fetchSalas()
    } catch (err) {
      setJoinError(getErrorMessage(err))
    } finally {
      setJoinLoading(false)
    }
  }

  const handleDelete = async (salaId) => {
    if (!confirm('Tem certeza que deseja excluir esta sala? Todos os exercícios serão removidos.')) return
    try {
      await api.delete(`/classrooms/${salaId}`)
      await fetchSalas()
    } catch (err) {
      setError(getErrorMessage(err))
    }
  }

  const handleEditSave = async (e) => {
    e.preventDefault()
    setEditError('')
    if (!editForm || editForm.name.trim().length < 3) {
      setEditError('O nome deve ter no mínimo 3 caracteres.')
      return
    }
    setEditLoading(true)
    try {
      await api.patch(`/classrooms/${editForm.id}`, {
        name: editForm.name.trim(),
        description: editForm.description.trim() || null,
      })
      setEditForm(null)
      await fetchSalas()
    } catch (err) {
      setEditError(getErrorMessage(err))
    } finally {
      setEditLoading(false)
    }
  }

  return (
    <div className="bg-pixel-decor min-h-screen">
      <Header />

      <div className="relative z-10 mx-auto max-w-5xl px-4 py-8">
        <div className="mb-4">
          <BackButton />
        </div>
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <h1 className="pixel-font text-base text-neon-cyan [text-shadow:3px_3px_0_rgba(0,0,0,0.8)]">
            {isTeacher ? 'MINHAS SALAS' : 'SALAS'}
          </h1>
          {isTeacher && (
            <button
              type="button"
              onClick={() => setShowCreate((v) => !v)}
              className="pixel-font border-4 border-neon-green/70 bg-neon-green px-4 py-2 text-[10px] text-slate-950 shadow-[0_4px_0_0_rgba(0,0,0,0.6)] transition hover:brightness-110 active:translate-y-[2px] active:shadow-[0_2px_0_0_rgba(0,0,0,0.6)]"
            >
              {showCreate ? 'Cancelar' : '+ Criar Sala'}
            </button>
          )}
        </div>

        <Alert>{error}</Alert>

        {isTeacher && showCreate && (
          <form onSubmit={handleCreate} className="mb-8 border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 p-6 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]">
            <h2 className="pixel-font mb-4 text-[11px] text-neon-purple [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">
              NOVA SALA
            </h2>
            <Alert>{createError}</Alert>
            <div className="space-y-4">
              <InputField
                id="sala-name" name="name" label="Nome da sala" placeholder="Turma A - Lógica"
                value={createForm.name} onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })}
              />
              <InputField
                id="sala-desc" name="description" label="Descrição (opcional)" placeholder="Sala sobre fundamentos de lógica"
                value={createForm.description} onChange={(e) => setCreateForm({ ...createForm, description: e.target.value })}
              />
              <div className="pt-2 max-w-xs">
                <Button loading={createLoading}>Criar sala</Button>
              </div>
            </div>
          </form>
        )}

        {isTeacher && editForm && (
          <form onSubmit={handleEditSave} className="mb-8 border-4 border-neon-yellow/60 light:border-slate-300 bg-panel light:bg-slate-200 p-6 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]">
            <h2 className="pixel-font mb-4 text-[11px] text-neon-yellow [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">
              EDITAR SALA
            </h2>
            <Alert>{editError}</Alert>
            <div className="space-y-4">
              <InputField
                id="sala-edit-name" name="name" label="Nome da sala" placeholder="Turma A - Lógica"
                value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
              />
              <InputField
                id="sala-edit-desc" name="description" label="Descrição (opcional)" placeholder="Sala sobre fundamentos de lógica"
                value={editForm.description} onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
              />
              <div className="flex gap-3 pt-2">
                <div className="max-w-xs">
                  <Button loading={editLoading}>Salvar alterações</Button>
                </div>
                <button
                  type="button"
                  onClick={() => setEditForm(null)}
                  className="pixel-font border-4 border-slate-600 light:border-slate-300 bg-panel-dark light:bg-slate-100 px-4 py-2 text-[10px] text-slate-400 light:text-slate-600 transition hover:border-slate-400"
                >
                  Cancelar
                </button>
              </div>
            </div>
          </form>
        )}

        {!isTeacher && (
          <form onSubmit={handleJoin} className="mb-8 border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 p-6 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]">
            <h2 className="pixel-font mb-4 text-[11px] text-neon-purple [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">
              ENTRAR EM UMA SALA
            </h2>
            <Alert>{joinError}</Alert>
            <div className="flex flex-wrap items-end gap-3">
              <div className="flex-1 min-w-[200px]">
                <InputField
                  id="join-code" name="joinCode" label="Código da sala" placeholder="ABCD12"
                  value={joinCode} onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                  error={joinError && !joinLoading ? joinError : undefined}
                />
              </div>
              <div className="pb-1">
                <button
                  type="submit"
                  disabled={joinLoading}
                  className="pixel-font border-4 border-neon-cyan/70 bg-neon-cyan px-6 py-2.5 text-[10px] text-panel-dark shadow-[0_4px_0_0_rgba(0,0,0,0.6)] transition hover:brightness-110 active:translate-y-[2px] active:shadow-[0_2px_0_0_rgba(0,0,0,0.6)] disabled:opacity-60"
                >
                  {joinLoading ? 'Entrando...' : 'Entrar'}
                </button>
              </div>
            </div>
          </form>
        )}

        {loading ? (
          <div className="pixel-font text-center text-[10px] text-slate-400 light:text-slate-600">Carregando salas...</div>
        ) : salas.length === 0 ? (
          <div className="border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 p-8 text-center shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]">
            <p className="pixel-font text-[10px] text-slate-400 light:text-slate-600">
              {isTeacher ? 'Você ainda não criou nenhuma sala.' : 'Você ainda não entrou em nenhuma sala.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {salas.map((sala) => (
              <div
                key={sala.id}
                className="group border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 p-5 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)] transition hover:border-neon-cyan/50"
              >
                <div className="mb-3 flex items-start justify-between gap-2">
                  <h3 className="pixel-font text-[11px] text-neon-cyan [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">
                    {sala.name}
                  </h3>
                  {isTeacher && (
                    <div className="flex shrink-0 gap-2">
                      <button
                        type="button"
                        onClick={() => setEditForm({ id: sala.id, name: sala.name, description: sala.description || '' })}
                        className="pixel-font border-2 border-neon-cyan/50 px-2 py-1 text-[8px] text-neon-cyan transition hover:border-neon-cyan hover:bg-neon-cyan/10"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(sala.id)}
                        className="pixel-font border-2 border-rose-500/50 px-2 py-1 text-[8px] text-rose-400 light:text-rose-600 transition hover:border-rose-500 hover:bg-rose-500/10"
                      >
                        Excluir
                      </button>
                    </div>
                  )}
                </div>
                {sala.description && (
                  <p className="mb-3 text-xs text-slate-400 light:text-slate-600">{sala.description}</p>
                )}
                <div className="mb-4 flex flex-wrap gap-3">
                  <span className="pixel-font border-2 border-slate-600 light:border-slate-300 bg-panel-dark light:bg-slate-100 px-2 py-1 text-[8px] text-slate-300 light:text-slate-700">
                    {sala.member_count} {sala.member_count === 1 ? 'membro' : 'membros'}
                  </span>
                  {isTeacher && (
                    <span className="pixel-font border-2 border-neon-yellow/50 bg-panel-dark light:bg-slate-100 px-2 py-1 text-[8px] text-neon-yellow">
                      Código: {sala.invite_code}
                    </span>
                  )}
                  {!isTeacher && (
                    <span className="pixel-font border-2 border-slate-600 light:border-slate-300 bg-panel-dark light:bg-slate-100 px-2 py-1 text-[8px] text-slate-300 light:text-slate-700">
                      Prof: {sala.teacher_name}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => navigate(`/salas/${sala.id}`)}
                  className="pixel-font w-full border-4 border-neon-purple/70 bg-purple-600 py-2.5 text-[10px] text-white shadow-[0_4px_0_0_rgba(0,0,0,0.6)] transition hover:brightness-110 active:translate-y-[2px] active:shadow-[0_2px_0_0_rgba(0,0,0,0.6)]"
                >
                  Acessar sala
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
