export default function Button({ loading, children, ...props }) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="pixel-font w-full border-4 border-neon-purple/70 bg-neon-purple py-3 text-xs uppercase tracking-wide text-white shadow-[0_6px_0_0_rgba(0,0,0,0.7)] transition hover:brightness-110 active:translate-y-[2px] active:shadow-[0_4px_0_0_rgba(0,0,0,0.7)] disabled:cursor-not-allowed disabled:opacity-60 disabled:active:translate-y-0 disabled:active:shadow-[0_6px_0_0_rgba(0,0,0,0.7)]"
      {...props}
    >
      {loading ? 'Carregando...' : children}
    </button>
  )
}
