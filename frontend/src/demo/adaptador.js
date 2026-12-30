// Responde às mesmas rotas da API (backend/app/routers) usando dados em memória.
import { AxiosError } from 'axios'
import { computeLevel } from '../utils/xp.js'
import { ALUNA, PROFESSORA, criarDados } from './dados.js'
import { MODELOS, modeloFuncao, rodar, testar } from './executor.js'

let db
let proximoId = 1000
const novoId = () => ++proximoId
const agora = () => new Date().toISOString()

class Recusa extends Error {
  constructor(status, detail) {
    super(detail)
    this.status = status
  }
}
const recusar = (status, detail) => {
  throw new Recusa(status, detail)
}

const eu = () => db.usuarios.find((u) => u.id === db.atual)
const usuario = (id) => db.usuarios.find((u) => u.id === Number(id))
const soma = (lista, f) => lista.reduce((t, x) => t + f(x), 0)
const pct = (parte, total) => (total ? Math.round((100 * parte) / total) : 0)

// ---------- Trilhas ----------
const totalLicoes = (t) => (t.is_default ? 7 : t.lessons.length)
const xpLicao = (t) => (totalLicoes(t) ? Math.floor(t.xp_total / totalLicoes(t)) : 0)
const trilha = (slug) => db.trilhas.find((t) => t.slug === slug) || recusar(404, 'Trilha não encontrada.')
const feitas = (uid, slug) =>
  db.licoes.filter((l) => l.user_id === uid && l.slug === slug).map((l) => l.lesson_id).sort((a, b) => a - b)
const completa = (uid, t) => feitas(uid, t.slug).length >= totalLicoes(t)
const liberada = (uid, t) => {
  if (t.order <= 1) return true
  const anterior = db.trilhas.find((x) => x.order === t.order - 1)
  return Boolean(anterior) && completa(uid, anterior)
}
const conteudo = (t) => ({
  slug: t.slug, title: t.title, difficulty: t.difficulty, is_default: t.is_default, content: t.lessons,
})

// ---------- XP, conquistas e perfil ----------
const xpTotal = (u) =>
  u.xp_base +
  soma(db.envios.filter((e) => e.user_id === u.id), (e) => e.xp_earned) +
  soma(db.licoes.filter((l) => l.user_id === u.id), (l) => {
    const t = db.trilhas.find((x) => x.slug === l.slug)
    return t ? xpLicao(t) : 0
  })

function numeros(u) {
  const envios = db.envios.filter((e) => e.user_id === u.id)
  const resolvidos = [...new Set(envios.filter((e) => e.status === 'CORRECT').map((e) => e.exercise_id))]
  const tipo = (t) => resolvidos.filter((id) => db.exercicios.find((e) => e.id === id)?.type === t).length
  const primeiros = new Map()
  for (const e of envios) if (!primeiros.has(e.exercise_id)) primeiros.set(e.exercise_id, e)
  return {
    exercises_solved: resolvidos.length,
    total_xp: xpTotal(u),
    max_streak: u.max_streak,
    total_submissions: envios.length,
    classrooms_joined: db.membros.filter((m) => m.user_id === u.id).length,
    classrooms_created: db.salas.filter((s) => s.teacher_id === u.id).length,
    quiz_solved: tipo('quiz'),
    code_solved: tipo('code'),
    first_try_correct: [...primeiros.values()].filter((e) => e.status === 'CORRECT').length,
    tracks_completed: db.trilhas.filter((t) => totalLicoes(t) > 0 && completa(u.id, t)).length,
  }
}

function desbloquear(u, quando = agora()) {
  const n = numeros(u)
  const jaTem = new Set(db.desbloqueadas.filter((d) => d.user_id === u.id).map((d) => d.achievement_id))
  const novas = db.conquistas.filter((c) => !jaTem.has(c.id) && (n[c.requirement_type] ?? 0) >= c.requirement_value)
  for (const c of novas) {
    db.desbloqueadas.push({ id: novoId(), user_id: u.id, achievement_id: c.id, unlocked_at: quando, is_equipped: false })
  }
  return novas
}

