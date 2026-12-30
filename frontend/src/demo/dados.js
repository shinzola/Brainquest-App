// Dados fictícios da demonstração. Pessoas, salas e resultados foram inventados.
// Tudo fica na memória da página: recarregar volta ao estado inicial.
import { CONQUISTAS } from './conquistas.js'

const HORA = 3600e3
const atras = (horas) => new Date(Date.now() - horas * HORA).toISOString()
const dias = (d, h = 0) => atras(d * 24 + h)

export const ALUNA = 1
export const PROFESSORA = 2

const pessoa = (id, username, avatar_seed, preferred_language, xp_base, sequencia, maior, extra = {}) => ({
  id,
  username,
  email: `${username}@exemplo.com`,
  role: 'STUDENT',
  full_name: null,
  avatar_seed,
  preferred_language,
  xp_base,
  streak_days: sequencia,
  max_streak: maior,
  created_at: dias(60 + id * 3),
  theme_preference: 'dark',
  ultima_atividade: dias(id % 4, 1),
  ...extra,
})

const TRILHAS = [
  ['lógica-basica', 'Lógica Basica', 'INICIANTE', 400],
  ['condicionais', 'Condicionais', 'INICIANTE', 300],
  ['lacos-repetição', 'Lacos de Repetição', 'INTERMEDIARIO', 500],
  ['funcoes', 'Funcoes e Abstracao', 'INTERMEDIARIO', 350],
  ['arrays-listas', 'Arrays e Listas', 'AVANCADO', 450],
  ['algoritmos-classicos', 'Algoritmos Classicos', 'AVANCADO', 600],
]

const exercicio = (id, classroom_id, teacher_id, type, title, description, content, quando) => ({
  id, classroom_id, teacher_id, type, title, description, content, language: null, created_at: quando,
})

// [exercício, pessoa, dias atrás, sequência de tentativas] — C certa, P parcial, X errada
const TENTATIVAS = [
  [1, 1, 6, 'C'], [2, 1, 5, 'XC'], [3, 1, 3, 'PXC'], [4, 1, 2, 'C'], [5, 1, 1, 'XX'], [6, 1, 4, 'C'],
  [1, 4, 6, 'C'], [2, 4, 5, 'C'], [3, 4, 4, 'XC'], [4, 4, 3, 'C'], [5, 4, 2, 'XXC'],
  [1, 5, 6, 'PC'], [2, 5, 5, 'XXC'], [3, 5, 3, 'XX'], [4, 5, 3, 'C'],
  [1, 6, 5, 'C'], [2, 6, 4, 'C'], [3, 6, 3, 'PC'], [5, 6, 1, 'XXX'],
  [1, 7, 6, 'XP'], [2, 7, 4, 'XC'], [4, 7, 2, 'XC'],
  [1, 8, 5, 'C'], [6, 8, 3, 'PC'],
  [6, 6, 3, 'C'], [6, 9, 2, 'XP'],
]

