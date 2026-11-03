import { createContext, useCallback, useContext, useRef, useState } from 'react'

const ToastContext = createContext(null)

function PixelTrophy() {
  return (
    <svg viewBox="0 0 16 16" width="24" height="24" shapeRendering="crispEdges" className="shrink-0">
      <rect x="3" y="2" width="10" height="2" fill="#facc15" />
      <rect x="2" y="4" width="2" height="3" fill="#facc15" />
      <rect x="12" y="4" width="2" height="3" fill="#facc15" />
      <rect x="3" y="4" width="10" height="4" fill="#facc15" />
      <rect x="4" y="8" width="8" height="2" fill="#facc15" />
      <rect x="5" y="10" width="6" height="2" fill="#facc15" />
      <rect x="6" y="12" width="4" height="2" fill="#facc15" />
      <rect x="5" y="14" width="6" height="1" fill="#94a3b8" />
    </svg>
  )
}

function PixelStar() {
  return (
    <svg viewBox="0 0 16 16" width="24" height="24" shapeRendering="crispEdges" className="shrink-0">
      <rect x="6" y="1" width="4" height="3" fill="#34d399" />
      <rect x="3" y="4" width="3" height="3" fill="#34d399" />
      <rect x="10" y="4" width="3" height="3" fill="#34d399" />
      <rect x="5" y="4" width="6" height="3" fill="#10b981" />
      <rect x="1" y="7" width="14" height="6" fill="#10b981" />
    </svg>
  )
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const idRef = useRef(0)

  const dismiss = useCallback((id) => {
    setToasts((list) => list.filter((t) => t.id !== id))
  }, [])

  const push = useCallback(
    (toast) => {
      const id = ++idRef.current
      const item = {
        id,
        type: toast.type || 'achievement',
        title: toast.title || 'Conquista desbloqueada!',
        description: toast.description || '',
      }
      setToasts((list) => [...list.slice(-2), item])
      setTimeout(() => dismiss(id), 6000)
      return id
    },
    [dismiss]
  )

  return (
    <ToastContext.Provider value={{ push, dismiss }}>
      {children}
      <div className="pointer-events-none fixed right-3 top-3 z-[100] flex w-72 max-w-[calc(100vw-24px)] flex-col gap-2 sm:right-4 sm:top-4">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`animate-toast-in pointer-events-auto border-4 bg-panel light:bg-slate-200 p-4 shadow-[6px_6px_0_0_rgba(0,0,0,0.8)] ${
              t.type === 'xp' ? 'border-neon-green' : 'border-neon-yellow'
            }`}
          >
            <div className="flex items-start gap-3">
              {t.type === 'xp' ? <PixelStar /> : <PixelTrophy />}
              <div className="min-w-0 flex-1">
                <p
                  className={`pixel-font text-[9px] ${
                    t.type === 'xp' ? 'text-neon-green' : 'text-neon-yellow'
                  } [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]`}
                >
                  {t.title}
                </p>
                {t.description && (
                  <p className="mt-1 text-xs leading-relaxed text-slate-200 light:text-slate-800">
                    {t.description}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismiss(t.id)}
                className="pixel-font shrink-0 border-2 border-slate-600 light:border-slate-300 px-1.5 py-0.5 text-[8px] text-slate-400 light:text-slate-600 transition hover:border-rose-500 hover:text-rose-400"
                aria-label="Fechar aviso"
              >
                X
              </button>
            </div>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast deve ser usado dentro de <ToastProvider>')
  return ctx
}