const titulo = (uid) => {
  const d = db.desbloqueadas.find((x) => x.user_id === uid && x.is_equipped)
  return d ? db.conquistas.find((c) => c.id === d.achievement_id)?.title_name ?? null : null
}

const conquistasDe = (uid) =>
  db.desbloqueadas
    .filter((d) => d.user_id === uid)
    .sort((a, b) => b.unlocked_at.localeCompare(a.unlocked_at))
    .map((d) => {
      const c = db.conquistas.find((x) => x.id === d.achievement_id)
      return {
        id: d.id, achievement_id: c.id, code: c.code, title: c.title, description: c.description, icon: c.icon,
        category: c.category, title_name: c.title_name, unlocked_at: d.unlocked_at, is_equipped: d.is_equipped,
      }
    })

const perfil = (u) => ({
  id: u.id, username: u.username, email: u.email, role: u.role, created_at: u.created_at, xp: xpTotal(u),
  level: computeLevel(xpTotal(u)), streak_days: u.streak_days, avatar_seed: u.avatar_seed,
  preferred_language: u.preferred_language, onboarding_completed: true, title: titulo(u.id),
  theme_preference: u.theme_preference,
})

const resumoPessoa = (u) => ({
  user_id: u.id, username: u.username, avatar_seed: u.avatar_seed, preferred_language: u.preferred_language,
})

function reiniciar() {
  db = criarDados()
  for (const u of db.usuarios) {
    desbloquear(u, new Date(Date.now() - (u.id + 1) * 864e5).toISOString())
    const ultima = db.desbloqueadas.filter((d) => d.user_id === u.id).at(-1)
    if (ultima) ultima.is_equipped = true
  }
}
reiniciar()

// ---------- Salas ----------
const salaOut = (s) => ({
  ...s,
  teacher_name: usuario(s.teacher_id)?.username ?? '—',
  member_count: db.membros.filter((m) => m.classroom_id === s.id).length,
})
const ehMembro = (s, uid) => db.membros.some((m) => m.classroom_id === s.id && m.user_id === uid)
const membrosDe = (s) => db.membros.filter((m) => m.classroom_id === s.id)

function sala(id, { dono = false } = {}) {
  const s = db.salas.find((x) => x.id === Number(id)) || recusar(404, 'Sala não encontrada.')
  if (dono) {
    soProfessor()
    if (s.teacher_id !== eu().id) recusar(403, 'Você não é o professor desta sala.')
  } else if (s.teacher_id !== eu().id && !ehMembro(s, eu().id)) {
    recusar(403, 'Você não tem acesso a esta sala.')
  }
  return s
}
const exercicioDa = (s, id) =>
  db.exercicios.find((e) => e.id === Number(id) && e.classroom_id === s.id) || recusar(404, 'Exercício não encontrado.')
function soProfessor() {
  if (eu().role !== 'TEACHER') recusar(403, 'Acesso restrito a professores.')
}

async function corrigir(ex, answer, language) {
  const c = ex.content || {}
  if (ex.type === 'code') {
    if (!c.test_cases?.length) return ['INCORRECT', '']
    const r = await testar({
      language: language || 'Python', code: answer.code || '', mode: c.mode, function_name: c.function_name,
      test_cases: c.test_cases,
    })
    const texto = r.results
      .map((t) => {
        const linha = `Teste ${t.index + 1}: ${t.passed ? 'PASS' : 'FAIL'} (esperado=${t.expected}, recebido=${t.received})`
        return !t.passed && t.error ? `${linha}\n  erro: ${t.error.split('\n').at(-1).slice(0, 200)}` : linha
      })
      .join('\n')
    return [r.passed === r.total ? 'CORRECT' : r.passed ? 'PARTIAL' : 'INCORRECT', texto]
  }
  if (ex.type === 'quiz') {
    const q = c.questions || []
    const certas = q.filter((p, i) => answer.answers?.[i] === p.correct_index).length
    return [
      q.length && certas === q.length ? 'CORRECT' : certas ? 'PARTIAL' : 'INCORRECT',
      `${certas} de ${q.length} respostas corretas.`,
    ]
  }
  const esperado = (c.expected_output || '').trim()
  const recebido = (answer.output || '').trim()
  return esperado && esperado === recebido
    ? ['CORRECT', recebido]
    : ['INCORRECT', `Esperado: ${esperado}\nRecebido: ${recebido}`]
}

