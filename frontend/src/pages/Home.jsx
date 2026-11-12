import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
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
  { href: '#início', label: 'Início' },
  { href: '#catalogo', label: 'Trilhas' },
  { href: '#como-jogar', label: 'Como jogar' },
  { href: '#como-funciona', label: 'Como funciona' },
]

const howToPlay = [
  {
    icon: 'M2 2h8v2H2zM2 4h2v6H2zM8 4h2v6H8zM2 10h8v2H2z',
    color: 'text-neon-cyan',
    border: 'border-neon-cyan/60',
    title: 'ESCOLHA UMA TRILHA',
    text: 'Cada trilha é uma jornada com 7 lições em ordem. Comece pela Lógica Básica e avance no seu ritmo.',
  },
  {
    icon: 'M2 1h8v2H2zM1 3h10v2H1zM2 5h8v2H2zM3 7h6v2H3zM4 9h4v2H4z',
    color: 'text-neon-yellow',
    border: 'border-neon-yellow/60',
    title: 'COMPLETE AS LIÇÕES',
    text: 'História ensina o conceito, quiz testa, blocos montam o raciocínio e a prática é código de verdade.',
  },
  {
    icon: 'M5 1h2v4H5zM1 5h10v2H1zM3 7h2v2H3zM7 7h2v2H7zM2 9h2v2H2zM8 9h2v2H8z',
    color: 'text-neon-green',
    border: 'border-neon-green/60',
    title: 'GANHE XP E SUBA DE NÍVEL',
    text: 'Cada lição concluída rende XP. Acumule experiência, suba de nível e mantenha sua sequência diária.',
  },
  {
    icon: 'M4 1h4v2H4zM3 3h6v2H3zM2 5h8v2H2zM1 7h10v2H1zM3 9h2v2H3zM7 9h2v2H7z',
    color: 'text-neon-pink',
    border: 'border-neon-pink/60',
    title: 'DESBLOQUEIE CONQUISTAS',
    text: 'Metas especiais liberam conquistas com toast na tela. Equipe seus títulos no perfil.',
  },
  {
    icon: 'M2 2h8v8H2zM4 4h4v4H4z',
    color: 'text-neon-purple',
    border: 'border-neon-purple/60',
    title: 'ENTRE NUMA SALA',
    text: 'Com o código de convite do professor, resolva exercícios da turma e dispute o ranking da sala.',
  },
  {
    icon: 'M2 10h2V6H2zM5 10h2V3H5zM8 10h2V1H8z',
    color: 'text-neon-cyan',
    border: 'border-neon-cyan/60',
    title: 'DISPUTE O RANKING',
    text: 'Compare seu XP com outros jogadores e com a sua turma. Todo mundo começa do zero.',
  },
]

const lessonTypes = [
  { tag: 'S', label: 'HISTÓRIA', color: 'border-neon-cyan/60 text-neon-cyan', text: 'Conceito explicado em diálogo.' },
  { tag: 'Q', label: 'QUIZ', color: 'border-neon-yellow/60 text-neon-yellow', text: 'Perguntas de múltipla escolha.' },
  { tag: 'B', label: 'BLOCOS', color: 'border-neon-pink/60 text-neon-pink', text: 'Monte a lógica encaixando blocos.' },
  { tag: 'P', label: 'PRÁTICA', color: 'border-neon-purple/60 text-neon-purple', text: 'Escreva código e rode os testes.' },
]

const exerciseTypes = [
  {
    tag: 'C',
    label: 'CÓDIGO',
    color: 'border-neon-cyan/60 text-neon-cyan',
    icon: 'M4 2h2v2H4zM3 4h2v2H3zM2 6h2v2H2zM3 8h2v2H3zM4 10h2v2H4zM8 2h2v2H8zM9 4h2v2H9zM10 6h2v2h-2zM9 8h2v2H9zM8 10h2v2H8z',
    steps: [
      'Leia o enunciado e os casos de teste com entrada e saída esperada.',
      'Escolha a linguagem (Python, Java, JavaScript ou C) e escreva no editor.',
      'Use EXECUTAR para testar e ENVIAR SOLUÇÃO para valer.',
    ],
    pass: 'Passa quando a saída do seu código bate com todos os casos de teste.',
  },
  {
    tag: 'Q',
    label: 'QUIZ',
    color: 'border-neon-yellow/60 text-neon-yellow',
    icon: 'M4 1h4v2H4zM3 3h2v2H3zM7 3h2v2H7zM7 5h2v2H7zM6 7h2v2H6zM6 10h2v2H6z',
    steps: [
      'Cada pergunta tem alternativas A, B, C e D.',
      'Marque uma opção por pergunta e envie todas de uma vez.',
      'O gabarito aparece na hora, com o seu acerto em verde e o erro em vermelho.',
    ],
    pass: 'Passa quando você acerta todas as perguntas. Se errar, use TENTAR NOVAMENTE.',
  },
  {
    tag: 'B',
    label: 'BLOCOS',
    color: 'border-neon-pink/60 text-neon-pink',
    icon: 'M1 1h4v4H1zM7 1h4v4H7zM1 7h4v4H1zM7 7h4v4H7z',
    steps: [
      'Compare o enunciado com a saída esperada mostrada na tela.',
      'Clique nos blocos disponíveis para empilhá-los na ordem certa.',
      'Preencha o valor do próximo bloco quando o bloco pedir um texto ou número.',
    ],
    pass: 'Passa quando a montagem executada reproduz exatamente a saída esperada.',
  },
]

