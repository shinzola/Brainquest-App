export default function Alert({ type = 'error', children }) {
  if (!children) return null
  const styles = type === 'error' ? 'border-rose-500 bg-rose-500/10 text-rose-300 light:text-rose-600 shadow-[4px_4px_0_0_rgba(244,63,94,0.3)]' : 'border-neon-cyan bg-neon-cyan/10 text-cyan-300 light:text-cyan-600 shadow-[4px_4px_0_0_rgba(34,211,238,0.3)]'
  return <div role="alert" className={`border-2 px-4 py-3 text-xs font-bold uppercase tracking-wide ${styles}`}>{children}</div>
}