// ---------- Estatísticas (espelha backend/app/routers/stats.py) ----------
const TIPO = { block: 'Blocos', quiz: 'Quiz', code: 'Código' }
const ate = (envios) => {
  const i = envios.findIndex((e) => e.status === 'CORRECT')
  return { i, lista: i >= 0 ? envios.slice(0, i + 1) : envios }
}

function agrupar(lista, chave) {
  const m = new Map()
  for (const x of lista) m.set(chave(x), [...(m.get(chave(x)) || []), x])
  return m
}

function estatisticas(u) {
  const envios = db.envios.filter((e) => e.user_id === u.id)
  const licoes = db.licoes.filter((l) => l.user_id === u.id)
  const xpDe = (l) => xpLicao(trilha(l.slug))
  const chaveDia = (d) => new Date(d).toLocaleDateString('sv-SE')

  const daily = Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (6 - i))
    const dia = chaveDia(d)
    const es = envios.filter((e) => chaveDia(e.created_at) === dia)
    const ls = licoes.filter((l) => chaveDia(l.completed_at) === dia)
    return {
      day: ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sab'][d.getDay()], date: dia,
      desafios: es.length + ls.length, xp: soma(es, (e) => e.xp_earned) + soma(ls, xpDe),
    }
  })

  const conta = (s) => envios.filter((e) => e.status === s).length
  const certosTipo = (t) =>
    envios.filter((e) => e.status === 'CORRECT' && db.exercicios.find((x) => x.id === e.exercise_id)?.type === t).length

  const porTipo = {}
  const difficulties = [...agrupar(envios, (e) => e.exercise_id)].map(([id, es]) => {
    const ex = db.exercicios.find((x) => x.id === id)
    const { i, lista } = ate(es)
    const wrong = lista.filter((e) => e.status !== 'CORRECT').length
    const solved = i >= 0
    const type = TIPO[ex?.type] ?? 'Código'
    porTipo[type] ??= [0, 0]
    porTipo[type][0] += lista.length
    porTipo[type][1] += solved ? 1 : 0
    const level = !solved
      ? wrong >= 2 ? 'CRÍTICO' : 'ATENÇÃO'
      : wrong >= 3 ? 'DIFÍCIL' : wrong >= 1 ? 'MODERADO' : 'TRANQUILO'
    return {
      exercise_id: id, title: ex?.title ?? `Exercício ${id}`, type, level, solved, wrong,
      classroom: db.salas.find((s) => s.id === ex?.classroom_id)?.name ?? '', attempts: lista.length,
      first_try: i === 0, attempts_to_solve: solved ? i + 1 : null, error_rate: pct(wrong, lista.length),
    }
  })
  const ordem = ['CRÍTICO', 'ATENÇÃO', 'DIFÍCIL', 'MODERADO', 'TRANQUILO']
  difficulties.sort((a, b) => ordem.indexOf(a.level) - ordem.indexOf(b.level) || b.wrong - a.wrong)

  const type_accuracy = Object.entries(porTipo).map(([name, [attempts, correct]]) => ({
    name, attempts, correct, accuracy: pct(correct, attempts),
  }))
  const resolvidos = difficulties.filter((d) => d.solved)
  const tracks = db.trilhas.map((t) => ({
    slug: t.slug, title: t.title.slice(0, 18), completed: feitas(u.id, t.slug).length, total: totalLicoes(t),
  }))

  const insights = []
  const dizer = (kind, text) => insights.push({ kind, text })
  if (!difficulties.length) {
    dizer('info', 'Ainda não há exercícios de sala resolvidos. Faça atividades para gerar o diagnóstico.')
  }
  for (const d of difficulties) {
    if (d.level === 'CRÍTICO') {
      dizer('critical', `Dificuldade séria em "${d.title}" (${d.type}): ${d.wrong} tentativas erradas e ainda não resolvido. Revise o conceito e peça ajuda ao professor.`)
    } else if (d.level === 'ATENÇÃO') {
      dizer('warn', `"${d.title}" (${d.type}) ainda não foi resolvido após ${d.attempts} tentativa(s). Releia o enunciado e teste com os exemplos.`)
    } else if (d.level === 'DIFÍCIL') {
      dizer('warn', `"${d.title}" exigiu ${d.attempts_to_solve} tentativas para ser resolvido. Vale revisar o tema antes de seguir.`)
    }
  }
  const comBase = type_accuracy.filter((t) => t.attempts >= 3).sort((a, b) => a.accuracy - b.accuracy)
  if (comBase.length >= 2) {
    const [pior, melhor] = [comBase[0], comBase.at(-1)]
    if (melhor.accuracy - pior.accuracy >= 20) {
      dizer('warn', `Maior dificuldade em exercícios de ${pior.name} (${pior.accuracy}% de acerto), contra ${melhor.accuracy}% em ${melhor.name}. Priorize praticar ${pior.name}.`)
    }
  }
  const primeira = pct(difficulties.filter((d) => d.first_try).length, difficulties.length)
  if (primeira && primeira < 40 && difficulties.length >= 3) {
    dizer('warn', `Só ${primeira}% dos exercícios foram resolvidos de primeira. Teste o código com os exemplos antes de enviar.`)
  }
  if (difficulties.length && difficulties.every((d) => d.level === 'TRANQUILO')) {
    dizer('good', 'Bom desempenho: todos os exercícios foram resolvidos de primeira.')
  }
  if (difficulties.length && soma(daily.slice(-3), (d) => d.desafios) === 0) {
    dizer('info', 'Nenhuma atividade nos últimos 3 dias. Retome para manter a sequência.')
  }
  const parada = tracks.find((t) => t.completed > 0 && t.completed < t.total)
  if (parada) dizer('info', `Trilha "${parada.title}" parada em ${parada.completed}/${parada.total} lições.`)

  return {
    total_submissions: envios.length + licoes.length,
    total_solved: conta('CORRECT'), total_correct: conta('CORRECT'), total_partial: conta('PARTIAL'),
    total_incorrect: conta('INCORRECT'), today_xp: daily[6].xp, daily,
    categories: [
      ...Object.entries(TIPO).map(([t, name]) => ({ name, value: certosTipo(t) })),
      { name: 'Lições', value: licoes.length },
    ],
    statuses: [
      { name: 'Corretos', value: conta('CORRECT') },
      { name: 'Parciais', value: conta('PARTIAL') },
      { name: 'Incorretos', value: conta('INCORRECT') },
    ],
    tracks, type_accuracy, difficulties, insights, first_try_pct: primeira,
    accuracy_pct: pct(resolvidos.length, soma(difficulties, (d) => d.attempts)),
    avg_attempts_to_solve: resolvidos.length
      ? Math.round((10 * soma(resolvidos, (d) => d.attempts_to_solve)) / resolvidos.length) / 10
      : 0,
  }
}

