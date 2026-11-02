import { Link } from 'react-router-dom'
import Logo from '../components/Logo.jsx'
import Header from '../components/Header.jsx'
import { useTheme } from '../context/ThemeContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'

const steps = [
  {
    n: '01',
    title: 'Crie sua conta',
    text: 'Cadastre-se e monte seu perfil de aventureiro para começar a jornada.',
  },
  {
    n: '02',
    title: 'Resolva desafios',
    text: 'Enfrente missões de lógica de programação com dificuldade progressiva.',
  },
  {
    n: '03',
    title: 'Ganhe XP e avance',
    text: 'Complete desafios, mantenha sua sequência diária e suba de nível.',
  },
]

const features = [
  { emoji: '🎯', label: 'Desafios', text: 'exercícios de lógica em formato de missões' },
  { emoji: '⚡', label: 'XP', text: 'experiência a cada desafio concluído' },
  { emoji: '⭐', label: 'Níveis', text: 'progressão de iniciante a mestre' },
]

const tracks = [
  { emoji: '🧩', title: 'Lógica Essencial', desc: 'Comece do zero com os blocos básicos do raciocínio lógico.', difficulty: 'INICIANTE', diffColor: 'border-emerald-400 text-emerald-300', progress: 45, modules: 12 },
  { emoji: '🔁', title: 'Estruturas de Controle', desc: 'Condicionais e laços para controlar o fluxo dos seus programas.', difficulty: 'INTERMEDIÁRIO', diffColor: 'border-amber-400 text-amber-300', progress: 20, modules: 10 },
  { emoji: '⚙️', title: 'Funções e Abstração', desc: 'Divida problemas em partes e reutilize soluções com funções.', difficulty: 'AVANÇADO', diffColor: 'border-rose-400 text-rose-300', progress: 0, modules: 8 },
  { emoji: '🚀', title: 'Algoritmos Clássicos', desc: 'Desafios de ordenação, busca e raciocínio eficiente.', difficulty: 'DESAFIO', diffColor: 'border-neon-purple text-neon-purple', progress: 0, modules: 6 },
]

const mountains = [
  {
    pos: 'left-[3%] opacity-80',
    steps: [
      { w: 'w-6', c: '#cbd5e1', lc: '#e2e8f0' },
      { w: 'w-16', c: '#64748b', lc: '#cbd5e1' },
      { w: 'w-32', c: '#475569', lc: '#94a3b8' },
      { w: 'w-52', c: '#334155', lc: '#64748b' },
      { w: 'w-72', c: '#1e293b', lc: '#475569' },
    ],
  },
  {
    pos: 'left-[30%] opacity-90',
    steps: [
      { w: 'w-8', c: '#94a3b8', lc: '#cbd5e1' },
      { w: 'w-20', c: '#64748b', lc: '#94a3b8' },
      { w: 'w-40', c: '#475569', lc: '#64748b' },
      { w: 'w-64', c: '#334155', lc: '#475569' },
      { w: 'w-80', c: '#1e293b', lc: '#334155' },
    ],
  },
  {
    pos: 'left-[56%] opacity-70',
    steps: [
      { w: 'w-6', c: '#cbd5e1', lc: '#e2e8f0' },
      { w: 'w-14', c: '#64748b', lc: '#cbd5e1' },
      { w: 'w-28', c: '#475569', lc: '#94a3b8' },
      { w: 'w-44', c: '#334155', lc: '#64748b' },
    ],
  },
  {
    pos: 'left-[70%]',
    steps: [
      { w: 'w-10', c: '#cbd5e1', lc: '#e2e8f0' },
      { w: 'w-24', c: '#64748b', lc: '#cbd5e1' },
      { w: 'w-48', c: '#475569', lc: '#94a3b8' },
      { w: 'w-72', c: '#334155', lc: '#64748b' },
      { w: 'w-96', c: '#1e293b', lc: '#334155' },
    ],
  },
]

const navLinks = [
  { href: '#inicio', label: 'Início' },
  { href: '#catalogo', label: 'Trilhas' },
  { href: '#como-funciona', label: 'Como funciona' },
]

