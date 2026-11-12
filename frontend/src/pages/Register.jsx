import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getErrorMessage } from '../api/client.js'
import Alert from '../components/Alert.jsx'
import AuthLayout from '../components/AuthLayout.jsx'
import Button from '../components/Button.jsx'
import InputField from '../components/InputField.jsx'
import { LockIcon, MailIcon, UserIcon } from '../components/icons.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import BackButton from '../components/BackButton.jsx'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const USERNAME_RE = /^[A-Za-z0-9_.-]{3,50}$/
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

function validate({ username, email, password, confirmPassword }) {
  const errors = {}
  if (!USERNAME_RE.test(username)) errors.username = 'Use 3 a 50 caracteres: letras, números, "_", "." ou "-".'
  if (!EMAIL_RE.test(email)) errors.email = 'Informe um e-mail válido.'
  const pwErr = validatePassword(password)
  if (pwErr) errors.password = pwErr
  if (confirmPassword !== password) errors.confirmPassword = 'As senhas não coincidem.'
  return errors
}

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: '', email: '', password: '', confirmPassword: '', role: 'STUDENT' })
  const [fieldErrors, setFieldErrors] = useState({})
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    setFieldErrors({ ...fieldErrors, [e.target.name]: undefined })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    const data = { ...form, username: form.username.trim(), email: form.email.trim() }
    const errors = validate(data)
    setFieldErrors(errors)
    if (Object.keys(errors).length) return

    setLoading(true)
    try {
      await register(data.username, data.email, data.password, data.role)
      navigate('/setup-profile', { replace: true })
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout subtitle="Crie sua conta e comece a ganhar XP aprendendo lógica!">
      <div className="mb-4">
        <BackButton to="/" label="INÍCIO" />
      </div>
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <h2 className="pixel-font text-center text-xl text-neon-cyan [text-shadow:3px_3px_0_rgba(0,0,0,0.8)]">Criar conta</h2>
        <Alert>{error}</Alert>

        <InputField
          id="username" name="username" label="Nome de usuário" placeholder="dev_aventureiro"
          autoComplete="username" value={form.username} onChange={handleChange}
          error={fieldErrors.username} icon={<UserIcon />}
        />
        <InputField
          id="email" name="email" type="email" label="E-mail" placeholder="seu@email.com"
          autoComplete="email" value={form.email} onChange={handleChange}
          error={fieldErrors.email} icon={<MailIcon />}
        />
        <InputField
          id="password" name="password" type="password" label="Senha" placeholder="Mínimo 8 caracteres"
          autoComplete="new-password" value={form.password} onChange={handleChange}
          error={fieldErrors.password} icon={<LockIcon />}
        />
        {form.password && !fieldErrors.password && (
          <p className="pixel-font text-[8px] text-neon-cyan">{passwordHint(form.password)}</p>
        )}
        {form.password && fieldErrors.password && (
          <p className="pixel-font text-[8px] text-rose-400 light:text-rose-600">{passwordHint(form.password)}</p>
        )}
        <InputField
          id="confirmPassword" name="confirmPassword" type="password" label="Confirmar senha" placeholder="Repita a senha"
          autoComplete="new-password" value={form.confirmPassword} onChange={handleChange}
          error={fieldErrors.confirmPassword} icon={<LockIcon />}
        />

        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-300 light:text-slate-600">
            Tipo de conta
          </label>
          <div className="grid grid-cols-2 gap-3">
            {[
              { value: 'STUDENT', label: 'Aluno', desc: 'Entrar em salas e resolver exercícios' },
              { value: 'TEACHER', label: 'Professor', desc: 'Criar salas e exercícios' },
            ].map((opt) => {
              const active = form.role === opt.value
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setForm({ ...form, role: opt.value })}
                  className={`pixel-font flex flex-col items-center gap-2 border-4 px-3 py-4 text-center transition active:translate-y-[2px] ${
                    active
                      ? 'border-neon-cyan bg-slate-800 light:bg-slate-200 shadow-[4px_4px_0_0_#22d3ee]'
                      : 'border-slate-600 light:border-slate-300 bg-panel-dark light:bg-slate-100 shadow-[4px_4px_0_0_rgba(0,0,0,0.7)] hover:border-slate-400 light:hover:border-slate-500'
                  }`}
                >
                  <span className={`text-xs ${active ? 'text-neon-cyan' : 'text-white light:text-slate-900'}`}>{opt.label}</span>
                  <span className="text-[7px] leading-relaxed text-slate-400 light:text-slate-600">{opt.desc}</span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="pt-2">
          <Button loading={loading}>Criar conta</Button>
        </div>

        <p className="text-center text-sm text-slate-400 light:text-slate-600">
          <Link to="/login" className="font-bold text-neon-cyan hover:text-neon-pink">
            Já tenho conta
          </Link>
        </p>
      </form>
    </AuthLayout>
  )
}
