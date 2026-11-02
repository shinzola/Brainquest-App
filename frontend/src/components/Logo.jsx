export default function Logo({ size = 'lg' }) {
  const big = size === 'lg'
  return (
    <div className="flex flex-col items-center gap-3">
      <div
        className={`relative flex items-center justify-center border-4 border-neon-cyan/70 bg-neon-pink shadow-[6px_6px_0_0_rgba(0,0,0,0.7)] ${
          big ? 'h-20 w-20' : 'h-12 w-12'
        }`}
      >
        <span className={`absolute left-1 top-1 bg-white/25 ${big ? 'h-2.5 w-2.5' : 'h-1 w-1'}`} />
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`text-white ${big ? 'h-11 w-11' : 'h-6 w-6'}`}>
          <path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96.44 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 1.98-3A2.5 2.5 0 0 1 9.5 2Z" />
          <path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96.44 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-1.98-3A2.5 2.5 0 0 0 14.5 2Z" />
        </svg>
      </div>
      {big && (
        <h1 className="pixel-font text-2xl text-neon-cyan [text-shadow:3px_3px_0_rgba(0,0,0,0.8)]">
          BrainQuest
        </h1>
      )}
    </div>
  )
}
