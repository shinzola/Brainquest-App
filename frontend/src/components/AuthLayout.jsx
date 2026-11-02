import Logo from './Logo.jsx'

export default function AuthLayout({ subtitle, children, maxWidth = 'max-w-md' }) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10 bg-pixel-decor">
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(34,211,238,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(34,211,238,0.04)_1px,transparent_1px)] [background-size:28px_28px]" />
      <div className="pointer-events-none absolute left-10 top-10 h-28 w-28 border-4 border-neon-cyan/30" />
      <div className="pointer-events-none absolute bottom-10 right-10 h-28 w-28 border-4 border-neon-pink/30" />

      <div className={`relative w-full ${maxWidth}`}>
        <div className="mb-8 text-center">
          <Logo />
          <p className="mt-4 text-sm text-slate-300 light:text-slate-600">{subtitle}</p>
        </div>
        <div className="border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 p-8 shadow-[8px_8px_0_0_rgba(0,0,0,0.8)]">
          {children}
        </div>
        <p className="pixel-font mt-6 text-center text-[9px] leading-relaxed text-slate-500 light:text-slate-500">
          Aprenda lógica de programação jogando 🎮
        </p>
      </div>
    </div>
  )
}