function progressoDaSala(s) {
  const nota = { CORRECT: 2, PARTIAL: 1, INCORRECT: 0 }
  const exs = db.exercicios.filter((e) => e.classroom_id === s.id)
  return membrosDe(s).map((m) => ({
    ...resumoPessoa(usuario(m.user_id)),
    exercises: exs.map((ex) => {
      const es = db.envios.filter((e) => e.exercise_id === ex.id && e.user_id === m.user_id)
      return {
        exercise_id: ex.id, exercise_title: ex.title, attempts: es.length, xp_earned: soma(es, (e) => e.xp_earned),
        best_status: es.length ? es.map((e) => e.status).sort((a, b) => nota[b] - nota[a])[0] : '-',
        last_attempt_at: es.at(-1)?.created_at ?? null,
      }
    }),
  }))
}

function diagnosticoDaSala(s) {
  const pessoas = membrosDe(s).map((m) => usuario(m.user_id))
  const alunos = new Map(pessoas.map((p) => [p.id, { user_id: p.id, username: p.username, wrong: 0, unsolved: [], attempted_any: false }]))
  const exercises = db.exercicios.filter((e) => e.classroom_id === s.id).map((ex) => {
    const r = { attempted: 0, solved: 0, first_try: 0, attempts: 0, wrong: 0, stuck_students: [] }
    for (const p of pessoas) {
      const es = db.envios.filter((e) => e.exercise_id === ex.id && e.user_id === p.id)
      if (!es.length) continue
      const { i, lista } = ate(es)
      const erradas = lista.filter((e) => e.status !== 'CORRECT').length
      const a = alunos.get(p.id)
      a.attempted_any = true
      a.wrong += erradas
      r.attempted++
      r.attempts += lista.length
      r.wrong += erradas
      if (i >= 0) {
        r.solved++
        if (i === 0) r.first_try++
      } else {
        r.stuck_students.push(p.username)
        a.unsolved.push(ex.title)
      }
    }
    const error_rate = pct(r.wrong, r.attempts)
    const level = !r.attempted ? 'SEM DADOS'
      : error_rate >= 60 || (r.attempted >= 2 && r.solved / r.attempted < 0.5) ? 'CRÍTICO'
        : error_rate >= 35 ? 'DIFÍCIL' : error_rate > 0 ? 'MODERADO' : 'TRANQUILO'
    return { exercise_id: ex.id, title: ex.title, type: TIPO[ex.type], students_total: pessoas.length, ...r, error_rate, level }
  })
  const ordem = ['CRÍTICO', 'DIFÍCIL', 'MODERADO', 'TRANQUILO', 'SEM DADOS']
  exercises.sort((a, b) => ordem.indexOf(a.level) - ordem.indexOf(b.level) || b.error_rate - a.error_rate)
  return {
    exercises,
    students: [...alunos.values()].sort((a, b) => b.unsolved.length - a.unsolved.length || b.wrong - a.wrong),
  }
}

