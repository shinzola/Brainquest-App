import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

const PAPEIS = [
  { role: 'STUDENT', label: 'Aluna' },
  { role: 'TEACHER', label: 'Professora' },
]

export default function DemoBanner() {
  const { user, trocarPapel } = useAuth()
  const navigate = useNavigate()

  const trocar = async (role) => {
    if (role === user?.role) return
    await trocarPapel(role)
    navigate('/salas')
  }

  return (
    <aside
      aria-label="Aviso de demonstração"
      className="relative z-20 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 border-b-4 border-neon-yellow/60 bg-slate-950 px-4 py-2 text-center text-xs text-slate-200"
    >
      <p>
        <strong className="text-neon-yellow">Demonstração.</strong> Pessoas e resultados fictícios; nada é salvo e
        recarregar reinicia. Convite para testar em Salas: <strong>PIXEL9</strong>.{' '}
        <Link to="/privacidade" className="underline hover:text-neon-cyan">
          Aviso legal
        </Link>
      </p>
      <div role="group" aria-label="Ver como" className="flex items-center gap-2">
        <span>Ver como:</span>
        {PAPEIS.map((p) => (
          <button
            key={p.role}
            type="button"
            aria-pressed={user?.role === p.role}
            onClick={() => trocar(p.role)}
            className={`min-h-6 border-2 px-2 py-0.5 font-bold ${
              user?.role === p.role
                ? 'border-neon-yellow bg-neon-yellow text-slate-950'
                : 'border-slate-500 text-slate-200 hover:border-neon-yellow'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>
    </aside>
  )
}
