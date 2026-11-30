const STYLES = {
  'CRÍTICO': 'border-rose-500/70 bg-rose-500/15 text-rose-400 light:text-rose-600',
  'ATENÇÃO': 'border-orange-400/70 bg-orange-400/15 text-orange-300 light:text-orange-600',
  'DIFÍCIL': 'border-orange-400/70 bg-orange-400/15 text-orange-300 light:text-orange-600',
  'MODERADO': 'border-neon-yellow/70 bg-neon-yellow/15 text-neon-yellow light:text-yellow-700',
  'TRANQUILO': 'border-neon-green/70 bg-neon-green/15 text-neon-green light:text-emerald-700',
  'SEM DADOS': 'border-slate-500/70 bg-slate-500/15 text-slate-400 light:text-slate-600',
}

export default function LevelBadge({ level }) {
  return (
    <span className={`pixel-font inline-block whitespace-nowrap border-2 px-2 py-1 text-[8px] ${STYLES[level] || STYLES['SEM DADOS']}`}>
      {level}
    </span>
  )
}