// ---------- Rotas ----------
const CONVITE = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const rotas = [
  ['GET', '/auth/me', () => perfil(eu())],
  ['POST', '/auth/logout', () => reiniciar()],
  ['POST', '/demo/papel', (_, d) => { db.atual = d.role === 'TEACHER' ? PROFESSORA : ALUNA; return perfil(eu()) }],
  ['PATCH', '/auth/profile/theme', (_, d) => { eu().theme_preference = d.theme_preference; return perfil(eu()) }],
  ['PATCH', '/auth/profile/update', (_, d) => {
    if (d.password || (d.email && d.email !== eu().email)) {
      recusar(403, 'Na demonstração não há conta: e-mail e senha não podem ser alterados.')
    }
    if (d.username && db.usuarios.some((u) => u.username === d.username && u.id !== eu().id)) {
      recusar(409, 'Nome de usuário já está em uso.')
    }
    for (const c of ['username', 'full_name', 'avatar_seed', 'preferred_language']) if (d[c] != null) eu()[c] = d[c]
    return perfil(eu())
  }],

  ['GET', '/tracks', () => db.trilhas.map((t) => {
    const n = feitas(eu().id, t.slug).length
    const total = totalLicoes(t)
    return {
      slug: t.slug, title: t.title, difficulty: t.difficulty, lessons_count: total, completed_count: n,
      xp_total: t.xp_total, xp_earned: n * xpLicao(t), progress_pct: pct(n, total), order: t.order,
      is_unlocked: liberada(eu().id, t), is_completed: completa(eu().id, t),
    }
  })],
  ['POST', '/tracks', (_, d) => {
    soProfessor()
    const base = d.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'trilha'
    let slug = base
    for (let i = 2; db.trilhas.some((t) => t.slug === slug); i++) slug = `${base}-${i}`
    const t = {
      slug, title: d.title.trim(), difficulty: d.difficulty, xp_total: d.xp_total, is_default: false,
      order: Math.max(...db.trilhas.map((x) => x.order)) + 1, teacher_id: eu().id, lessons: d.lessons,
    }
    db.trilhas.push(t)
    return conteudo(t)
  }],
  ['DELETE', '/tracks/progress', () => { db.licoes = db.licoes.filter((l) => l.user_id !== eu().id) }],
  ['DELETE', '/tracks/:slug/progress', ({ slug }) => {
    trilha(slug)
    db.licoes = db.licoes.filter((l) => l.user_id !== eu().id || l.slug !== slug)
  }],
  ['GET', '/tracks/:slug/content', ({ slug }) => conteudo(trilha(slug))],
  ['GET', '/tracks/:slug/progress', ({ slug }) => {
    const t = trilha(slug)
    const f = feitas(eu().id, slug)
    const total = totalLicoes(t)
    let atual = total
    for (let i = total; i >= 1; i--) if (!f.includes(i)) atual = i
    return { track_slug: slug, completed_lessons: f, current_lesson: atual, is_completed: f.length >= total, progress_pct: pct(f.length, total) }
  }],
  ['POST', '/tracks/:slug/lessons/:id/complete', ({ slug, id }) => {
    const t = trilha(slug)
    const n = Number(id)
    if (!(n >= 1 && n <= totalLicoes(t))) recusar(400, 'Lição inválida.')
    if (!liberada(eu().id, t)) recusar(403, 'Trilha bloqueada. Conclua a trilha anterior primeiro.')
    const f = feitas(eu().id, slug)
    if (n > 1 && !f.includes(n - 1)) recusar(403, 'Lição bloqueada. Conclua a lição anterior primeiro.')
    const nova = !f.includes(n)
    if (nova) db.licoes.push({ user_id: eu().id, slug, lesson_id: n, completed_at: agora() })
    return {
      track_slug: slug, lesson_id: n, completed: true, xp_earned: nova ? xpLicao(t) : 0,
      track_completed: completa(eu().id, t), new_achievements: nova ? desbloquear(eu()) : [],
    }
  }],

  ['GET', '/ranking', () => db.usuarios
    .map((u) => ({ ...resumoPessoa(u), total_xp: xpTotal(u), level: computeLevel(xpTotal(u)), title: titulo(u.id) }))
    .sort((a, b) => b.total_xp - a.total_xp)
    .map((r, i) => ({ position: i + 1, ...r }))],
  ['GET', '/perfis/user/:id/public', ({ id }) => {
    const u = usuario(id) || recusar(404, 'Usuário não encontrado.')
    return {
      ...resumoPessoa(u), full_name: u.full_name, level: computeLevel(xpTotal(u)), total_xp: xpTotal(u),
      current_streak: u.streak_days, max_streak: u.max_streak, last_activity_date: u.ultima_atividade.slice(0, 10),
      member_since: u.created_at, title: titulo(u.id), unlocked_achievements: conquistasDe(u.id).length,
    }
  }],
  ['GET', '/stats/me', () => estatisticas(eu())],

  ['GET', '/achievements', () => db.conquistas],
  ['GET', '/achievements/me', () => { desbloquear(eu()); return conquistasDe(eu().id) }],
  ['GET', '/achievements/user/:id', ({ id }) => conquistasDe(Number(id))],
  ['POST', '/achievements', (_, d) => {
    soProfessor()
    const code = d.code || d.title.toLowerCase().replace(/[ -]/g, '_').slice(0, 80)
    if (db.conquistas.some((c) => c.code === code)) recusar(409, 'Já existe uma conquista com este código.')
    const c = { ...d, id: novoId(), code, title_name: d.title_name?.trim() || d.title.trim() }
    db.conquistas.push(c)
    return c
  }],
  ['DELETE', '/achievements/unequip', () => {
    for (const d of db.desbloqueadas) if (d.user_id === eu().id) d.is_equipped = false
  }],
  ['PATCH', '/achievements/:id/equip', ({ id }) => {
    const minhas = db.desbloqueadas.filter((d) => d.user_id === eu().id)
    const alvo = minhas.find((d) => d.achievement_id === Number(id)) || recusar(404, 'Você não desbloqueou esta conquista.')
    for (const d of minhas) d.is_equipped = d === alvo
    return { achievement_id: alvo.achievement_id, title_name: titulo(eu().id), is_equipped: true }
  }],
  ['PATCH', '/achievements/:id', ({ id }, d) => {
    soProfessor()
    const c = db.conquistas.find((x) => x.id === Number(id)) || recusar(404, 'Conquista não encontrada.')
    for (const [k, v] of Object.entries(d)) if (v != null && k !== 'code') c[k] = v
    return c
  }],
  ['DELETE', '/achievements/:id', ({ id }) => {
    soProfessor()
    db.desbloqueadas = db.desbloqueadas.filter((d) => d.achievement_id !== Number(id))
    db.conquistas = db.conquistas.filter((c) => c.id !== Number(id))
  }],

  ['GET', '/classrooms', () => db.salas
    .filter((s) => (eu().role === 'TEACHER' ? s.teacher_id === eu().id : ehMembro(s, eu().id)))
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .map(salaOut)],
  ['POST', '/classrooms', (_, d) => {
    soProfessor()
    const invite_code = Array.from({ length: 6 }, () => CONVITE[Math.floor(Math.random() * CONVITE.length)]).join('')
    const s = { id: novoId(), teacher_id: eu().id, name: d.name, description: d.description ?? null, invite_code, created_at: agora() }
    db.salas.push(s)
    return salaOut(s)
  }],
  ['POST', '/classrooms/join', (_, d) => {
    const s = db.salas.find((x) => x.invite_code === d.invite_code.trim().toUpperCase()) || recusar(404, 'Código de sala inválido.')
    if (s.teacher_id === eu().id) recusar(400, 'Você é o professor desta sala.')
    if (ehMembro(s, eu().id)) recusar(409, 'Você já está nesta sala.')
    db.membros.push({ classroom_id: s.id, user_id: eu().id, joined_at: agora() })
    return salaOut(s)
  }],
  ['GET', '/classrooms/:id', ({ id }) => salaOut(sala(id))],
  ['PATCH', '/classrooms/:id', ({ id }, d) => {
    const s = sala(id, { dono: true })
    if (d.name != null) s.name = d.name
    if (d.description != null) s.description = d.description
    return salaOut(s)
  }],
  ['DELETE', '/classrooms/:id', ({ id }) => {
    const s = sala(id, { dono: true })
    for (const t of ['membros', 'exercicios', 'envios']) db[t] = db[t].filter((x) => x.classroom_id !== s.id)
    db.salas = db.salas.filter((x) => x !== s)
  }],
  ['GET', '/classrooms/:id/members', ({ id }) => membrosDe(sala(id)).map((m) => ({ ...resumoPessoa(usuario(m.user_id)), joined_at: m.joined_at }))],
  ['GET', '/classrooms/:id/ranking', ({ id }) => {
    const s = sala(id)
    return membrosDe(s)
      .map((m) => usuario(m.user_id))
      .map((u) => ({
        ...resumoPessoa(u), total_xp: xpTotal(u), level: computeLevel(xpTotal(u)), title: titulo(u.id),
        classroom_xp: soma(db.envios.filter((e) => e.classroom_id === s.id && e.user_id === u.id), (e) => e.xp_earned),
      }))
      .sort((a, b) => b.classroom_xp - a.classroom_xp)
      .map((r, i) => ({ position: i + 1, ...r }))
  }],
  ['GET', '/classrooms/:id/progress', ({ id }) => progressoDaSala(sala(id, { dono: true }))],
  ['GET', '/classrooms/:id/difficulties', ({ id }) => diagnosticoDaSala(sala(id, { dono: true }))],
  ['GET', '/classrooms/:id/exercises', ({ id }) => {
    const s = sala(id)
    return db.exercicios.filter((e) => e.classroom_id === s.id).sort((a, b) => b.created_at.localeCompare(a.created_at))
  }],
  ['POST', '/classrooms/:id/exercises', ({ id }, d) => {
    const s = sala(id, { dono: true })
    const ex = { ...d, id: novoId(), classroom_id: s.id, teacher_id: eu().id, created_at: agora() }
    db.exercicios.push(ex)
    return ex
  }],
  ['GET', '/classrooms/:id/exercises/:ex', ({ id, ex }) => exercicioDa(sala(id), ex)],
  ['PATCH', '/classrooms/:id/exercises/:ex', ({ id, ex }, d) => {
    const e = exercicioDa(sala(id, { dono: true }), ex)
    for (const [k, v] of Object.entries(d)) if (v != null) e[k] = v
    return e
  }],
  ['DELETE', '/classrooms/:id/exercises/:ex', ({ id, ex }) => {
    const e = exercicioDa(sala(id, { dono: true }), ex)
    db.exercicios = db.exercicios.filter((x) => x !== e)
    db.envios = db.envios.filter((x) => x.exercise_id !== e.id)
  }],
  ['POST', '/classrooms/:id/exercises/:ex/submit', async ({ id, ex }, d) => {
    const s = sala(id)
    const e = exercicioDa(s, ex)
    const u = eu()
    if (e.teacher_id === u.id) recusar(403, 'Professores não podem submeter exercícios próprios.')
    const [status, output] = await corrigir(e, d.answer, d.language)
    const jaResolveu = db.envios.some((x) => x.exercise_id === e.id && x.user_id === u.id && x.status === 'CORRECT')
    const envio = {
      id: novoId(), exercise_id: e.id, user_id: u.id, classroom_id: s.id, status, answer: d.answer, output,
      xp_earned: status === 'CORRECT' && !jaResolveu ? e.content?.xp ?? 50 : 0, created_at: agora(),
    }
    db.envios.push(envio)
    return { ...envio, new_achievements: desbloquear(u) }
  }],

  ['GET', '/code/templates', (_, __, params) => Object.fromEntries(
    Object.keys(MODELOS).map((l) => [l, params?.mode === 'function'
      ? modeloFuncao(l, params.function_name, (params.params || '').split(',').map((p) => p.trim()).filter(Boolean))
      : MODELOS[l]]),
  )],
  ['POST', '/code/run', (_, d) => rodar(d.language, d.code, d.input || '')],
  ['POST', '/code/test', (_, d) => testar(d)],
].map(([metodo, modelo, tratar]) => ({ metodo, partes: modelo.split('/'), tratar }))