export function criarDados() {
  const usuarios = [
    pessoa(ALUNA, 'luna_pixel', 'rosto_02_mulher', 'Python', 0, 6, 8, { full_name: 'Luna Exemplo' }),
    pessoa(PROFESSORA, 'prof_aurora', 'rosto_06_mulher', 'Python', 1850, 12, 21, {
      role: 'TEACHER', full_name: 'Aurora Exemplo',
    }),
    pessoa(3, 'prof_orion', 'rosto_06_homem', 'JavaScript', 2100, 4, 17, { role: 'TEACHER' }),
    pessoa(4, 'kai_bits', 'rosto_01_homem', 'Python', 1420, 9, 15),
    pessoa(5, 'nina_loop', 'rosto_01_mulher', 'JavaScript', 640, 2, 5),
    pessoa(6, 'theo_byte', 'rosto_03_homem', 'Python', 980, 5, 9),
    pessoa(7, 'iris_dev', 'rosto_03_mulher', 'Java', 310, 1, 4),
    pessoa(8, 'max_script', 'rosto_07_homem', 'C', 760, 3, 7),
    pessoa(9, 'maya_array', 'rosto_07_mulher', 'Python', 90, 0, 2),
  ]

  const trilhas = TRILHAS.map(([slug, title, difficulty, xp_total], i) => ({
    slug, title, difficulty, xp_total, order: i + 1, is_default: true, teacher_id: null, lessons: [],
  }))

  // Lições concluídas pela aluna: duas trilhas completas e a terceira pela metade.
  const licoes = []
  const concluir = (slug, id, quando) => licoes.push({ user_id: ALUNA, slug, lesson_id: id, completed_at: quando })
  for (let i = 1; i <= 7; i++) concluir('lógica-basica', i, dias(20 - i))
  for (let i = 1; i <= 7; i++) concluir('condicionais', i, dias(12 - i, 2))
  concluir('lacos-repetição', 1, dias(2, 1))
  concluir('lacos-repetição', 2, dias(1, 1))
  concluir('lacos-repetição', 3, atras(0.05))

  const salas = [
    { id: 1, teacher_id: PROFESSORA, name: 'Algoritmos I - Turma A', description: 'Exercícios semanais de lógica e primeiras funções.', invite_code: 'BYTE24', created_at: dias(45) },
    { id: 2, teacher_id: PROFESSORA, name: 'Clube de Lógica', description: 'Desafios extras para quem quer ir além da aula.', invite_code: 'CLUBE7', created_at: dias(30) },
    { id: 3, teacher_id: 3, name: 'Oficina de JavaScript', description: 'Turma aberta: entre com o código de convite.', invite_code: 'PIXEL9', created_at: dias(15) },
  ]

  const membros = [[1, 1], [1, 4], [1, 5], [1, 6], [1, 7], [1, 9], [2, 1], [2, 6], [2, 8], [2, 9], [3, 5], [3, 8]].map(
    ([classroom_id, user_id], i) => ({ classroom_id, user_id, joined_at: dias(28 - i) }),
  )

  const linguagens = ['Python', 'JavaScript']
  const exercicios = [
    exercicio(1, 1, PROFESSORA, 'quiz', 'Variáveis e tipos', 'Revisão rápida da primeira aula.', {
      xp: 40,
      questions: [
        { question: 'Qual destes valores é um texto (string)?', options: ['42', '"42"', 'True', '4.2'], correct_index: 1 },
        { question: 'O que faz x = x + 1?', options: ['Compara x com 1', 'Apaga x', 'Soma 1 ao valor de x', 'Gera um erro sempre'], correct_index: 2 },
        { question: 'Em Python, qual função lê o que a pessoa digita?', options: ['print()', 'input()', 'read()', 'len()'], correct_index: 1 },
      ],
    }, dias(12)),
    exercicio(2, 1, PROFESSORA, 'code', 'Somar dois números', 'Sua primeira função com parâmetros.', {
      statement: 'Escreva uma função que receba dois números e devolva a soma deles.',
      mode: 'function', function_name: 'somar', params: ['a', 'b'], languages: linguagens, xp: 50,
      test_cases: [
        { args: ['2', '3'], expected_output: '5' },
        { args: ['-4', '10'], expected_output: '6' },
        { args: ['1.5', '2.5'], expected_output: '4' },
      ],
    }, dias(10)),
    exercicio(3, 1, PROFESSORA, 'code', 'O maior de três', 'Pratique condicionais dentro de uma função.', {
      statement: 'Escreva uma função que receba três números e devolva o maior deles.',
      mode: 'function', function_name: 'maior', params: ['a', 'b', 'c'], languages: linguagens, xp: 70,
      test_cases: [
        { args: ['1', '2', '3'], expected_output: '3' },
        { args: ['9', '2', '5'], expected_output: '9' },
        { args: ['-1', '-7', '-3'], expected_output: '-1' },
      ],
    }, dias(8)),
    exercicio(4, 1, PROFESSORA, 'block', 'Saudação em blocos', 'Monte o programa com um único bloco.', {
      statement: 'Use o bloco IMPRIMIR para mostrar a mensagem: Olá, BrainQuest!',
      expected_output: 'Olá, BrainQuest!', available_blocks: ['PRINT', 'VAR', 'LER'], xp: 30,
    }, dias(6)),
    exercicio(5, 1, PROFESSORA, 'code', 'Par ou ímpar', 'Leia da entrada padrão e imprima o resultado.', {
      statement: 'Leia um número inteiro e imprima "par" se ele for par ou "impar" se for ímpar.',
      mode: 'stdin', function_name: '', params: [], languages: linguagens, xp: 60,
      test_cases: [
        { input: '4', expected_output: 'par' },
        { input: '7', expected_output: 'impar' },
        { input: '0', expected_output: 'par' },
      ],
    }, dias(4)),
    exercicio(6, 2, PROFESSORA, 'quiz', 'Desafio dos laços', 'Quantas vezes isso repete?', {
      xp: 40,
      questions: [
        { question: 'Quantas vezes for i in range(5) executa?', options: ['4', '5', '6', 'Infinitas'], correct_index: 1 },
        { question: 'O que encerra um laço antes da hora?', options: ['break', 'return 0', 'stop', 'end'], correct_index: 0 },
      ],
    }, dias(7)),
    exercicio(7, 3, 3, 'code', 'Dobro do número', 'Aquecimento da oficina.', {
      statement: 'Escreva uma função que devolva o dobro do número recebido.',
      mode: 'function', function_name: 'dobro', params: ['n'], languages: ['JavaScript', 'Python'], xp: 40,
      test_cases: [{ args: ['4'], expected_output: '8' }, { args: ['-3'], expected_output: '-6' }],
    }, dias(5)),
  ]

  const STATUS = { C: 'CORRECT', P: 'PARTIAL', X: 'INCORRECT' }
  const envios = TENTATIVAS.flatMap(([exId, user_id, d, seq]) => {
    const ex = exercicios.find((e) => e.id === exId)
    return [...seq].map((letra, i) => ({
      exercise_id: exId, user_id, classroom_id: ex.classroom_id, status: STATUS[letra], answer: {}, output: null,
      xp_earned: letra === 'C' ? ex.content.xp : 0, created_at: dias(d, 3 - i * 0.2),
    }))
  })
    .sort((a, b) => a.created_at.localeCompare(b.created_at))
    .map((e, i) => ({ id: i + 1, ...e }))

  return {
    atual: ALUNA,
    usuarios,
    trilhas,
    licoes,
    salas,
    membros,
    exercicios,
    envios,
    conquistas: CONQUISTAS.map((c) => ({ ...c })),
    desbloqueadas: [], // { id, user_id, achievement_id, unlocked_at, is_equipped }
  }
}
