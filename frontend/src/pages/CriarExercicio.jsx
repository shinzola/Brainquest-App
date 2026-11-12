import { useEffect, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import Header from '../components/Header.jsx'
import BackButton from '../components/BackButton.jsx'
import Button from '../components/Button.jsx'
import InputField from '../components/InputField.jsx'
import Alert from '../components/Alert.jsx'
import { getErrorMessage } from '../api/client.js'
import api from '../api/client.js'

const EXERCISE_TYPES = [
  { value: 'quiz', label: 'Quiz', desc: 'Múltipla escolha', color: 'neon-yellow' },
  { value: 'code', label: 'Código', desc: 'Com compilador', color: 'neon-cyan' },
  { value: 'block', label: 'Blocos', desc: 'Arrastar blocos', color: 'neon-green' },
]

const LANGUAGES = ['Python', 'Java', 'JavaScript', 'C']

const ALL_BLOCKS = [
  { id: 'PRINT', label: 'Imprimir' },
  { id: 'VAR', label: 'Variável' },
  { id: 'SE', label: 'Condicional' },
  { id: 'LOOP', label: 'Repetição' },
  { id: 'LER', label: 'Ler entrada' },
]

const BORDER_MAP = {
  'neon-yellow': 'border-neon-yellow/70',
  'neon-cyan': 'border-neon-cyan/70',
  'neon-green': 'border-neon-green/70',
}

const TEXT_MAP = {
  'neon-yellow': 'text-neon-yellow',
  'neon-cyan': 'text-neon-cyan',
  'neon-green': 'text-neon-green',
}

const splitList = (value) =>
  String(value || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)

function TextArea({ label, value, onChange, placeholder, rows = 3 }) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-300 light:text-slate-600">{label}</label>
      <textarea
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        rows={rows}
        className="w-full resize-none border-4 border-slate-600 light:border-slate-300 bg-panel-dark light:bg-slate-100 p-3 text-sm text-slate-100 light:text-slate-900 placeholder-slate-500 light:placeholder-slate-400 outline-none transition focus:border-neon-cyan focus:shadow-[0_0_0_3px_rgba(34,211,238,0.15)]"
      />
    </div>
  )
}

