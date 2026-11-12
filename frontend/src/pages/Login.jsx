import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { getErrorMessage } from '../api/client.js'
import Alert from '../components/Alert.jsx'
import AuthLayout from '../components/AuthLayout.jsx'
import Button from '../components/Button.jsx'
import InputField from '../components/InputField.jsx'
import { LockIcon, MailIcon } from '../components/icons.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import BackButton from '../components/BackButton.jsx'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setInfo('')
    if (!form.email || !form.password) {
      setError('Preencha e-mail e senha.')
      return
    }
    setLoading(true)
    try {
      await login(form.email.trim(), form.password)
      navigate(location.state?.from?.pathname || '/dashboard', { replace: true })
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout subtitle="Bem-vindo de volta, aventureiro! Continue sua jornada.">
      <div className="mb-4">
        <BackButton to="/" label="INÍCIO" />
      </div>
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <h2 className="pixel-font text-center text-xl text-neon-cyan [text-shadow:3px_3px_0_rgba(0,0,0,0.8)]">Entrar</h2>
        <Alert>{error}</Alert>
        <Alert type="info">{info}</Alert>

        <InputField
          id="email" name="email" type="email" label="E-mail" placeholder="seu@email.com"
          autoComplete="email" value={form.email} onChange={handleChange} icon={<MailIcon />}
        />
        <div>
          <InputField
            id="password" name="password" type="password" label="Senha" placeholder="••••••••"
            autoComplete="current-password" value={form.password} onChange={handleChange} icon={<LockIcon />}
          />
          <div className="mt-2 text-right">
            <button
              type="button"
              onClick={() => setInfo('A recuperação de senha estará disponível em breve.')}
              className="text-xs font-semibold text-neon-cyan hover:text-neon-pink"
            >
              Esqueceu a senha?
            </button>
          </div>
        </div>

        <Button loading={loading}>Entrar</Button>

        <p className="text-center text-sm text-slate-400 light:text-slate-600">
          Ainda não tem conta?{' '}
          <Link to="/register" className="font-bold text-neon-cyan hover:text-neon-pink">
            Criar conta
          </Link>
        </p>
      </form>
    </AuthLayout>
  )
}