export default function Home() {
  const { isDark } = useTheme()
  const { isAuthenticated } = useAuth()
  const location = useLocation()

  useEffect(() => {
    if (!location.hash) return
    const id = location.hash.slice(1)
    const el = document.getElementById(id)
    if (el) {
      requestAnimationFrame(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }))
    }
  }, [location.hash, location.pathname])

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

        <section id="início" className="mx-auto max-w-3xl px-6 pb-16 pt-16 text-center sm:pt-20">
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

        <section id="como-jogar" className="mx-auto max-w-5xl px-6 pb-20">
          <h2 className="pixel-font text-center text-lg text-neon-pink [text-shadow:3px_3px_0_rgba(0,0,0,0.8)]">
            COMO JOGAR
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-center text-sm text-slate-400 light:text-slate-600">
            Seis passos e você já está jogando. Nada de menu escondido: tudo fica no topo da tela.
          </p>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {howToPlay.map((h, i) => (
              <div
                key={h.title}
                className={`relative border-4 ${h.border} bg-panel light:bg-slate-200 p-6 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]`}
              >
                <span className="pixel-font absolute -top-4 left-4 border-4 border-slate-600 light:border-slate-300 bg-panel-dark light:bg-slate-100 px-2 py-1 text-[9px] text-slate-300 light:text-slate-700 shadow-[3px_3px_0_0_rgba(0,0,0,0.7)]">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <svg
                  width="28"
                  height="28"
                  viewBox="0 0 12 12"
                  shapeRendering="crispEdges"
                  aria-hidden
                  className={`${h.color} mt-2`}
                >
                  <path d={h.icon} fill="currentColor" />
                </svg>
                <h3 className={`pixel-font mt-4 text-[10px] leading-relaxed ${h.color} [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]`}>
                  {h.title}
                </h3>
                <p className="mt-3 text-xs leading-relaxed text-slate-400 light:text-slate-600">{h.text}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 p-6 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]">
            <h3 className="pixel-font text-center text-[11px] text-neon-cyan [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">
              OS 4 TIPOS DE LIÇÃO
            </h3>
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {lessonTypes.map((l) => (
                <div key={l.label} className={`border-4 ${l.color} bg-panel-dark light:bg-slate-100 p-4 shadow-[4px_4px_0_0_rgba(0,0,0,0.6)]`}>
                  <div className="flex items-center gap-2">
                    <span className={`pixel-font flex h-7 w-7 items-center justify-center border-2 ${l.color} text-[10px]`}>
                      {l.tag}
                    </span>
                    <span className={`pixel-font text-[9px] ${l.color.split(' ')[1]}`}>{l.label}</span>
                  </div>
                  <p className="mt-3 text-xs text-slate-400 light:text-slate-600">{l.text}</p>
                </div>
              ))}
            </div>
            <p className="mt-6 text-center text-xs text-slate-500 light:text-slate-600">
              Dica: use o botão VOLTAR no topo de qualquer tela para retornar sem perder o progresso.
            </p>
          </div>

          <div className="mt-10 border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 p-6 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]">
            <h3 className="pixel-font text-center text-[11px] text-neon-pink [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">
              OS 3 TIPOS DE EXERCÍCIO
            </h3>
            <p className="mx-auto mt-3 max-w-2xl text-center text-xs text-slate-400 light:text-slate-600">
              Dentro de uma sala, o professor publica exercícios em três formatos. Todos valem XP e
              contam no ranking da turma.
            </p>
            <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
              {exerciseTypes.map((e) => (
                <div key={e.label} className={`flex flex-col border-4 ${e.color} bg-panel-dark light:bg-slate-100 p-4 shadow-[4px_4px_0_0_rgba(0,0,0,0.6)]`}>
                  <div className="flex items-center gap-2">
                    <span className={`pixel-font flex h-7 w-7 items-center justify-center border-2 ${e.color} text-[10px]`}>
                      {e.tag}
                    </span>
                    <span className={`pixel-font text-[9px] ${e.color.split(' ')[1]}`}>{e.label}</span>
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 12 12"
                      shapeRendering="crispEdges"
                      aria-hidden
                      className={`ml-auto ${e.color.split(' ')[1]}`}
                    >
                      <path d={e.icon} fill="currentColor" />
                    </svg>
                  </div>
                  <ol className="mt-4 flex-1 space-y-2">
                    {e.steps.map((s, i) => (
                      <li key={s} className="flex gap-2 text-xs leading-relaxed text-slate-400 light:text-slate-600">
                        <span className={`pixel-font shrink-0 text-[8px] ${e.color.split(' ')[1]}`}>
                          {String(i + 1).padStart(2, '0')}
                        </span>
                        <span>{s}</span>
                      </li>
                    ))}
                  </ol>
                  <p className="mt-4 border-t-2 border-slate-700 light:border-slate-300 pt-3 text-xs leading-relaxed text-slate-300 light:text-slate-700">
                    <span className={`pixel-font mr-1 text-[8px] ${e.color.split(' ')[1]}`}>COMO PASSAR:</span>
                    {e.pass}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8 text-center">
            <Link
              to={isAuthenticated ? '/trilhas' : '/register'}
              className="pixel-font inline-block border-4 border-neon-pink/70 bg-neon-pink px-6 py-3 text-[10px] text-slate-950 shadow-[0_6px_0_0_rgba(0,0,0,0.7)] transition hover:brightness-110 active:translate-y-[2px] active:shadow-[0_4px_0_0_rgba(0,0,0,0.7)]"
            >
              {isAuthenticated ? 'JOGAR AGORA' : 'CRIAR CONTA E JOGAR'}
            </Link>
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