export default function CriarExercicio() {
  const { salaId } = useParams()
  const [searchParams] = useSearchParams()
  const editingId = searchParams.get('editar')
  const navigate = useNavigate()

  const [type, setType] = useState('quiz')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [xp, setXp] = useState(50)

  const [questions, setQuestions] = useState([
    { question: '', options: ['', '', '', ''], correctIndex: 0 },
  ])

  const [codeContent, setCodeContent] = useState({
    statement: '',
    mode: 'function',
    function_name: '',
    params: '',
    test_cases: [{ args: '', expected_output: '' }],
    languages: [...LANGUAGES],
  })

  const [blockContent, setBlockContent] = useState({
    statement: '',
    expected_output: '',
    available_blocks: ['PRINT', 'VAR', 'SE', 'LOOP', 'LER'],
  })

  const addQuestion = () => {
    setQuestions([...questions, { question: '', options: ['', '', '', ''], correctIndex: 0 }])
  }

  const removeQuestion = (idx) => {
    if (questions.length === 1) return
    setQuestions(questions.filter((_, i) => i !== idx))
  }

  const updateQuestion = (idx, field, value) => {
    setQuestions(questions.map((q, i) => (i === idx ? { ...q, [field]: value } : q)))
  }

  const updateOption = (qIdx, optIdx, value) => {
    setQuestions(
      questions.map((q, i) =>
        i === qIdx ? { ...q, options: q.options.map((opt, j) => (j === optIdx ? value : opt)) } : q
      )
    )
  }

  const toggleBlock = (blockId) => {
    const current = blockContent.available_blocks
    setBlockContent({
      ...blockContent,
      available_blocks: current.includes(blockId)
        ? current.filter((b) => b !== blockId)
        : [...current, blockId],
    })
  }

  const addTestCase = () => {
    setCodeContent({
      ...codeContent,
      test_cases: [...codeContent.test_cases, { args: '', expected_output: '' }],
    })
  }

  const removeTestCase = (idx) => {
    if (codeContent.test_cases.length === 1) return
    setCodeContent({
      ...codeContent,
      test_cases: codeContent.test_cases.filter((_, i) => i !== idx),
    })
  }

  const updateTestCase = (idx, field, value) => {
    setCodeContent({
      ...codeContent,
      test_cases: codeContent.test_cases.map((tc, i) => (i === idx ? { ...tc, [field]: value } : tc)),
    })
  }

  const toggleLanguage = (lang) => {
    const current = codeContent.languages
    setCodeContent({
      ...codeContent,
      languages: current.includes(lang)
        ? current.filter((l) => l !== lang)
        : [...current, lang],
    })
  }

  useEffect(() => {
    if (!editingId) return
    let cancelled = false
    ;(async () => {
      try {
        const { data } = await api.get(`/classrooms/${salaId}/exercises/${editingId}`)
        if (cancelled) return
        setTitle(data.title)
        setDescription(data.description || '')
        setType(data.type)
        const c = data.content || {}
        if (typeof c.xp === 'number') setXp(c.xp)
        if (data.type === 'quiz') {
          setQuestions(
            (c.questions || []).map((q) => ({
              question: q.question || '',
              options: Array.isArray(q.options) && q.options.length ? [...q.options] : ['', '', '', ''],
              correctIndex: q.correct_index ?? 0,
            }))
          )
        } else if (data.type === 'code') {
          const oldTestCases = Array.isArray(c.test_cases) && c.test_cases.length
            ? c.test_cases
            : [{ input: c.test_input || '', expected_output: c.expected_output || '' }]
          setCodeContent({
            statement: c.statement || '',
            mode: c.mode === 'stdin' ? 'stdin' : 'function',
            function_name: c.function_name || '',
            params: Array.isArray(c.params) ? c.params.join(', ') : (c.params || ''),
            test_cases: oldTestCases.map((tc) => ({
              args: Array.isArray(tc.args) ? tc.args.join(', ') : (tc.args ?? tc.input ?? ''),
              expected_output: tc.expected_output ?? '',
            })),
            languages: Array.isArray(c.languages) && c.languages.length
              ? c.languages
              : [data.language || 'Python'],
          })
        } else if (data.type === 'block') {
          setBlockContent({
            statement: c.statement || '',
            expected_output: c.expected_output || '',
            available_blocks: Array.isArray(c.available_blocks) ? c.available_blocks : ['PRINT', 'VAR', 'SE', 'LOOP', 'LER'],
          })
        }
      } catch (err) {
        setError(getErrorMessage(err))
      }
    })()
    return () => { cancelled = true }
  }, [editingId, salaId])

  const buildContent = () => {
    if (type === 'quiz') {
      return {
        questions: questions.map((q) => ({
          question: q.question.trim(),
          options: q.options.map((o) => o.trim()),
          correct_index: q.correctIndex,
        })),
        xp: Math.max(0, Number(xp) || 0),
      }
    }
    if (type === 'code') {
      const isFunction = codeContent.mode === 'function'
      return {
        statement: codeContent.statement.trim(),
        mode: codeContent.mode,
        function_name: isFunction ? codeContent.function_name.trim() : '',
        params: isFunction ? splitList(codeContent.params) : [],
        test_cases: codeContent.test_cases.map((tc) => (
          isFunction
            ? { args: splitList(tc.args), expected_output: tc.expected_output ?? '' }
            : { input: tc.args ?? '', expected_output: tc.expected_output ?? '' }
        )),
        languages: codeContent.languages,
        xp: Math.max(0, Number(xp) || 0),
      }
    }
    return {
      statement: blockContent.statement.trim(),
      expected_output: blockContent.expected_output.trim(),
      available_blocks: blockContent.available_blocks,
      xp: Math.max(0, Number(xp) || 0),
    }
  }

  const validate = () => {
    if (title.trim().length < 3) return 'O título deve ter no mínimo 3 caracteres.'
    if (type === 'quiz') {
      for (const q of questions) {
        if (!q.question.trim()) return 'Preencha o enunciado de todas as perguntas.'
        if (q.options.some((o) => !o.trim())) return 'Preencha todas as opções de resposta.'
      }
    }
    if (type === 'code') {
      if (!codeContent.statement.trim()) return 'Preencha o enunciado do exercício.'
      if (codeContent.languages.length === 0) return 'Selecione pelo menos uma linguagem.'
      if (!codeContent.test_cases.length) return 'Adicione pelo menos um caso de teste.'
      if (codeContent.mode === 'function') {
        const fn = codeContent.function_name.trim()
        if (!fn) return 'Informe o nome da função que o aluno deve escrever.'
        if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(fn)) return 'O nome da função deve usar apenas letras, números e _ (sem espaços ou acentos).'
        const params = splitList(codeContent.params)
        if (params.length === 0) return 'Informe pelo menos um parâmetro da função (ex.: a, b).'
        for (const p of params) {
          if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(p)) return `Parâmetro inválido: "${p}". Use apenas letras, números e _.`
        }
        for (const tc of codeContent.test_cases) {
          const args = splitList(tc.args)
          if (args.length !== params.length) {
            return `Cada caso de teste precisa de ${params.length} argumento(s), um para cada parâmetro (${params.join(', ')}).`
          }
        }
      }
      for (const tc of codeContent.test_cases) {
        if (!tc.expected_output.trim()) return 'Preencha a saída esperada de todos os casos de teste.'
      }
    }
    if (type === 'block') {
      if (!blockContent.statement.trim()) return 'Preencha o enunciado do exercício.'
      if (!blockContent.expected_output.trim()) return 'Preencha a saída esperada.'
      if (blockContent.available_blocks.length === 0) return 'Selecione pelo menos um tipo de bloco.'
    }
    if (Number(xp) < 0 || Number.isNaN(Number(xp))) return 'A quantidade de XP deve ser um número maior ou igual a 0.'
    return null
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    const validationError = validate()
    if (validationError) {
      setError(validationError)
      return
    }
    setLoading(true)
    try {
      if (editingId) {
        await api.patch(`/classrooms/${salaId}/exercises/${editingId}`, {
          title: title.trim(),
          description: description.trim() || null,
          content: buildContent(),
          language: null,
        })
      } else {
        await api.post(`/classrooms/${salaId}/exercises`, {
          type,
          title: title.trim(),
          description: description.trim() || null,
          content: buildContent(),
          language: null,
        })
      }
      navigate(`/salas/${salaId}`, { replace: true })
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-pixel-decor min-h-screen">
      <Header />

      <div className="relative z-10 mx-auto max-w-3xl px-4 py-8">
        <BackButton to={`/salas/${salaId}`} label="VOLTAR" className="mb-6" />

        <h1 className="pixel-font mb-6 text-base text-neon-cyan [text-shadow:3px_3px_0_rgba(0,0,0,0.8)]">
          {editingId ? 'EDITAR EXERCÍCIO' : 'CRIAR EXERCÍCIO'}
        </h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Alert>{error}</Alert>

          {editingId && (
            <div className="border-4 border-neon-yellow/60 bg-neon-yellow/10 p-4 shadow-[4px_4px_0_0_rgba(0,0,0,0.6)]">
              <p className="pixel-font text-[9px] text-neon-yellow">
                EDITANDO EXERCÍCIO — as alterações serão salvas ao final.
              </p>
            </div>
          )}

          <div className="border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 p-6 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]">
            <h3 className="pixel-font mb-4 text-[10px] text-neon-purple [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">
              TIPO DE EXERCÍCIO
            </h3>
            <div className="grid grid-cols-3 gap-3">
              {EXERCISE_TYPES.map((t) => {
                const active = type === t.value
                return (
                  <button
                    key={t.value}
                    type="button"
                    onClick={() => setType(t.value)}
                    className={`pixel-font flex flex-col items-center gap-1 border-4 px-2 py-3 text-center transition active:translate-y-[2px] ${
                      active
                        ? `${BORDER_MAP[t.color]} bg-slate-800 light:bg-slate-200 shadow-[4px_4px_0_0_rgba(0,0,0,0.5)]`
                        : 'border-slate-600 light:border-slate-300 bg-panel-dark light:bg-slate-100 shadow-[4px_4px_0_0_rgba(0,0,0,0.7)] hover:border-slate-400 light:hover:border-slate-500'
                    }`}
                  >
                    <span className={`text-[10px] ${active ? TEXT_MAP[t.color] : 'text-white light:text-slate-900'}`}>{t.label}</span>
                    <span className="text-[7px] leading-relaxed text-slate-400 light:text-slate-600">{t.desc}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 p-6 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]">
            <h3 className="pixel-font mb-4 text-[10px] text-neon-purple [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">
              DADOS BASICOS
            </h3>
            <div className="space-y-4">
              <InputField
                id="ex-title" name="title" label="Título" placeholder="Imprimir Hello World"
                value={title} onChange={(e) => setTitle(e.target.value)}
              />
              <InputField
                id="ex-desc" name="description" label="Descrição (opcional)" placeholder="Breve descrição do exercício"
                value={description} onChange={(e) => setDescription(e.target.value)}
              />
              <InputField
                id="ex-xp" name="xp" label="XP ao passar" placeholder="50"
                type="number" min="0" value={xp} onChange={(e) => setXp(e.target.value)}
              />
            </div>
          </div>

          {type === 'code' && (
            <div className="border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 p-6 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]">
              <h3 className="pixel-font mb-4 text-[10px] text-neon-cyan [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">
                CONFIGURAÇÃO DO CÓDIGO
              </h3>
              <div className="space-y-4">
                <TextArea
                  label="Enunciado" value={codeContent.statement}
                  onChange={(e) => setCodeContent({ ...codeContent, statement: e.target.value })}
                  placeholder="Escreva uma função que receba dois números e devolva a soma deles."
                  rows={3}
                />
                <div>
                  <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-slate-300 light:text-slate-600">
                    Formato do exercício
                  </label>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {[
                      { value: 'function', label: 'FUNÇÃO', desc: 'O aluno escreve só a função; o sistema chama com os valores dos testes.' },
                      { value: 'stdin', label: 'PROGRAMA COMPLETO', desc: 'O aluno escreve o programa inteiro e lê a entrada padrão.' },
                    ].map((m) => {
                      const active = codeContent.mode === m.value
                      return (
                        <button
                          key={m.value}
                          type="button"
                          onClick={() => setCodeContent({ ...codeContent, mode: m.value })}
                          className={`border-4 p-3 text-left transition active:translate-y-[2px] ${
                            active
                              ? 'border-neon-cyan bg-slate-800 light:bg-slate-200 shadow-[3px_3px_0_0_#22d3ee]'
                              : 'border-slate-600 light:border-slate-300 bg-panel-dark light:bg-slate-100 shadow-[3px_3px_0_0_rgba(0,0,0,0.7)] hover:border-slate-400 light:hover:border-slate-500'
                          }`}
                        >
                          <span className={`pixel-font block text-[9px] ${active ? 'text-neon-cyan' : 'text-white light:text-slate-900'}`}>{m.label}</span>
                          <span className="mt-1 block text-[11px] leading-relaxed text-slate-400 light:text-slate-600">{m.desc}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>
                {codeContent.mode === 'function' && (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <InputField
                      id="ex-fn" name="function_name" label="Nome da função"
                      placeholder="somar"
                      value={codeContent.function_name}
                      onChange={(e) => setCodeContent({ ...codeContent, function_name: e.target.value })}
                    />
                    <InputField
                      id="ex-params" name="params" label="Parâmetros (separados por vírgula)"
                      placeholder="a, b"
                      value={codeContent.params}
                      onChange={(e) => setCodeContent({ ...codeContent, params: e.target.value })}
                    />
                  </div>
                )}
                <div>
                  <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-slate-300 light:text-slate-600">
                    Linguagens disponíveis (o aluno escolhe ao resolver)
                  </label>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {LANGUAGES.map((lang) => {
                      const active = codeContent.languages.includes(lang)
                      return (
                        <button
                          key={lang}
                          type="button"
                          onClick={() => toggleLanguage(lang)}
                          className={`pixel-font border-4 px-2 py-2 text-[9px] transition active:translate-y-[2px] ${
                            active
                              ? 'border-neon-cyan bg-slate-800 light:bg-slate-200 text-neon-cyan shadow-[3px_3px_0_0_#22d3ee]'
                              : 'border-slate-600 light:border-slate-300 bg-panel-dark light:bg-slate-100 text-white light:text-slate-900 shadow-[3px_3px_0_0_rgba(0,0,0,0.7)] hover:border-slate-400 light:hover:border-slate-500'
                          }`}
                        >
                          {lang}
                        </button>
                      )
                    })}
                  </div>
                </div>
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <label className="text-xs font-bold uppercase tracking-wide text-slate-300 light:text-slate-600">
                      Casos de teste (cada caso chama a função e compara o retorno)
                    </label>
                  </div>
                  <div className="space-y-4">
                    {codeContent.test_cases.map((tc, tcIdx) => (
                      <div key={tcIdx} className="border-2 border-slate-700 light:border-slate-300 bg-panel-dark light:bg-slate-100 p-4">
                        <div className="mb-3 flex items-center justify-between">
                          <span className="pixel-font text-[9px] text-neon-cyan">Teste {tcIdx + 1}</span>
                          {codeContent.test_cases.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeTestCase(tcIdx)}
                              className="pixel-font border-2 border-rose-500/50 px-2 py-1 text-[7px] text-rose-400 light:text-rose-600 transition hover:border-rose-500 hover:bg-rose-500/10"
                            >
                              Remover
                            </button>
                          )}
                        </div>
                        <div className="space-y-3">
                          {codeContent.mode === 'function' ? (
                            <TextArea
                              label={`Argumentos (${splitList(codeContent.params).join(', ') || 'a, b'})`}
                              value={tc.args}
                              onChange={(e) => updateTestCase(tcIdx, 'args', e.target.value)}
                              placeholder="2, 3"
                              rows={2}
                            />
                          ) : (
                            <TextArea
                              label="Entrada do teste" value={tc.args}
                              onChange={(e) => updateTestCase(tcIdx, 'args', e.target.value)}
                              placeholder="Dados de entrada (vazio se o programa não ler nada)"
                              rows={2}
                            />
                          )}
                          <TextArea
                            label={codeContent.mode === 'function' ? 'Retorno esperado' : 'Saída esperada'}
                            value={tc.expected_output}
                            onChange={(e) => updateTestCase(tcIdx, 'expected_output', e.target.value)}
                            placeholder={codeContent.mode === 'function' ? '5' : 'Saída que o programa deve produzir'}
                            rows={2}
                          />
                          {codeContent.mode === 'function' && (
                            <p className="text-[11px] leading-relaxed text-slate-500 light:text-slate-600">
                              Separe os argumentos por vírgula, na ordem dos parâmetros. Use 2, 3.5, true ou "texto".
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={addTestCase}
                      className="pixel-font w-full border-4 border-dashed border-slate-600 light:border-slate-300 py-3 text-[9px] text-slate-400 light:text-slate-600 transition hover:border-neon-cyan/60 hover:text-neon-cyan"
                    >
                      + Adicionar caso de teste
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {type === 'block' && (
            <div className="border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 p-6 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]">
              <h3 className="pixel-font mb-4 text-[10px] text-neon-green [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">
                CONFIGURAÇÃO DE BLOCOS
              </h3>
              <div className="space-y-4">
                <TextArea
                  label="Enunciado" value={blockContent.statement}
                  onChange={(e) => setBlockContent({ ...blockContent, statement: e.target.value })}
                  placeholder="Monte os blocos para imprimir 'Hello World' na tela."
                  rows={3}
                />
                <TextArea
                  label="Saída esperada" value={blockContent.expected_output}
                  onChange={(e) => setBlockContent({ ...blockContent, expected_output: e.target.value })}
                  placeholder="Hello World"
                  rows={2}
                />
                <div>
                  <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-slate-300 light:text-slate-600">
                    Blocos disponíveis
                  </label>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {ALL_BLOCKS.map((b) => {
                      const active = blockContent.available_blocks.includes(b.id)
                      return (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => toggleBlock(b.id)}
                          className={`pixel-font border-4 px-2 py-2 text-[9px] transition active:translate-y-[2px] ${
                            active
                              ? 'border-neon-green bg-slate-800 light:bg-slate-200 text-neon-green shadow-[3px_3px_0_0_rgba(74,222,128,0.3)]'
                              : 'border-slate-600 light:border-slate-300 bg-panel-dark light:bg-slate-100 text-slate-500 light:text-slate-500 shadow-[3px_3px_0_0_rgba(0,0,0,0.7)] hover:border-slate-400 light:hover:border-slate-500'
                          }`}
                        >
                          {b.label}
                        </button>
                      )
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {type === 'quiz' && (
            <div className="border-4 border-slate-600 light:border-slate-300 bg-panel light:bg-slate-200 p-6 shadow-[6px_6px_0_0_rgba(0,0,0,0.7)]">
              <h3 className="pixel-font mb-4 text-[10px] text-neon-yellow [text-shadow:2px_2px_0_rgba(0,0,0,0.8)]">
                PERGUNTAS DO QUIZ
              </h3>
              <div className="space-y-6">
                {questions.map((q, qIdx) => (
                  <div key={qIdx} className="border-2 border-slate-700 light:border-slate-300 bg-panel-dark light:bg-slate-100 p-4">
                    <div className="mb-3 flex items-center justify-between">
                      <span className="pixel-font text-[9px] text-neon-yellow">Pergunta {qIdx + 1}</span>
                      {questions.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeQuestion(qIdx)}
                          className="pixel-font border-2 border-rose-500/50 px-2 py-1 text-[7px] text-rose-400 light:text-rose-600 transition hover:border-rose-500 hover:bg-rose-500/10"
                        >
                          Remover
                        </button>
                      )}
                    </div>
                    <div className="space-y-3">
                      <InputField
                        id={`q-${qIdx}`} name={`q-${qIdx}`} label="Enunciado"
                        placeholder="Qual operador compara igualdade?"
                        value={q.question}
                        onChange={(e) => updateQuestion(qIdx, 'question', e.target.value)}
                      />
                      <div>
                        <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-300 light:text-slate-600">
                          Opções (selecione a correta)
                        </label>
                        <div className="space-y-2">
                          {q.options.map((opt, optIdx) => {
                            const isCorrect = q.correctIndex === optIdx
                            return (
                              <div key={optIdx} className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => updateQuestion(qIdx, 'correctIndex', optIdx)}
                                  className={`pixel-font flex h-8 w-8 shrink-0 items-center justify-center border-4 text-[9px] transition ${
                                    isCorrect
                                      ? 'border-neon-green bg-neon-green/20 text-neon-green'
                                      : 'border-slate-600 light:border-slate-300 bg-panel-dark light:bg-slate-100 text-slate-500 light:text-slate-500 hover:border-slate-400 light:hover:border-slate-500'
                                  }`}
                                >
                                  {String.fromCharCode(65 + optIdx)}
                                </button>
                                <input
                                  value={opt}
                                  onChange={(e) => updateOption(qIdx, optIdx, e.target.value)}
                                  placeholder={`Opção ${String.fromCharCode(65 + optIdx)}`}
                                  className="flex-1 border-4 border-slate-600 light:border-slate-300 bg-panel-dark light:bg-slate-100 px-3 py-2 text-sm text-slate-100 light:text-slate-900 placeholder-slate-500 light:placeholder-slate-400 outline-none transition focus:border-neon-cyan"
                                />
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={addQuestion}
                  className="pixel-font w-full border-4 border-dashed border-slate-600 light:border-slate-300 py-3 text-[9px] text-slate-400 light:text-slate-600 transition hover:border-neon-yellow/60 hover:text-neon-yellow"
                >
                  + Adicionar pergunta
                </button>
              </div>
            </div>
          )}

          <div className="pt-2">
            <Button loading={loading}>{editingId ? 'Salvar alterações' : 'Criar exercício'}</Button>
          </div>
        </form>
      </div>
    </div>
  )
}
