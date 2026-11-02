export default function InputField({ label, id, error, icon, ...props }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-300 light:text-slate-600">
        {label}
      </label>
      <div className="relative">
        {icon && <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neon-cyan">{icon}</span>}
        <input
          id={id}
          className={`w-full border-4 bg-panel-dark light:bg-slate-100 py-2.5 pr-3 text-sm text-slate-100 light:text-slate-900 placeholder-slate-500 light:placeholder-slate-400 outline-none transition focus:bg-panel ${
            icon ? 'pl-10' : 'pl-3'
          } ${error ? 'border-rose-500 focus:border-rose-400' : 'border-slate-600 light:border-slate-300 focus:border-neon-cyan focus:shadow-[0_0_0_3px_rgba(34,211,238,0.15)]'}`}
          {...props}
        />
      </div>
      {error && <p className="mt-1 text-xs text-rose-400 light:text-rose-600">{error}</p>}
    </div>
  )
}