export default function Home() {
  const { isDark } = useTheme()
  const { isAuthenticated } = useAuth()
  return (
    <div className="bg-pixel-decor relative min-h-screen">
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 overflow-hidden bg-[linear-gradient(to_bottom,#020617_0%,#0f172a_38%,#1e1b4b_68%,#382b7d_100%)] light:bg-[linear-gradient(to_bottom,#7dd3fc_0%,#bae6fd_38%,#ddd6fe_68%,#fef9c3_100%)]"
      >
        <div className="absolute left-[14%] top-[10%] h-1 w-1 bg-[#e2e8f0] shadow-[110px_80px_0_#94a3b8,230px_150px_0_#e2e8f0,320px_60px_0_#a5b4fc,70px_230px_0_#93c5fd,210px_260px_0_#e2e8f0,360px_210px_0_#64748b,150px_330px_0_#a5b4fc,280px_340px_0_#e2e8f0,40px_170px_0_#cbd5e1] light:hidden" />

        <div className="absolute right-[12%] top-[12%] h-2 w-2 bg-[#e0f2fe] shadow-[8px_0_0_#e0f2fe,16px_0_0_#e0f2fe,24px_0_0_#e0f2fe,0_8px_0_#94a3b8,8px_8px_0_#e0f2fe,16px_8px_0_#e0f2fe,24px_8px_0_#94a3b8,32px_8px_0_#e0f2fe,0_16px_0_#e0f2fe,8px_16px_0_#94a3b8,16px_16px_0_#e0f2fe,24px_16px_0_#94a3b8,32px_16px_0_#e0f2fe,0_24px_0_#e0f2fe,8px_24px_0_#e0f2fe,16px_24px_0_#e0f2fe,24px_24px_0_#e0f2fe,32px_24px_0_#e0f2fe,8px_32px_0_#94a3b8,16px_32px_0_#e0f2fe,24px_32px_0_#94a3b8] light:hidden" />

        <div className="hidden light:block absolute right-[14%] top-[10%] h-10 w-10 bg-[#facc15] shadow-[0_0_0_4px_#fde68a,0_0_0_8px_#fef9c3]" />

        <div className="absolute inset-x-0 bottom-0">
          {mountains.map((m) => (
            <div key={m.pos} className={`absolute bottom-0 ${m.pos}`}>
              {m.steps.map((s) => (
                <div key={s.w} className={`mx-auto h-4 ${s.w}`} style={{ backgroundColor: isDark ? s.c : s.lc }} />
              ))}
            </div>
          ))}
        </div>

        <div className="absolute inset-x-0 bottom-0 h-28">
          <div className="absolute inset-0 bg-[repeating-linear-gradient(to_bottom,#84cc16_0px,#84cc16_8px,#65a30d_8px,#65a30d_16px,#3f6212_16px,#3f6212_24px,#713f12_24px,#713f12_32px,#451a03_32px,#451a03_40px,#271509_40px,#271509_48px)]" />
          <div className="absolute inset-0 bg-[repeating-linear-gradient(90deg,rgba(2,6,23,0.3)_0px,rgba(2,6,23,0.3)_8px,transparent_8px,transparent_16px)]" />
          <div className="absolute inset-x-0 top-0 h-2 bg-[#a3e635]" />
        </div>
      </div>

      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[#020617]/35 light:bg-transparent" />

      <div className="relative z-10">
        <Header />

        <section id="inicio" className="mx-auto max-w-3xl px-6 pb-16 pt-16 text-center sm:pt-20">
          <div className="pointer-events-none absolute left-4 top-12 h-6 w-6 animate-float bg-neon-cyan/40" />
          <div className="pointer-events-none absolute right-8 top-24 h-3 w-3 animate-float bg-neon-pink/50" style={{ animationDelay: '1s' }} />
          <div className="pointer-events-none absolute bottom-20 left-8 h-3 w-3 animate-float bg-neon-purple/50" style={{ animationDelay: '2s' }} />

          <span className="pixel-font mx-auto inline-block border-4 border-neon-pink/50 bg-panel light:bg-slate-200 px-4 py-2 text-[9px] text-neon-pink shadow-[4px_4px_0_0_rgba(0,0,0,0.7)]">
            LÓGICA DE PROGRAMAÇÃO GAMIFICADA
          </span>

          <h1 className="pixel-font mt-8 text-2xl leading-loose text-white light:text-slate-900 [text-shadow:3px_3px_0_#22d3ee,6px_6px_0_rgba(0,0,0,0.7)] sm:text-3xl">
            BrainQuest
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-slate-300 light:text-slate-700">
            Aprenda lógica de programação jogando: complete desafios, ganhe XP, suba de
            nível e mantenha sua sequência diária.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            {isAuthenticated ? (
              <>
                <Link
                  to="/trilhas"
                  className="pixel-font border-4 border-neon-purple/70 bg-neon-purple px-6 py-3 text-xs text-white shadow-[0_6px_0_0_rgba(0,0,0,0.7)] transition hover:brightness-110 active:translate-y-[2px] active:shadow-[0_4px_0_0_rgba(0,0,0,0.7)]"
                >
                  Ir para minhas trilhas
                </Link>
                <Link
                  to="/perfil"
                  className="pixel-font border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 px-6 py-3 text-xs text-neon-cyan shadow-[0_6px_0_0_rgba(0,0,0,0.7)] transition hover:border-neon-cyan/60 hover:text-white light:hover:text-slate-900 active:translate-y-[2px] active:shadow-[0_4px_0_0_rgba(0,0,0,0.7)]"
                >
                  Meu perfil
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/register"
                  className="pixel-font border-4 border-neon-purple/70 bg-neon-purple px-6 py-3 text-xs text-white shadow-[0_6px_0_0_rgba(0,0,0,0.7)] transition hover:brightness-110 active:translate-y-[2px] active:shadow-[0_4px_0_0_rgba(0,0,0,0.7)]"
                >
                  Começar agora
                </Link>
                <Link
                  to="/login"
                  className="pixel-font border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 px-6 py-3 text-xs text-neon-cyan shadow-[0_6px_0_0_rgba(0,0,0,0.7)] transition hover:border-neon-cyan/60 hover:text-white light:hover:text-slate-900 active:translate-y-[2px] active:shadow-[0_4px_0_0_rgba(0,0,0,0.7)]"
                >
                  Já tenho conta
                </Link>
              </>
            )}
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-3">
            {features.map((f) => (
              <div key={f.label} className="border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 p-6 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]">
                <div className="text-3xl">{f.emoji}</div>
                <div className="pixel-font mt-3 text-[10px] text-neon-cyan [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">{f.label}</div>
                <p className="mt-2 text-xs text-slate-400 light:text-slate-600">{f.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="catalogo" className="mx-auto max-w-5xl px-6 pb-20">
          <h2 className="pixel-font text-center text-lg text-neon-purple [text-shadow:3px_3px_0_rgba(0,0,0,0.8)]">
            TRILHAS DE APRENDIZADO
          </h2>
          <p className="mt-3 text-center text-sm text-slate-400 light:text-slate-600">
            Escolha seu caminho e avance no seu ritmo dentro do BrainQuest.
          </p>
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {tracks.map((t) => (
              <div key={t.title} className="flex flex-col border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 p-5 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]">
                <div className="flex items-start justify-between">
                  <span className="text-3xl">{t.emoji}</span>
                  <span className={`pixel-font border-2 px-2 py-1 text-[7px] ${t.diffColor}`}>
                    {t.difficulty}
                  </span>
                </div>
                <h3 className="pixel-font mt-4 text-[10px] leading-relaxed text-white light:text-slate-900 [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">
                  {t.title}
                </h3>
                <p className="mt-2 flex-1 text-xs text-slate-400 light:text-slate-600">{t.desc}</p>
                <div className="mt-4 flex items-center justify-between text-[10px] text-slate-500 light:text-slate-500">
                  <span>{t.modules} módulos</span>
                  <span className="font-bold text-neon-cyan">{t.progress}%</span>
                </div>
                <div className="mt-2 h-2 border border-slate-600 light:border-slate-300 bg-slate-900 light:bg-slate-300">
                  <div className="h-full bg-neon-cyan" style={{ width: `${t.progress}%` }} />
                </div>
                <Link
                  to={isAuthenticated ? '/trilhas' : '/register'}
                  className="pixel-font mt-4 block border-4 border-neon-cyan/60 bg-panel-dark light:bg-slate-100 px-4 py-2 text-center text-[8px] text-neon-cyan shadow-[0_4px_0_0_rgba(0,0,0,0.6)] transition hover:bg-neon-cyan hover:text-slate-950 active:translate-y-[2px] active:shadow-[0_2px_0_0_rgba(0,0,0,0.6)]"
                >
                  {isAuthenticated ? 'ABRIR TRILHAS' : t.progress > 0 ? 'CONTINUAR' : 'EXPLORAR'}
                </Link>
              </div>
            ))}
          </div>
        </section>

        <section id="como-funciona" className="mx-auto max-w-4xl px-6 pb-20">
          <h2 className="pixel-font text-center text-lg text-neon-cyan [text-shadow:3px_3px_0_rgba(0,0,0,0.8)]">
            COMO FUNCIONA
          </h2>
          <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-3">
            {steps.map((s) => (
              <div key={s.n} className="relative border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 p-6 pt-8 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]">
                <span className="pixel-font absolute -top-5 left-4 border-4 border-neon-cyan/60 bg-neon-purple px-3 py-2 text-xs text-white shadow-[4px_4px_0_0_rgba(0,0,0,0.7)]">
                  {s.n}
                </span>
                <h3 className="pixel-font text-[11px] text-white light:text-slate-900 [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">
                  {s.title}
                </h3>
                <p className="mt-3 text-sm text-slate-400 light:text-slate-600">{s.text}</p>
              </div>
            ))}
          </div>
        </section>

        <footer className="border-t-4 border-slate-700 light:border-slate-300 bg-panel light:bg-slate-200">
          <div className="mx-auto grid max-w-5xl grid-cols-1 gap-10 px-6 py-12 md:grid-cols-3">
            <div>
              <div className="flex items-center gap-3">
                <Logo size="sm" />
                <span className="pixel-font text-sm text-neon-cyan [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">
                  BrainQuest
                </span>
              </div>
              <p className="mt-4 text-xs text-slate-400 light:text-slate-600">
                Aprenda lógica de programação jogando: desafios, XP, níveis e uma
                trilha feita para tirar você do zero.
              </p>
            </div>

            <div>
              <h3 className="pixel-font text-[10px] text-white light:text-slate-900 [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">
                NAVEGAÇÃO
              </h3>
              <ul className="mt-4 space-y-3">
                {navLinks.map((l) => (
                  <li key={l.href}>
                    <a href={l.href} className="text-xs text-slate-400 light:text-slate-600 transition hover:text-neon-cyan">
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-4 border-neon-purple/60 bg-panel-dark light:bg-slate-100 p-5 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]">
              <h3 className="pixel-font text-[10px] text-white light:text-slate-900 [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">
                {isAuthenticated ? 'CONTINUE SUA JORNADA' : 'PRONTO PARA COMEÇAR?'}
              </h3>
              <p className="mt-3 text-xs text-slate-400 light:text-slate-600">
                {isAuthenticated
                  ? 'Acesse suas trilhas, resolva desafios e continue acumulando XP.'
                  : 'Crie sua conta gratuita e desbloqueie sua primeira missão hoje mesmo.'}
              </p>
              <Link
                to={isAuthenticated ? '/trilhas' : '/register'}
                className="pixel-font mt-4 block border-4 border-neon-purple/70 bg-neon-purple px-4 py-3 text-center text-[10px] text-white shadow-[0_4px_0_0_rgba(0,0,0,0.6)] transition hover:brightness-110 active:translate-y-[2px] active:shadow-[0_2px_0_0_rgba(0,0,0,0.6)]"
              >
                {isAuthenticated ? 'IR PARA AS TRILHAS' : 'COMEÇAR AGORA'}
              </Link>
            </div>
          </div>

          <div className="border-t-4 border-slate-700 light:border-slate-300 px-6 py-4 text-center">
            <p className="pixel-font text-[9px] text-slate-500 light:text-slate-500">BrainQuest</p>
          </div>
        </footer>
      </div>
    </div>
  )
}
