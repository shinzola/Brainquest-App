import { useNavigate } from 'react-router-dom'

/**
 * Botão de voltar em pixel art.
 * - Sem `to`: volta para a página anterior do histórico (navigate(-1)).
 * - Com `to`: navega para uma rota fixa.
 */
export default function BackButton({ to, label = 'VOLTAR', className = '' }) {
  const navigate = useNavigate()

  const handleClick = () => {
    if (to) {
      navigate(to)
      return
    }
    if (window.history.length > 1) {
      navigate(-1)
    } else {
      navigate('/')
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={label}
      className={`pixel-font group inline-flex items-center gap-2 border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 px-3 py-2 text-[9px] text-neon-cyan shadow-[0_4px_0_0_rgba(0,0,0,0.6)] transition hover:border-neon-cyan/60 hover:text-white light:hover:text-slate-900 active:translate-y-[2px] active:shadow-[0_2px_0_0_rgba(0,0,0,0.6)] sm:text-[10px] ${className}`}
    >
      <svg
        width="12"
        height="12"
        viewBox="0 0 12 12"
        shapeRendering="crispEdges"
        aria-hidden
        className="shrink-0 transition-transform group-hover:-translate-x-[2px]"
      >
        <path d="M5 1h2v2H5zM3 3h2v2H3zM1 5h2v2H1zM3 7h2v2H3zM5 9h2v2H5z" fill="currentColor" />
        <path d="M5 5h6v2H5z" fill="currentColor" />
      </svg>
      {label}
    </button>
  )
}
