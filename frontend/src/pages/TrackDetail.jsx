import { useEffect, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import Header from '../components/Header.jsx'
import BackButton from '../components/BackButton.jsx'
import { TRACKS_DATA } from '../data/tracksContent.js'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { CODE_EXAMPLES, getLangKey, getLangLabel } from '../data/codeExamples.js'
import api from '../api/client.js'
import { getErrorMessage } from '../api/client.js'

const BLOCK_TYPES = {
  print: { label: 'PRINT', color: 'border-neon-cyan/70 bg-neon-cyan/15 text-neon-cyan', params: [{ name: 'value', label: 'Texto', placeholder: 'Ex: Olá, {nome}!', type: 'text', default: '' }], help: 'Mostra um texto na tela. Use {nome_variavel} para inserir o valor de uma variável.' },
  variable: { label: 'VAR', color: 'border-neon-purple/70 bg-neon-purple/15 text-neon-purple', params: [{ name: 'name', label: 'Nome', placeholder: 'Ex: idade', type: 'text', default: '' }, { name: 'value', label: 'Valor', placeholder: 'Ex: 10', type: 'text', default: '' }], help: 'Cria uma variável com um nome é um valor (texto ou número).' },
  if: { label: 'SE', color: 'border-neon-yellow/70 bg-neon-yellow/15 text-neon-yellow', params: [{ name: 'variable', label: 'Variável', placeholder: 'Ex: senha', type: 'text', default: '' }, { name: 'operator', label: 'Operador', type: 'operator', default: '==' }, { name: 'compareValue', label: 'Comparar com', placeholder: 'Ex: ABRIR', type: 'text', default: '' }], help: 'Testa uma condição. Se verdadeira, executa o PRÓXIMO bloco. Se falsa, pula.' },
  loop: { label: 'LOOP', color: 'border-neon-pink/70 bg-neon-pink/15 text-neon-pink', params: [{ name: 'count', label: 'Vezes', placeholder: 'Ex: 5', type: 'text', default: '' }], help: 'Repete o PRÓXIMO bloco N vezes. O bloco abaixo será executado repetidamente.' },
  input: { label: 'LER', color: 'border-emerald-400/70 bg-emerald-400/15 text-emerald-300', params: [{ name: 'var', label: 'Nome', placeholder: 'Ex: nome', type: 'text', default: '' }], help: 'Le uma linha da entrada de teste e guarda em uma variável.' },
}

const OPERATORS = [
  { value: '==', label: 'igual a' },
  { value: '!=', label: 'diferente de' },
  { value: '>', label: 'maior que' },
  { value: '<', label: 'menor que' },
  { value: '>=', label: 'maior ou igual' },
  { value: '<=', label: 'menor ou igual' },
]

const SPEAKER_STYLES = {
  narrator: { label: '', color: 'text-slate-400', border: 'border-slate-600' },
  elder: { label: 'Anciao', color: 'text-neon-cyan', border: 'border-neon-cyan/40' },
  guardian: { label: 'Guardiao', color: 'text-neon-purple', border: 'border-neon-purple/40' },
  guard: { label: 'Guarda', color: 'text-neon-yellow', border: 'border-neon-yellow/40' },
  guide: { label: 'Guia', color: 'text-neon-green', border: 'border-neon-green/40' },
  master: { label: 'Mestre', color: 'text-neon-pink', border: 'border-neon-pink/40' },
  merchant: { label: 'Mercador', color: 'text-amber-300', border: 'border-amber-400/40' },
  dragon: { label: 'Pixelion', color: 'text-rose-400', border: 'border-rose-400/40' },
  archivist: { label: 'Arquivista', color: 'text-neon-cyan', border: 'border-neon-cyan/40' },
}

function evaluateConditionParts(leftVal, op, rightVal) {
  const leftNum = Number(leftVal)
  const rightNum = Number(rightVal)
  const bothNumeric = !isNaN(leftNum) && !isNaN(rightNum)
  const l = bothNumeric ? leftNum : leftVal
  const r = bothNumeric ? rightNum : rightVal
  switch (op) {
    case '==': return l === r
    case '!=': return l !== r
    case '>=': return l >= r
    case '<=': return l <= r
    case '>': return l > r
    case '<': return l < r
  }
  return false
}

function executeBlocks(blocks, testInput) {
  const variables = {}
  const output = []
  const inputLines = (testInput || '').split('\n')
  let inputIndex = 0

  function resolveVal(val) {
    const matches = val.match(/\{(\w+)\}/g)
    if (!matches) return val
    for (const m of matches) {
      const varName = m.slice(1, -1)
      val = val.replace(m, variables[varName] !== undefined ? String(variables[varName]) : '')
    }
    return val
  }

  function execBlock(block) {
    switch (block.typeId) {
      case 'print':
        output.push(resolveVal(block.params.value))
        break
      case 'variable': {
        const val = resolveVal(block.params.value)
        variables[block.params.name] = isNaN(Number(val)) ? val : Number(val)
        break
      }
      case 'input':
        variables[block.params.var] = inputLines[inputIndex] || ''
        inputIndex++
        break
    }
  }

  let i = 0
  while (i < blocks.length) {
    const block = blocks[i]
    switch (block.typeId) {
      case 'print':
      case 'variable':
      case 'input':
        execBlock(block)
        i++
        break
      case 'if': {
        const varName = block.params.variable
        const varVal = variables[varName] !== undefined ? String(variables[varName]) : ''
        const isTrue = evaluateConditionParts(varVal, block.params.operator || '==', block.params.compareValue)
        if (i + 1 < blocks.length) {
          if (isTrue) execBlock(blocks[i + 1])
          i += 2
        } else { i++ }
        break
      }
      case 'loop': {
        const count = parseInt(block.params.count) || 0
        if (i + 1 < blocks.length) {
          for (let iter = 0; iter < count; iter++) {
            execBlock(blocks[i + 1])
          }
          i += 2
        } else { i++ }
        break
      }
      default:
        i++
    }
  }
  return output.join('\n')
}

function validateRequiredBlocks(workspace, requiredBlocks) {
  const usedTypes = workspace.map((b) => b.typeId)
  const missing = requiredBlocks.filter((t) => !usedTypes.includes(t))
  if (missing.length > 0) {
    const labels = missing.map((t) => BLOCK_TYPES[t]?.label || t).join(', ')
    return { valid: false, message: `Blocos obrigatorios faltando: ${labels}. Você deve usar TODOS os blocos exigidos.` }
  }
  let expectedIdx = 0
  for (const type of usedTypes) {
    if (expectedIdx < requiredBlocks.length && type === requiredBlocks[expectedIdx]) {
      expectedIdx++
    }
  }
  if (expectedIdx < requiredBlocks.length) {
    const labels = requiredBlocks.map((t) => BLOCK_TYPES[t]?.label || t).join(' -> ')
    return { valid: false, message: `Ordem incorreta. Siga a sequência: ${labels}` }
  }
  return { valid: true }
}

let blockCounter = 0
function createBlock(typeId) {
  const type = BLOCK_TYPES[typeId]
  blockCounter++
  return {
    id: `blk_${blockCounter}`,
    typeId,
    params: type.params.reduce((acc, p) => { acc[p.name] = p.default; return acc }, {}),
  }
}

export default function TrackDetail() {
  const { trackId } = useParams()
  const navigate = useNavigate()
  const { push: pushToast } = useToast()
  const normalizeKey = (s) => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  const builtinKey = Object.keys(TRACKS_DATA).find((k) => normalizeKey(k) === normalizeKey(trackId))
  const builtinTrack = builtinKey ? TRACKS_DATA[builtinKey] : null
  const [dynamicTrack, setDynamicTrack] = useState(null)
  const track = builtinTrack ?? dynamicTrack
  const [currentLesson, setCurrentLesson] = useState(0)
  const [quizAnswers, setQuizAnswers] = useState({})
  const [quizSubmitted, setQuizSubmitted] = useState(false)
  const [completedLessons, setCompletedLessons] = useState(new Set())
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [practiceAttempted, setPracticeAttempted] = useState(() => sessionStorage.getItem(`bq_practice_${trackId}`) === '1')

  const [workspace, setWorkspace] = useState([])
  const [blockOutput, setBlockOutput] = useState('')
  const [blockResult, setBlockResult] = useState(null)
  const [blockRunning, setBlockRunning] = useState(false)

  const { user } = useAuth()
  const langKey = getLangKey(user?.preferred_language)
  const langLabel = getLangLabel(user?.preferred_language)

  const DIFF_COLORS = {
    INICIANTE: 'border-emerald-400 text-emerald-300',
    INTERMEDIARIO: 'border-amber-400 text-amber-300',
    AVANCADO: 'border-rose-400 text-rose-300',
  }

  const fetchProgress = async () => {
    try {
      const { data } = await api.get(`/tracks/${trackId}/progress`)
      setCompletedLessons(new Set(data.completed_lessons))
      if (data.current_lesson > 0 && data.current_lesson <= (track?.lessons?.length || 0)) {
        setCurrentLesson(data.current_lesson - 1)
      }
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      if (builtinTrack) {
        fetchProgress()
        return
      }
      try {
        const { data } = await api.get(`/tracks/${trackId}/content`)
        if (cancelled) return
        setDynamicTrack({
          title: data.title,
          difficulty: data.difficulty,
          chapter: 'Trilha Personalizada',
          diffColor: DIFF_COLORS[data.difficulty] || 'border-slate-400 text-slate-300',
          lessons: data.content,
        })
        try {
          const p = await api.get(`/tracks/${trackId}/progress`)
          if (cancelled) return
          const lessonCount = data.content.length || 0
          setCompletedLessons(new Set(p.data.completed_lessons))
          if (p.data.current_lesson > 0 && p.data.current_lesson <= lessonCount) {
            setCurrentLesson(p.data.current_lesson - 1)
          }
        } catch {
          /* progress indisponível */
        }
        setLoading(false)
      } catch (err) {
        if (cancelled) return
        setError(getErrorMessage(err))
        setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [trackId])

  const completeLesson = async (lessonId) => {
    if (completedLessons.has(lessonId)) return
    try {
      const { data } = await api.post(`/tracks/${trackId}/lessons/${lessonId}/complete`)
      setCompletedLessons(new Set([...completedLessons, lessonId]))
      if (Array.isArray(data.new_achievements)) {
        for (const ach of data.new_achievements) {
          pushToast({
            type: 'achievement',
            title: `Conquista desbloqueada: ${ach.title}`,
            description: ach.description,
          })
        }
      }
    } catch (err) {
      setError(getErrorMessage(err))
    }
  }

  const lesson = track?.lessons?.[currentLesson]
  const totalLessons = track?.lessons?.length ?? 0
  const progress = totalLessons > 0 ? Math.round((completedLessons.size / totalLessons) * 100) : 0

  const quizScore = lesson?.type === 'quiz' && quizSubmitted
    ? lesson.questions.reduce((acc, q, i) => acc + (quizAnswers[i] === q.correct ? 1 : 0), 0)
    : 0
  const allCorrect = lesson?.type === 'quiz' && quizSubmitted && quizScore === lesson.questions.length

  const canCompleteLesson = (l) => {
    if (!l) return false
    if (completedLessons.has(l.id)) return true
    if (l.type === 'quiz') return allCorrect
    if (l.type === 'interactive') return !!blockResult?.passed
    if (l.type === 'practice') return completedLessons.has(l.id)
    return true
  }

  useEffect(() => {
    if (allCorrect && lesson && !completedLessons.has(lesson.id)) {
      completeLesson(lesson.id)
    }
  }, [allCorrect])

  useEffect(() => {
    if (blockResult?.passed && lesson?.type === 'interactive' && !completedLessons.has(lesson.id)) {
      completeLesson(lesson.id)
    }
  }, [blockResult])

  const handleReset = async () => {
    try {
      await api.delete(`/tracks/${trackId}/progress`)
      sessionStorage.removeItem(`bq_practice_${trackId}`)
      setCompletedLessons(new Set())
      setCurrentLesson(0)
      setPracticeAttempted(false)
      setQuizSubmitted(false)
      setQuizAnswers({})
      setWorkspace([])
      setBlockOutput('')
      setBlockResult(null)
      setNotice('')
    } catch (err) {
      setError(getErrorMessage(err))
    }
  }

  if (loading) {
    return (
      <div className="bg-pixel-decor min-h-screen">
        <Header />
        <div className="relative z-10 flex min-h-[60vh] items-center justify-center">
          <p className="pixel-font text-sm text-neon-cyan animate-pulse">CARREGANDO...</p>
        </div>
      </div>
    )
  }

  if (!track) {
    return (
      <div className="bg-pixel-decor min-h-screen">
        <Header />
        <div className="relative z-10 flex min-h-[60vh] items-center justify-center">
          <div className="text-center">
            <p className="pixel-font text-sm text-neon-pink">Trilha não encontrada</p>
            <Link to="/trilhas" className="pixel-font mt-4 inline-block border-4 border-neon-cyan/60 px-4 py-2 text-[8px] text-neon-cyan">
              VOLTAR
            </Link>
          </div>
        </div>
      </div>
    )
  }

  if (!lesson) {
    return (
      <div className="bg-pixel-decor min-h-screen">
        <Header />
        <div className="relative z-10 flex min-h-[60vh] items-center justify-center">
          <div className="text-center">
            <p className="pixel-font text-sm text-neon-pink">Esta trilha ainda não possui lições</p>
            <Link to="/trilhas" className="pixel-font mt-4 inline-block border-4 border-neon-cyan/60 px-4 py-2 text-[8px] text-neon-cyan">
              VOLTAR
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const codeExample = lesson ? CODE_EXAMPLES[`${builtinKey || trackId}-${lesson.id}`] : null

  const addBlock = (typeId) => {
    setWorkspace([...workspace, createBlock(typeId)])
    setBlockOutput('')
    setBlockResult(null)
  }

  const removeBlock = (blockId) => {
    setWorkspace(workspace.filter((b) => b.id !== blockId))
    setBlockOutput('')
    setBlockResult(null)
  }

  const updateParam = (blockId, paramName, value) => {
    setWorkspace(workspace.map((b) => b.id === blockId ? { ...b, params: { ...b.params, [paramName]: value } } : b))
    setBlockOutput('')
    setBlockResult(null)
  }

  const moveBlock = (index, dir) => {
    const newIndex = index + dir
    if (newIndex < 0 || newIndex >= workspace.length) return
    const arr = [...workspace]
    const tmp = arr[index]
    arr[index] = arr[newIndex]
    arr[newIndex] = tmp
    setWorkspace(arr)
    setBlockOutput('')
    setBlockResult(null)
  }

  const handleBlockRun = () => {
    if (!lesson.challenge) return
    setBlockRunning(true)
    setBlockOutput('Executando...')
    setBlockResult(null)

    setTimeout(() => {
      const requiredBlocks = lesson.challenge.expectedBlocks || []
      const validation = validateRequiredBlocks(workspace, requiredBlocks)
      if (!validation.valid) {
        setBlockOutput('Validação falhou')
        setBlockResult({ passed: false, message: validation.message, expected: lesson.challenge.expectedOutput, received: '' })
        setBlockRunning(false)
        return
      }
      const result = executeBlocks(workspace, lesson.challenge.testInput)
      setBlockOutput(result || 'Sem saída')
      const passed = result.trim() === lesson.challenge.expectedOutput.trim()
      setBlockResult({ passed, message: passed ? 'Sucesso! Os blocos estão corretos.' : 'Saída incorreta. Tente novamente.', expected: lesson.challenge.expectedOutput, received: result })
      setBlockRunning(false)
    }, 600)
  }

  const handleNext = () => {
    if (!canCompleteLesson(lesson)) {
      setNotice(lesson.type === 'quiz'
        ? 'Responda todas as perguntas corretamente antes de avançar.'
        : 'Execute os blocos e acerte a saída esperada antes de avançar.')
      return
    }
    setNotice('')
    completeLesson(lesson.id)
    setQuizSubmitted(false)
    setQuizAnswers({})
    setWorkspace([])
    setBlockOutput('')
    setBlockResult(null)
    if (currentLesson < totalLessons - 1) setCurrentLesson(currentLesson + 1)
  }

  const handlePrev = () => {
    setNotice('')
    setQuizSubmitted(false)
    setQuizAnswers({})
    setWorkspace([])
    setBlockOutput('')
    setBlockResult(null)
    if (currentLesson > 0) setCurrentLesson(currentLesson - 1)
  }

  return (
    <div className="bg-pixel-decor min-h-screen">
      <Header />

      <div className="relative z-10 mx-auto max-w-5xl px-4 py-6">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BackButton to="/trilhas" />
            <div className="flex flex-col gap-1">
              <span className="pixel-font text-[8px] text-neon-purple">{track.chapter}</span>
              <div className="flex items-center gap-2">
                <h1 className="pixel-font text-sm text-neon-cyan [text-shadow:3px_3px_0_rgba(0,0,0,0.8)]">{track.title}</h1>
                <span className={`pixel-font border-2 px-2 py-1 text-[7px] ${track.diffColor}`}>{track.difficulty}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mb-6 border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 p-4 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]">
          <div className="mb-2 flex items-center justify-between">
            <span className="pixel-font text-[9px] text-slate-400 light:text-slate-600">PROGRESSO</span>
            <div className="flex items-center gap-3">
              {completedLessons.size > 0 && (
                <button type="button" onClick={handleReset}
                  className="pixel-font border-2 border-rose-500/60 px-2 py-1 text-[7px] text-rose-400 light:text-rose-600 hover:bg-rose-500 hover:text-white">
                  ZERAR
                </button>
              )}
              <span className="pixel-font text-[9px] text-neon-cyan">{progress}%</span>
            </div>
          </div>
          <div className="h-3 border-2 border-slate-600 light:border-slate-300 bg-panel-dark light:bg-slate-100">
            <div className="h-full bg-neon-cyan transition-all duration-300" style={{ width: `${progress}%` }} />
          </div>
          <div className="mt-2 text-[10px] text-slate-500 light:text-slate-500">Lição {currentLesson + 1} de {totalLessons}</div>
        </div>

        <div className="mb-6 flex flex-wrap gap-2">
          {track.lessons.map((l, i) => {
            const isLocked = i > 0 && !completedLessons.has(track.lessons[i - 1].id) && !completedLessons.has(l.id)
            return (
              <button key={l.id} type="button"
                onClick={() => { if (!isLocked) { setCurrentLesson(i); setQuizSubmitted(false); setQuizAnswers({}); setWorkspace([]); setBlockOutput(''); setBlockResult(null); setNotice('') } }}
                disabled={isLocked}
                className={`pixel-font flex h-8 w-8 items-center justify-center border-2 text-[8px] transition ${
                  i === currentLesson ? 'border-neon-cyan bg-slate-800 light:bg-slate-200 text-neon-cyan'
                  : completedLessons.has(l.id) ? 'border-neon-green/60 bg-neon-green/10 text-neon-green'
                  : isLocked ? 'border-slate-700 light:border-slate-400 bg-slate-900 light:bg-slate-300 text-slate-600 light:text-slate-400 cursor-not-allowed'
                  : 'border-slate-600 light:border-slate-300 bg-panel-dark light:bg-slate-100 text-slate-500 light:text-slate-500 hover:text-white light:hover:text-slate-900'
                }`}>
                {isLocked ? '~' : l.type === 'story' ? 'S' : l.type === 'quiz' ? 'Q' : l.type === 'interactive' ? 'B' : 'P'}
              </button>
            )
          })}
        </div>

        <div className="border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 p-8 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]">
          <div className="mb-6 flex items-center gap-2">
            <span className={`pixel-font border-2 px-2 py-1 text-[7px] ${
              lesson.type === 'story' ? 'border-neon-cyan/60 text-neon-cyan' :
              lesson.type === 'quiz' ? 'border-neon-yellow/60 text-neon-yellow' :
              lesson.type === 'interactive' ? 'border-neon-pink/60 text-neon-pink' :
              'border-neon-purple/60 text-neon-purple'
            }`}>
              {lesson.type === 'story' ? 'HISTORIA' : lesson.type === 'quiz' ? 'QUIZ' : lesson.type === 'interactive' ? 'BLOCOS' : 'PRÁTICA'}
            </span>
            <h2 className="pixel-font text-[12px] text-white light:text-slate-900 [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">{lesson.title}</h2>
          </div>

          {(lesson.type === 'story' || lesson.type === 'interactive' || lesson.type === 'quiz' || lesson.type === 'practice') && lesson.narrative && (
            <div className="mb-8 space-y-4">
              {lesson.narrative.map((line, i) => {
                const style = SPEAKER_STYLES[line.speaker] || SPEAKER_STYLES.narrator
                return (
                  <div key={i} className={`border-l-4 ${style.border} pl-4`}>
                    {style.label && (
                      <span className={`pixel-font text-[8px] ${style.color}`}>{style.label}: </span>
                    )}
                    <span className={`text-sm leading-relaxed ${line.speaker === 'narrator' ? 'text-slate-400 light:text-slate-600 italic' : style.color}`}>{line.text}</span>
                  </div>
                )
              })}
            </div>
          )}

          {lesson.type === 'story' && lesson.concept && (
            <div className="border-4 border-neon-cyan/30 bg-panel-dark light:bg-slate-100 p-6">
              <h3 className="pixel-font mb-3 text-[10px] text-neon-cyan [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">{lesson.concept.title}</h3>
              <p className="text-sm leading-relaxed text-slate-300 light:text-slate-700">{lesson.concept.text}</p>
            </div>
          )}

          {codeExample && (
            <div className="mt-6 border-4 border-neon-green/30 bg-panel-dark light:bg-slate-100 p-6">
              <div className="mb-4 flex items-center gap-3">
                <h3 className="pixel-font text-[10px] text-neon-green [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">
                  {codeExample.title}
                </h3>
                <span className="pixel-font border-2 border-neon-cyan/60 bg-panel light:bg-slate-200 px-2 py-1 text-[7px] text-neon-cyan">
                  {langLabel}
                </span>
              </div>
              <div className="space-y-3">
                {codeExample.lines.map((line, i) => (
                  <div key={i} className="border-l-4 border-slate-600 light:border-slate-300 pl-4">
                    {line.label && (
                      <span className="pixel-font mb-1 inline-block border-2 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 px-2 py-1 text-[7px] text-neon-yellow">
                        {line.label}
                      </span>
                    )}
                    {line.code[langKey] ? (
                      <pre className="mt-1 overflow-x-auto whitespace-pre-wrap font-mono text-xs text-neon-cyan">
                        {line.code[langKey]}
                      </pre>
                    ) : null}
                    {line.explain && (
                      <p className="mt-1 text-xs leading-relaxed text-slate-400 light:text-slate-600">{line.explain}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {lesson.type === 'interactive' && lesson.challenge && (
            <div className="space-y-6">
              <div className="border-4 border-neon-pink/30 bg-panel-dark light:bg-slate-100 p-4">
                <h3 className="pixel-font mb-2 text-[10px] text-neon-pink [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">DESAFIO</h3>
                <p className="text-sm text-slate-300 light:text-slate-700">{lesson.challenge.description}</p>
                {lesson.challenge.testInput && (
                  <p className="mt-2 text-xs text-slate-500 light:text-slate-500">Entrada de teste: <span className="text-neon-cyan">{lesson.challenge.testInput}</span></p>
                )}
                <p className="mt-1 text-xs text-slate-500 light:text-slate-500">Saída esperada: <span className="text-neon-green">{lesson.challenge.expectedOutput}</span></p>
                {lesson.challenge.expectedBlocks && (
                  <div className="mt-3 border-2 border-neon-pink/40 bg-neon-pink/5 p-2">
                    <span className="text-[8px] font-bold uppercase text-neon-pink">Blocos obrigatorios</span>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {lesson.challenge.expectedBlocks.map((t) => (
                        <span key={t} className={`pixel-font border-2 px-2 py-1 text-[7px] ${BLOCK_TYPES[t]?.color || ''}`}>
                          {BLOCK_TYPES[t]?.label || t}
                        </span>
                      ))}
                    </div>
                    <p className="mt-2 text-[9px] text-slate-500 light:text-slate-500">
                      Use todos os blocos acima na ordem correta. Não basta apenas imprimir o resultado.
                    </p>
                  </div>
                )}
              </div>

              <div className="border-4 border-neon-yellow/30 bg-panel-dark light:bg-slate-100 p-4">
                <h3 className="pixel-font mb-3 text-[8px] text-neon-yellow [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">COMO USAR OS BLOCOS</h3>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {Object.values(BLOCK_TYPES).map((type) => (
                    <div key={type.label} className={`border-2 p-2 ${type.color}`}>
                      <span className="pixel-font text-[7px]">{type.label}</span>
                      <p className="mt-1 text-[10px] leading-relaxed text-slate-300 light:text-slate-700">{type.help}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-3 border-2 border-neon-cyan/30 bg-panel light:bg-slate-200 p-2">
                  <span className="pixel-font text-[7px] text-neon-cyan">COMO USAR VARIAVEIS</span>
                  <p className="mt-1 text-[10px] leading-relaxed text-slate-300 light:text-slate-700">
                    No bloco PRINT, clique no nome da variável abaixo do bloco para inseri-la automaticamente no texto.
                    Você também pode digitar <span className="text-neon-green">{'{nome}'}</span> manualmente.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="sm:col-span-1">
                  <h4 className="pixel-font mb-3 text-[8px] text-neon-purple">BLOCOS</h4>
                  <div className="space-y-2">
                    {Object.entries(BLOCK_TYPES).map(([id, type]) => (
                      <button key={id} type="button" onClick={() => addBlock(id)}
                        className={`pixel-font flex w-full items-center justify-between border-4 px-3 py-3 text-[8px] shadow-[0_4px_0_0_rgba(0,0,0,0.5)] transition hover:-translate-y-[1px] active:translate-y-[2px] active:shadow-[0_2px_0_0_rgba(0,0,0,0.5)] ${type.color}`}>
                        <span>{type.label}</span>
                        <span className="text-[12px]">+</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <div className="mb-2 flex items-center justify-between">
                    <h4 className="pixel-font text-[8px] text-neon-cyan">MONTAGEM</h4>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => { setWorkspace([]); setBlockOutput(''); setBlockResult(null) }}
                        className="pixel-font border-2 border-rose-500/60 px-2 py-1 text-[7px] text-rose-400 light:text-rose-600 hover:bg-rose-500 hover:text-white">
                        LIMPAR
                      </button>
                      <button type="button" onClick={handleBlockRun} disabled={blockRunning || workspace.length === 0}
                        className="pixel-font border-4 border-neon-purple/70 bg-neon-purple px-4 py-2 text-[8px] text-white shadow-[0_4px_0_0_rgba(0,0,0,0.6)] hover:brightness-110 active:translate-y-[2px] disabled:opacity-50">
                        {blockRunning ? '...' : 'EXECUTAR'}
                      </button>
                    </div>
                  </div>

                  <div className="min-h-[200px] space-y-2">
                    {workspace.length === 0 ? (
                      <div className="flex h-[180px] items-center justify-center border-2 border-dashed border-slate-700 light:border-slate-300">
                        <p className="pixel-font text-[8px] text-slate-600 light:text-slate-400">Adicione blocos</p>
                      </div>
                    ) : (
                      workspace.map((block, index) => {
                        const type = BLOCK_TYPES[block.typeId]
                        const isControlBlock = block.typeId === 'if' || block.typeId === 'loop'
                        const hasNext = index < workspace.length - 1
                        const definedVars = workspace
                          .filter((b) => (b.typeId === 'input' && b.params.var) || (b.typeId === 'variable' && b.params.name))
                          .map((b) => b.typeId === 'input' ? b.params.var : b.params.name)
                        return (
                          <div key={block.id}>
                            <div className={`border-4 p-2 shadow-[4px_4px_0_0_rgba(0,0,0,0.5)] ${type.color}`}>
                              <div className="mb-2 flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <span className="pixel-font text-[7px] opacity-60">{String(index + 1).padStart(2, '0')}</span>
                                  <span className="pixel-font text-[8px]">{type.label}</span>
                                  {isControlBlock && hasNext && (
                                    <span className="text-[6px] opacity-50">{block.typeId === 'if' ? 'controla próximo' : 'repete próximo'}</span>
                                  )}
                                </div>
                                <div className="flex gap-1">
                                  <button type="button" onClick={() => moveBlock(index, -1)} disabled={index === 0} className="border border-slate-600 light:border-slate-300 px-1 text-[7px] disabled:opacity-30">C</button>
                                  <button type="button" onClick={() => moveBlock(index, 1)} disabled={index === workspace.length - 1} className="border border-slate-600 light:border-slate-300 px-1 text-[7px] disabled:opacity-30">B</button>
                                  <button type="button" onClick={() => removeBlock(block.id)} className="border border-rose-500/60 px-1 text-[7px] text-rose-400 light:text-rose-600">X</button>
                                </div>
                              </div>
                              <div className="flex flex-wrap items-end gap-2">
                                {type.params.map((param) => {
                                  if (param.type === 'operator') {
                                    return (
                                      <div key={param.name} className="flex flex-col">
                                        <label className="text-[7px] text-slate-500 light:text-slate-500">{param.label}</label>
                                        <div className="mt-1 flex flex-wrap gap-1">
                                          {OPERATORS.map((op) => (
                                            <button key={op.value} type="button" onClick={() => updateParam(block.id, param.name, op.value)}
                                              className={`pixel-font border-2 px-1.5 py-0.5 text-[7px] transition ${
                                                block.params[param.name] === op.value
                                                  ? 'border-neon-yellow bg-neon-yellow/30 text-neon-yellow'
                                                  : 'border-slate-600 light:border-slate-300 text-slate-400 light:text-slate-600 hover:border-neon-yellow/50'
                                              }`} title={op.label}>
                                              {op.value}
                                            </button>
                                          ))}
                                        </div>
                                      </div>
                                    )
                                  }
                                  return (
                                    <div key={param.name} className="flex flex-col">
                                      <label className="text-[7px] text-slate-500 light:text-slate-500">{param.label}</label>
                                      <input type="text" value={block.params[param.name]} onChange={(e) => updateParam(block.id, param.name, e.target.value)}
                                        placeholder={param.placeholder}
                                        className="border-2 border-slate-600 light:border-slate-300 bg-panel-dark light:bg-slate-100 px-2 py-1 text-[10px] text-white light:text-slate-900 outline-none focus:border-neon-cyan w-32 placeholder:text-slate-600 light:placeholder:text-slate-400" />
                                    </div>
                                  )
                                })}
                              </div>
                              {block.typeId === 'print' && definedVars.length > 0 && (
                                <div className="mt-1 flex flex-wrap items-center gap-1">
                                  <span className="text-[6px] text-slate-500 light:text-slate-500">Inserir:</span>
                                  {definedVars.map((v) => (
                                    <button key={v} type="button"
                                      onClick={() => updateParam(block.id, 'value', (block.params.value || '') + `{${v}}`)}
                                      className="pixel-font border border-neon-purple/40 px-1 py-0.5 text-[6px] text-neon-purple hover:bg-neon-purple hover:text-white">
                                      {v}
                                    </button>
                                  ))}
                                </div>
                              )}
                            </div>
                            {isControlBlock && hasNext && (
                              <div className="flex justify-center py-0.5">
                                <div className={`h-3 w-0.5 ${block.typeId === 'if' ? 'bg-neon-yellow/50' : 'bg-neon-pink/50'}`} />
                              </div>
                            )}
                          </div>
                        )
                      })
                    )}
                  </div>

                  {blockOutput && (
                    <div className="mt-4 border-2 border-slate-700 light:border-slate-300 bg-panel-dark light:bg-slate-100 p-3">
                      <span className="text-[8px] font-bold uppercase text-slate-500 light:text-slate-500">Saída</span>
                      <pre className="mt-1 text-xs text-slate-300 light:text-slate-700 whitespace-pre-wrap">{blockOutput}</pre>
                    </div>
                  )}

                  {blockResult && (
                    <div className={`mt-4 border-4 p-4 ${blockResult.passed ? 'border-neon-green/60 bg-neon-green/10' : 'border-rose-500/60 bg-rose-500/10'}`}>
                      <div className="flex items-center gap-2">
                        <span className={`h-3 w-3 ${blockResult.passed ? 'bg-neon-green' : 'bg-rose-500'}`} />
                        <span className={`pixel-font text-[9px] ${blockResult.passed ? 'text-neon-green' : 'text-rose-400 light:text-rose-600'}`}>{blockResult.passed ? 'SUCESSO' : 'FALHOU'}</span>
                      </div>
                      <p className="mt-2 text-xs text-slate-300 light:text-slate-700">{blockResult.message}</p>
                      {!blockResult.passed && (
                        <div className="mt-3 grid grid-cols-2 gap-2">
                          <div className="border-2 border-slate-700 light:border-slate-300 bg-panel-dark light:bg-slate-100 p-2">
                            <span className="text-[7px] text-slate-500 light:text-slate-500">Esperado</span>
                            <pre className="mt-1 text-[10px] text-neon-green">{blockResult.expected}</pre>
                          </div>
                          <div className="border-2 border-slate-700 light:border-slate-300 bg-panel-dark light:bg-slate-100 p-2">
                            <span className="text-[7px] text-slate-500 light:text-slate-500">Recebido</span>
                            <pre className="mt-1 text-[10px] text-rose-400 light:text-rose-600">{blockResult.received}</pre>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {lesson.type === 'quiz' && (
            <div className="space-y-6">
              {lesson.questions.map((q, qIdx) => (
                <div key={qIdx} className="border-2 border-slate-700 light:border-slate-300 bg-panel-dark light:bg-slate-100 p-4">
                  <p className="pixel-font mb-4 text-[10px] text-white light:text-slate-900 leading-relaxed">{qIdx + 1}. {q.question}</p>
                  <div className="space-y-2">
                    {q.options.map((opt, optIdx) => {
                      const isSelected = quizAnswers[qIdx] === optIdx
                      const isCorrect = optIdx === q.correct
                      const showResult = quizSubmitted
                      return (
                        <button key={optIdx} type="button" onClick={() => !quizSubmitted && setQuizAnswers({ ...quizAnswers, [qIdx]: optIdx })} disabled={quizSubmitted}
                          className={`flex w-full items-center gap-3 border-2 px-4 py-3 text-left text-xs transition ${
                            showResult && isCorrect ? 'border-neon-green/60 bg-neon-green/10 text-neon-green'
                            : showResult && isSelected && !isCorrect ? 'border-rose-500/60 bg-rose-500/10 text-rose-400 light:text-rose-600'
                            : isSelected ? 'border-neon-cyan/60 bg-slate-800 light:bg-slate-200 text-neon-cyan'
                            : 'border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 text-slate-400 light:text-slate-600 hover:border-slate-400 light:hover:border-slate-500 hover:text-white light:hover:text-slate-900'
                          }`}>
                          <span className={`h-3 w-3 shrink-0 ${showResult && isCorrect ? 'bg-neon-green' : showResult && isSelected && !isCorrect ? 'bg-rose-500' : isSelected ? 'bg-neon-cyan' : 'bg-slate-600 light:bg-slate-400'}`} />
                          {opt}
                        </button>
                      )
                    })}
                  </div>
                  {quizSubmitted && (
                    <p className="mt-3 text-xs text-slate-400 light:text-slate-600">{q.feedback}</p>
                  )}
                </div>
              ))}

              {!quizSubmitted ? (
                <button type="button" onClick={() => setQuizSubmitted(true)} disabled={Object.keys(quizAnswers).length < lesson.questions.length}
                  className="pixel-font border-4 border-neon-yellow/70 bg-neon-yellow px-6 py-3 text-[10px] text-slate-950 shadow-[0_4px_0_0_rgba(0,0,0,0.6)] hover:brightness-110 active:translate-y-[2px] disabled:opacity-50">
                  VERIFICAR
                </button>
              ) : (
                <div className={`border-4 p-4 ${allCorrect ? 'border-neon-green/60 bg-neon-green/10' : 'border-rose-500/60 bg-rose-500/10'}`}>
                  <div className="flex items-center gap-3">
                    <span className={`h-4 w-4 ${allCorrect ? 'bg-neon-green' : 'bg-rose-500'}`} />
                    <span className={`pixel-font text-[10px] ${allCorrect ? 'text-neon-green' : 'text-rose-400 light:text-rose-600'}`}>{allCorrect ? 'TODAS CORRETAS' : `${quizScore} DE ${lesson.questions.length}`}</span>
                  </div>
                  <p className="mt-2 text-xs text-slate-300 light:text-slate-700">{allCorrect ? 'Você dominou este topico!' : 'Revise e tente novamente.'}</p>
                  {!allCorrect && (
                    <button type="button" onClick={() => { setQuizSubmitted(false); setQuizAnswers({}) }}
                      className="pixel-font mt-3 border-2 border-neon-yellow/60 px-3 py-1.5 text-[8px] text-neon-yellow hover:bg-neon-yellow hover:text-slate-950 active:translate-y-[1px]">
                      TENTAR NOVAMENTE
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {lesson.type === 'practice' && (
            <div className="space-y-6">
              <div className="border-4 border-neon-purple/30 bg-panel-dark light:bg-slate-100 p-4">
                <h3 className="pixel-font mb-2 text-[10px] text-neon-purple [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">MISSÃO</h3>
                <p className="text-sm text-slate-300 light:text-slate-700">{lesson.description}</p>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <button type="button" onClick={() => { sessionStorage.setItem(`bq_practice_${trackId}`, '1'); setPracticeAttempted(true); navigate(`${lesson.exerciseRoute}?track=${trackId}&lesson=${lesson.id}`) }}
                  className="pixel-font border-4 border-neon-cyan/60 bg-panel-dark light:bg-slate-100 px-4 py-6 text-center text-[10px] text-neon-cyan shadow-[4px_4px_0_0_rgba(0,0,0,0.6)] hover:bg-neon-cyan hover:text-slate-950 active:translate-y-[2px]">
                  EXERCÍCIO DE CÓDIGO
                  <p className="mt-2 text-[7px] opacity-70">Escreva na sua linguagem</p>
                </button>
                {lesson.blockRoute && (
                  <button type="button" onClick={() => { sessionStorage.setItem(`bq_practice_${trackId}`, '1'); setPracticeAttempted(true); navigate(`${lesson.blockRoute}?track=${trackId}&lesson=${lesson.id}`) }}
                    className="pixel-font border-4 border-neon-pink/60 bg-panel-dark light:bg-slate-100 px-4 py-6 text-center text-[10px] text-neon-pink shadow-[4px_4px_0_0_rgba(0,0,0,0.6)] hover:bg-neon-pink hover:text-slate-950 active:translate-y-[2px]">
                    EXERCÍCIO DE BLOCOS
                    <p className="mt-2 text-[7px] opacity-70">Interligue comandos visuais</p>
                  </button>
                )}
              </div>
              {!completedLessons.has(lesson.id) && (
                <p className="pixel-font text-[7px] leading-relaxed text-slate-500 light:text-slate-600">
                  {practiceAttempted
                    ? 'Você abriu o exercício, mas ainda não passou nos testes. Volte e acerte todos para concluir a missão.'
                    : 'Abra um dos exercícios acima e passe em todos os testes para concluir a missão.'}
                </p>
              )}
            </div>
          )}
        </div>

        {!canCompleteLesson(lesson) && (
          <div className="mt-4 border-4 border-rose-500/60 bg-rose-500/10 p-3 shadow-[0_4px_0_0_rgba(0,0,0,0.6)]">
            <p className="pixel-font text-[8px] leading-relaxed text-rose-400 light:text-rose-600">
              {lesson.type === 'quiz'
                ? 'LEIA ATENTAMENTE: você ainda não acertou todas as perguntas do quiz. Corrija as respostas e clique em VERIFICAR antes de avançar.'
                : lesson.type === 'interactive'
                ? 'LEIA ATENTAMENTE: você ainda não acertou o desafio de blocos. Monte os blocos, clique em EXECUTAR e acerte a saída esperada antes de avançar.'
                : lesson.type === 'practice'
                ? 'LEIA ATENTAMENTE: você ainda não passou em todos os testes da missão. Abra o exercício, acerte os 3 testes e a lição será concluída automaticamente.'
                : 'Conclua a atividade para avançar.'}
            </p>
          </div>
        )}

        <div className="mt-6 flex items-center justify-between">
          <button type="button" onClick={handlePrev} disabled={currentLesson === 0}
            className="pixel-font border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 px-4 py-2 text-[8px] text-slate-400 light:text-slate-600 shadow-[0_4px_0_0_rgba(0,0,0,0.6)] hover:border-slate-400 light:hover:border-slate-500 hover:text-white light:hover:text-slate-900 active:translate-y-[2px] disabled:opacity-40">
            ANTERIOR
          </button>
          <span className="pixel-font text-[8px] text-slate-500 light:text-slate-500">{currentLesson + 1} / {totalLessons}</span>
          {currentLesson < totalLessons - 1 ? (
            <button type="button" onClick={handleNext} disabled={!canCompleteLesson(lesson)}
              title={canCompleteLesson(lesson) ? '' : 'Conclua a atividade corretamente para avançar'}
              className="pixel-font border-4 border-neon-purple/70 bg-neon-purple px-4 py-2 text-[8px] text-white shadow-[0_4px_0_0_rgba(0,0,0,0.6)] hover:brightness-110 active:translate-y-[2px] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:brightness-100 disabled:active:translate-y-0">
              PRÓXIMO
            </button>
          ) : (
            <button type="button" onClick={() => { if (canCompleteLesson(lesson)) { completeLesson(lesson.id); navigate('/trilhas') } else { handleNext() } }}
              disabled={!canCompleteLesson(lesson)}
              title={canCompleteLesson(lesson) ? '' : 'Conclua a atividade corretamente para finalizar'}
              className="pixel-font border-4 border-neon-green/70 bg-neon-green px-4 py-2 text-[8px] text-slate-950 shadow-[0_4px_0_0_rgba(0,0,0,0.6)] hover:brightness-110 active:translate-y-[2px] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:brightness-100 disabled:active:translate-y-0">
              CONCLUIR
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