function casar(partes, caminho) {
  if (partes.length !== caminho.length) return null
  const p = {}
  return partes.every((parte, i) => {
    if (!parte.startsWith(':')) return parte === caminho[i]
    p[parte.slice(1)] = caminho[i]
    return true
  }) ? p : null
}

export async function adaptadorDemo(config) {
  const caminho = config.url.split('?')[0].split('/').map((s) => decodeURIComponent(s).normalize('NFC'))
  const metodo = (config.method || 'get').toUpperCase()
  const corpo = typeof config.data === 'string' && config.data ? JSON.parse(config.data) : config.data || {}

  const responder = (status, data) => ({ data, status, statusText: '', headers: {}, config, request: null })
  try {
    for (const r of rotas) {
      const params = r.metodo === metodo && casar(r.partes, caminho)
      if (params) {
        const dados = await r.tratar(params, corpo, config.params)
        // Cópia, para a tela nunca alterar os dados guardados.
        return responder(dados === undefined ? 204 : 200, dados === undefined ? null : structuredClone(dados))
      }
    }
    recusar(404, 'Recurso indisponível na demonstração.')
  } catch (e) {
    if (!(e instanceof Recusa)) throw e
    throw new AxiosError(e.message, 'ERR_DEMO', config, null, responder(e.status, { detail: e.message }))
  }
}
