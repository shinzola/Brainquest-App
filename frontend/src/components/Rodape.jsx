import { Link } from 'react-router-dom'
import { DEMO } from '../lib/demo.js'
import { RESPONSAVEL } from '../data/responsavel.js'

export default function Rodape() {
  return (
    <footer className="relative z-10 border-t-4 border-slate-700 bg-slate-950 px-6 py-4 text-center text-xs leading-relaxed text-slate-300">
      <p>
        BrainQuest © 2026 {RESPONSAVEL.nome} ·{' '}
        <a href={`mailto:${RESPONSAVEL.email}`} className="underline hover:text-neon-cyan">
          {RESPONSAVEL.email}
        </a>
        {DEMO && (
          <>
            {' · '}
            <Link to="/privacidade" className="underline hover:text-neon-cyan">
              Aviso legal e privacidade
            </Link>
          </>
        )}
      </p>
    </footer>
  )
}
