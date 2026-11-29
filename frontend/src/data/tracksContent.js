export const TRACKS_DATA = {
  'lógica-basica': {
    title: 'Lógica Basica',
    difficulty: 'INICIANTE',
    diffColor: 'border-emerald-400 text-emerald-300',
    xp: 400,
    chapter: 'Capitulo 1: O Despertar do Pixel',
    lessons: [
      {
        id: 1,
        type: 'story',
        title: 'A Vila de Byteburg',
        narrative: [
          { speaker: 'narrator', text: 'Na pacata vila de Byteburg, os habitantes viviam em harmonia processando dados dia após dia. Tudo funcionava em sequência: acordar, processar, responder, dormir.' },
          { speaker: 'elder', text: 'Jovem aprendiz, você foi escolhido para dominar a Lógica Antiga. Sem ela, nossa vila não conseguira tomar nenhuma decisão. Veja aquele cao robótico parado na encruzilhada...' },
          { speaker: 'narrator', text: 'O cão robótico precisa decidir: se a bateria esta acima de 50%, ele anda. Se não, ele dorme. Isso é uma condição lógica.' },
        ],
        concept: {
          title: 'O que e Lógica?',
          text: 'Lógica de programação é a arte de organizar pensamentos em instruções claras que um computador executa. Todo programa tem 3 pilares: Entrada, Processamento e Saída.',
        },
        codeStructure: {
          title: 'Anatomia de um Programa',
          lines: [
            { code: 'nome = input("Digite seu nome: ")', label: 'ENTRADA', explain: 'input() le dados do teclado e guarda na variável nome. A variável é como uma caixa com etiqueta.' },
            { code: 'saudacao = "Ola, " + nome', label: 'PROCESSAMENTO', explain: 'O operador + junta dois textos. O resultado é guardado na variável saudacao.' },
            { code: 'print(saudacao)', label: 'SAÍDA', explain: 'print() mostra o resultado na tela. Toda saída precisa de um comando explicito.' },
          ],
        },
      },
      {
        id: 2,
        type: 'interactive',
        title: 'O Portao de Byteburg',
        narrative: [
          { speaker: 'elder', text: 'Para entrar na vila, você precisa ativar o portao. Ele só abre se a senha estiver correta. Arraste os blocos na ordem certa para criar a lógica do portao!' },
        ],
        challenge: {
          description: 'Organize os blocos para: ler a senha, verificar se é igual a "ABRIR", e imprimir "Portao aberto" se for correta.',
          expectedBlocks: ['input', 'if', 'print'],
          expectedParams: {
            input: { var: 'senha' },
            if: { variable: 'senha', operator: '==', compareValue: 'ABRIR' },
            print: { value: 'Portao aberto' },
          },
          expectedOutput: 'Portao aberto',
          testInput: 'ABRIR',
        },
      },
      {
        id: 3,
        type: 'quiz',
        title: 'O Conselho dos Ancios',
        narrative: [
          { speaker: 'narrator', text: 'O Conselho dos Ancios convoca você para testar seu conhecimento. Cada resposta correta aproxima você de dominar a Lógica Antiga.' },
        ],
        questions: [
          {
            question: 'O cão robótico anda se a bateria > 50. Isso é um exemplo de:',
            options: ['Loop', 'Condição lógica', 'Variável', 'Função'],
            correct: 1,
            feedback: 'Exato! O cao avalia uma condição para decidir o que fazer.',
          },
          {
            question: 'Quais são os 3 pilares de qualquer programa?',
            options: ['Loop, condição, função', 'Entrada, processamento, saída', 'Código, memória, processador', 'Variável, constante, array'],
            correct: 1,
            feedback: 'Correto! Todo programa recebe dados, processa e devolve um resultado.',
          },
          {
            question: 'O computador executa instruções de forma:',
            options: ['Aleatoria', 'Sequencial e literal', 'Inteligente', 'Paralela sempre'],
            correct: 1,
            feedback: 'Isso! Cada instrução é executada na ordem, literalmente como escrita.',
          },
        ],
      },
      {
        id: 4,
        type: 'story',
        title: 'A Biblioteca dos Booleanos',
        narrative: [
          { speaker: 'narrator', text: 'Você chega a Biblioteca dos Booleanos. O guardiao, um antigo computador de cristal, bloqueia a entrada.' },
          { speaker: 'guardian', text: 'Para passar, você deve compreender os valores da verdade: True e False. São apenas dois, mas governam todo o universo digital.' },
          { speaker: 'guardian', text: 'Comparacoes geram booleanos. 5 > 3 gera True. 10 == 5 gera False. 7 != 7 gera False. Domine essas comparações: é o caminho que se abrirá.' },
        ],
        concept: {
          title: 'Valores Booleanos',
          text: 'True (verdadeiro) e False (falso) são a base de toda decisão. Operadores: == (igual), != (diferente), > (maior), < (menor), >= (maior ou igual), <= (menor ou igual).',
        },
        codeStructure: {
          title: 'Comparacoes e Booleanos',
          lines: [
            { code: 'resultado = (5 > 3)', label: 'COMPARACAO', explain: '5 > 3 avalia para True. O resultado True é guardado na variável resultado.' },
            { code: 'resultado = (10 == 5)', label: 'IGUALDADE', explain: '== verifica se dois valores são iguais. 10 não e 5, então resulta em False.' },
            { code: 'resultado = (7 != 7)', label: 'DIFERENCA', explain: '!= verifica se são diferentes. 7 é igual a 7, então resulta em False.' },
            { code: 'print(resultado)', label: 'SAÍDA', explain: 'Mostra o valor booleano guardado: True ou False.' },
          ],
        },
      },
      {
        id: 5,
        type: 'interactive',
        title: 'O Cristal da Verdade',
        narrative: [
          { speaker: 'guardian', text: 'Diante de você ha um cristal que só brilha se suas variáveis forem verdadeiras. Crie uma variável com valor 10, depois verifique se ela é maior que 5.' },
        ],
        challenge: {
          description: 'Organize os blocos: crie uma variável "energia" com valor 10, verifique se energia > 5, e imprima "Cristal ativado".',
          expectedBlocks: ['variable', 'if', 'print'],
          expectedParams: {
            variable: { name: 'energia', value: '10' },
            if: { variable: 'energia', operator: '>', compareValue: '5' },
            print: { value: 'Cristal ativado' },
          },
          expectedOutput: 'Cristal ativado',
          testInput: '',
        },
      },
      {
        id: 6,
        type: 'quiz',
        title: 'A Prova do Guardiao',
        narrative: [
          { speaker: 'guardian', text: 'Antes de liberar a passagem, prove que compreende os operadores lógicos AND, OR e NOT.' },
        ],
        questions: [
          {
            question: 'O guardiao diz: "True AND False". Qual o resultado?',
            options: ['True', 'False', 'Erro', 'Depende'],
            correct: 1,
            feedback: 'Correto! AND só e True se AMBAS forem verdadeiras.',
          },
          {
            question: 'O guardiao diz: "NOT True". Qual o resultado?',
            options: ['True', 'False', '1', '0'],
            correct: 1,
            feedback: 'Isso! NOT inverte o valor. True vira False.',
          },
          {
            question: 'O guardiao diz: "True OR False". Qual o resultado?',
            options: ['False', 'True', 'Nenhum', 'Erro'],
            correct: 1,
            feedback: 'Exato! OR e True se pelo menos UM for verdadeiro.',
          },
        ],
      },
      {
        id: 7,
        type: 'practice',
        title: 'A Missão Final',
        narrative: [
          { speaker: 'elder', text: 'Você está pronto, aprendiz. Na vila, o ferreiro precisa somar a quantidade de lingotes de dois carregamentos. Crie um programa que leia dois números inteiros e imprima a soma deles. Use tudo que aprendeu!' },
        ],
        description: 'Escreva um programa que lê dois números inteiros da entrada e imprime a soma deles.',
        exerciseRoute: '/exercício',
        blockRoute: '/exercício-blocos',
      },
    ],
  },

  'condicionais': {
    title: 'Condicionais',
    difficulty: 'INICIANTE',
    diffColor: 'border-emerald-400 text-emerald-300',
    xp: 300,
    chapter: 'Capitulo 2: A Encruzilhada',
    lessons: [
      {
        id: 1,
        type: 'story',
        title: 'A Bifurcacao',
        narrative: [
          { speaker: 'narrator', text: 'Após deixar Byteburg, você chega a uma bifurcacao na estrada. Um sinal diz: "Se você tem mapa, va pela direita. Se não, va pela esquerda."' },
          { speaker: 'elder', text: 'Isso é uma condicional, aprendiz. O programa avalia uma condição e segue por um de dois caminhos: if (se) ou else (caso contrário).' },
          { speaker: 'narrator', text: 'If significa "se". Else significa "senao". Juntos, eles formam uma bifurcacao no fluxo do seu programa.' },
        ],
        concept: {
          title: 'Estrutura if/else',
          text: 'if (condição) { executa se verdadeiro } else { executa se falso }. A condição decide qual caminho o programa segue.',
        },
        codeStructure: {
          title: 'Anatomia do if/else',
          lines: [
            { code: 'tem_mapa = True', label: 'VARIAVEL', explain: 'Guarda True ou False. Essa variável será testada pelo if.' },
            { code: 'if tem_mapa:', label: 'CONDICAO if', explain: 'if significa "se". Se tem_mapa for True, o bloco indentado abaixo executa.' },
            { code: '    print("Va pela direita")', label: 'BLOCO if', explain: 'A indentação (4 espaços) define o que esta dentro do if. Só executa se a condição for True.' },
            { code: 'else:', label: 'ALTERNATIVA', explain: 'else significa "senao". Executa apenas quando o if foi False.' },
            { code: '    print("Va pela esquerda")', label: 'BLOCO else', explain: 'Bloco indentado sob o else. Só roda quando a condição do if era falsa.' },
          ],
        },
      },
      {
        id: 2,
        type: 'interactive',
        title: 'O Guarda da Ponte',
        narrative: [
          { speaker: 'guard', text: 'Pare! Esta ponte só pode ser cruzada por quem tem mais de 18 anos. Prove sua idade digitando-a.' },
        ],
        challenge: {
          description: 'Organize os blocos: le a idade, verifique se idade >= 18, imprima "Pode passar" se verdadeiro.',
          expectedBlocks: ['input', 'if', 'print'],
          expectedParams: {
            input: { var: 'idade' },
            if: { variable: 'idade', operator: '>=', compareValue: '18' },
            print: { value: 'Pode passar' },
          },
          expectedOutput: 'Pode passar',
          testInput: '20',
        },
      },
      {
        id: 3,
        type: 'story',
        title: 'As Tres Portas',
        narrative: [
          { speaker: 'narrator', text: 'Mais adiante, você encontra tres portas: ouro, prata e bronze. Cada uma exige uma nota diferente para abrir.' },
          { speaker: 'elder', text: 'Quando ha mais de dois caminhos, usamos else if (ou elif). O programa testa cada condição em ordem e para na primeira que for verdadeira.' },
          { speaker: 'narrator', text: 'Nota >= 9: Porta de Ouro. Nota >= 7: Porta de Prata. Nota >= 5: Porta de Bronze. Senao: Nenhuma porta abre.' },
        ],
        concept: {
          title: 'Else if: Multiplas Condicoes',
          text: 'if (cond1) { ... } else if (cond2) { ... } else if (cond3) { ... } else { ... }. Apenas UM bloco é executado.',
        },
        codeStructure: {
          title: 'Anatomia do elif (else if)',
          lines: [
            { code: 'nota = 8', label: 'VARIAVEL', explain: 'Guarda o valor que será testado em cada condição.' },
            { code: 'if nota >= 9:', label: 'CONDICAO 1', explain: 'Se nota for 9 ou mais, executa o bloco abaixo e IGNORA o resto.' },
            { code: '    print("Porta de Ouro")', label: 'BLOCO 1', explain: 'Só executa se nota >= 9 for True.' },
            { code: 'elif nota >= 7:', label: 'CONDICAO 2', explain: 'elif = else if. Só e testado se a condição anterior foi False. 8 >= 7 e True.' },
            { code: '    print("Porta de Prata")', label: 'BLOCO 2', explain: 'Executa porque nota=8 satisfaz >= 7. As condições abaixo são puladas.' },
            { code: 'elif nota >= 5:', label: 'CONDICAO 3', explain: 'Nunca e avaliada porque uma condição anterior já foi True.' },
            { code: 'else:', label: 'PADRAO', explain: 'Só executa se TODAS as condições acima forem False.' },
          ],
        },
      },
      {
        id: 4,
        type: 'quiz',
        title: 'O Enigma das Portas',
        narrative: [
          { speaker: 'narrator', text: 'Um enigma aparece nas tres portas. Responda corretamente para desbloquea-las.' },
        ],
        questions: [
          {
            question: 'O bloco else é executado quando a condição do if e:',
            options: ['Verdadeira', 'Falsa', 'Sempre', 'Nunca'],
            correct: 1,
            feedback: 'Isso! Else só roda quando if não acontece.',
          },
          {
            question: 'Em if/else if/else, quantos blocos executam no máximo?',
            options: ['Todos', 'Apenas 1', '2', 'Depende da linguagem'],
            correct: 1,
            feedback: 'Exato! Apenas o primeiro que for verdadeiro executa.',
          },
          {
            question: 'Se nota=8 e as condições são: >=9, >=7, >=5. Qual porta abre?',
            options: ['Ouro (>=9)', 'Prata (>=7)', 'Bronze (>=5)', 'Nenhuma'],
            correct: 1,
            feedback: 'Correto! 8 não e >=9, mas e >=7, então a Porta de Prata abre.',
          },
        ],
      },
      {
        id: 5,
        type: 'interactive',
        title: 'O Mercador de Switch',
        narrative: [
          { speaker: 'merchant', text: 'Olá viajante! Compre uma poção: 1 para vida, 2 para mana, 3 para força. Digite o número da poção desejada.' },
        ],
        challenge: {
          description: 'Organize os blocos: le a escolha, verifique se escolha == 1, e imprima "Poção de Vida".',
          expectedBlocks: ['input', 'if', 'print'],
          expectedParams: {
            input: { var: 'escolha' },
            if: { variable: 'escolha', operator: '==', compareValue: '1' },
            print: { value: 'Pocao de Vida' },
          },
          expectedOutput: 'Pocao de Vida',
          testInput: '1',
        },
      },
      {
        id: 6,
        type: 'practice',
        title: 'O Julgamento Final',
        narrative: [
          { speaker: 'elder', text: 'Você chegou ao fim da encruzilhada. Agora crie um programa completo que le a idade e diz se a pessoa e crianca, adolescente, adulto ou idoso.' },
        ],
        description: 'Escreva um programa que le a idade e classifica: 0-12 crianca, 13-17 adolescente, 18-59 adulto, 60+ idoso.',
        exerciseRoute: '/exercício',
        blockRoute: '/exercício-blocos',
      },
      {
        id: 7,
        type: 'quiz',
        title: 'O Teste do Conselho',
        narrative: [
          { speaker: 'narrator', text: 'O Conselho faz um último teste antes de liberar sua passagem para o próximo capitulo.' },
        ],
        questions: [
          {
            question: 'Switch case serve para:',
            options: ['Criar loops', 'Comparar uma variável com vários valores fixos', 'Definir funções', 'Somar números'],
            correct: 1,
            feedback: 'Correto! Switch é uma alternativa ao if/else if para valores fixos.',
          },
          {
            question: 'O comando break em um switch:',
            options: ['Pula para o próximo case', 'Sai do switch', 'Reinicia', 'Não faz nada'],
            correct: 1,
            feedback: 'Isso! Break impede que a execução continue nos próximos cases.',
          },
        ],
      },
    ],
  },

  'lacos-repetição': {
    title: 'Lacos de Repetição',
    difficulty: 'INTERMEDIARIO',
    diffColor: 'border-amber-400 text-amber-300',
    xp: 500,
    chapter: 'Capitulo 3: A Torre Infinita',
    lessons: [
      {
        id: 1,
        type: 'story',
        title: 'A Torre Sem Fim',
        narrative: [
          { speaker: 'narrator', text: 'Você encontra uma torre que parece não ter fim. Cada andar tem um cristal que precisa ser coletado. São 10 andares.' },
          { speaker: 'guide', text: 'Não escreva "colete cristal" 10 vezes! Use um laço while: ele repete enquanto a condição for verdadeira.' },
          { speaker: 'guide', text: 'while (andar <= 10) { colete_cristal(); andar++; }. A condição e verificada ANTES de cada repetição.' },
        ],
        concept: {
          title: 'Laço While',
          text: 'while (condição) { bloco }. Repete enquanto a condição for True. Se for False desde o início, o bloco nunca executa. Cuidado com loops infinitos!',
        },
        codeStructure: {
          title: 'Anatomia do while',
          lines: [
            { code: 'andar = 1', label: 'INICIALIZACAO', explain: 'Cria um contador começando em 1. Essa variável controla quantas vezes o laço repete.' },
            { code: 'while andar <= 10:', label: 'CONDICAO', explain: 'while significa "enquanto". O bloco repete ENQUANTO andar <= 10 for True.' },
            { code: '    print("Andar", andar)', label: 'CORPO DO LACO', explain: 'Indentado sob o while. Executa a cada repetição.' },
            { code: '    andar = andar + 1', label: 'INCREMENTO', explain: 'CRITICAL: aumenta andar em 1 a cada volta. Sem isso, andar nunca muda e o laço seria infinito!' },
          ],
        },
      },
      {
        id: 2,
        type: 'interactive',
        title: 'Os Cristais da Torre',
        narrative: [
          { speaker: 'guide', text: 'A torre tem 5 cristais. Use um laço para repetir a coleta 5 vezes e imprimir "Cristal coletado" a cada iteração.' },
        ],
        challenge: {
          description: 'Organize os blocos: use um loop com count 5 e um print "Cristal coletado" dentro da lógica.',
          expectedBlocks: ['loop', 'print'],
          expectedParams: {
            loop: { count: '5' },
            print: { value: 'Cristal coletado' },
          },
          expectedOutput: 'Cristal coletado\nCristal coletado\nCristal coletado\nCristal coletado\nCristal coletado',
          testInput: '',
        },
      },
      {
        id: 3,
        type: 'story',
        title: 'O Relogio do Tempo',
        narrative: [
          { speaker: 'narrator', text: 'No topo da torre, um relógio magico conta de 0 a 9. Cada número aparece em um display de cristal.' },
          { speaker: 'guide', text: 'Quando sabemos exatamente quantas vezes repetir, usamos o for. Ele tem 3 partes: início, condição e incremento.' },
          { speaker: 'guide', text: 'for (int i = 0; i < 10; i++) { print(i); }. Inicia em 0, repete enquanto i < 10, incrementa i após cada volta.' },
        ],
        concept: {
          title: 'Laço For',
          text: 'for (inicialização; condição; incremento) { bloco }. Ideal quando sabemos o número exato de repeticoes.',
        },
        codeStructure: {
          title: 'Anatomia do for',
          lines: [
            { code: 'for i in range(10):', label: 'CABECA DO FOR', explain: 'range(10) gera os números 0 a 9. A variável i recebe cada valor, um por vez.' },
            { code: '    print(i)', label: 'CORPO DO LACO', explain: 'Indentado sob o for. Executa uma vez para cada valor de i (0, 1, 2, ..., 9).' },
            { code: '', label: '', explain: 'Equivalente em C/Java: for (int i = 0; i < 10; i++) { print(i); }' },
            { code: '', label: '3 PARTES DO FOR EM C:', explain: '1) int i = 0 (início) 2) i < 10 (condição) 3) i++ (incremento)' },
          ],
        },
      },
      {
        id: 4,
        type: 'quiz',
        title: 'O Enigma do Relogio',
        narrative: [
          { speaker: 'guide', text: 'O relógio só desbloqueia se você provar que entende os laços.' },
        ],
        questions: [
          {
            question: 'O laço while verifica a condição:',
            options: ['Depois de executar', 'Antes de executar', 'Nunca', 'A cada 2 voltas'],
            correct: 1,
            feedback: 'Correto! While testa antes. Se for False, o bloco não roda nenhuma vez.',
          },
          {
            question: 'for(int i=0; i<5; i++) quantas vezes repete?',
            options: ['4', '5', '6', 'Infinito'],
            correct: 1,
            feedback: 'Exato! i começa em 0 e vai até 4 (0,1,2,3,4) = 5 vezes.',
          },
          {
            question: 'O que causa um loop infinito?',
            options: ['Condição nunca fica falsa', 'Falta de print', 'Excesso de memória', 'Falta de variável'],
            correct: 0,
            feedback: 'Isso! Se a condição sempre é True, o laço nunca para.',
          },
        ],
      },
      {
        id: 5,
        type: 'story',
        title: 'A Armadilha',
        narrative: [
          { speaker: 'narrator', text: 'De repente, você pisa em uma armadilha! Espinhos surgem do chão. Você precisa parar o laço imediatamente.' },
          { speaker: 'guide', text: 'break! Ele interrompe o laço na hora, não importa a condição. Já o continue pula apenas a iteração atual e vai para a próxima.' },
        ],
        concept: {
          title: 'Break e Continue',
          text: 'break: sai do laço imediatamente. continue: pula a iteração atual e continua na próxima.',
        },
        codeStructure: {
          title: 'Anatomia do break e continue',
          lines: [
            { code: 'for i in range(10):', label: 'LACO', explain: 'Repete 10 vezes (i de 0 a 9).' },
            { code: '    if i == 5:', label: 'CONDICAO DE PARADA', explain: 'Verifica se i chegou a 5.' },
            { code: '        break', label: 'BREAK', explain: 'Interrompe o laço IMEDIATAMENTE. Não executa mais nenhuma iteração, mesmo faltando 5.' },
            { code: '    if i == 2:', label: 'CONDICAO DE PULO', explain: 'Verifica se i e 2.' },
            { code: '        continue', label: 'CONTINUE', explain: 'Pula apenas ESTA iteração. O laço continua com i=3. O print abaixo não executa para i=2.' },
            { code: '    print(i)', label: 'CORPO', explain: 'Mostra i. Sera pulado quando continue age. Sera parado quando break age.' },
          ],
        },
      },
      {
        id: 6,
        type: 'interactive',
        title: 'A Fuga da Armadilha',
        narrative: [
          { speaker: 'guide', text: 'Você precisa repetir 10 vezes, mas parar quando encontrar "fuga". Crie um laço de 3 e imprima "Procurando saída".' },
        ],
        challenge: {
          description: 'Organize os blocos: use um loop com count 3 e imprima "Procurando saída".',
          expectedBlocks: ['loop', 'print'],
          expectedParams: {
            loop: { count: '3' },
            print: { value: 'Procurando saída' },
          },
          expectedOutput: 'Procurando saída\nProcurando saída\nProcurando saída',
          testInput: '',
        },
      },
      {
        id: 7,
        type: 'practice',
        title: 'A Escalada Final',
        narrative: [
          { speaker: 'guide', text: 'Você alcancou o topo da torre! Agora crie um programa que le 5 números e imprime a soma de todos.' },
        ],
        description: 'Escreva um programa que le 5 números e imprime a soma total.',
        exerciseRoute: '/exercício',
        blockRoute: '/exercício-blocos',
      },
    ],
  },

  'funções': {
    title: 'Funções e Abstracao',
    difficulty: 'INTERMEDIARIO',
    diffColor: 'border-amber-400 text-amber-300',
    xp: 350,
    chapter: 'Capitulo 4: A Guilda dos Artesaos',
    lessons: [
      {
        id: 1,
        type: 'story',
        title: 'A Oficina',
        narrative: [
          { speaker: 'narrator', text: 'Na cidade de Codenvale, existe a Guilda dos Artesaos. Cada artesão domina uma técnica: forjar espadas, criar poções, consertar armaduras.' },
          { speaker: 'master', text: 'Cada técnica que dominamos é como uma função: um bloco de código reutilizável que faz uma tarefa específica. Em vez de repetir os mesmos passos, chamamos a função.' },
          { speaker: 'master', text: 'Por exemplo, forjarEspada(material, temperatura) retorna uma espada. Os parênteses recebem parâmetros (entradas) e o return devolve o resultado.' },
        ],
        concept: {
          title: 'O que são Funções?',
          text: 'Funções são blocos reutilizaveis. Recebem parâmetros (entradas), processam e retornam um resultado com a palavra return.',
        },
        codeStructure: {
          title: 'Anatomia de uma Função',
          lines: [
            { code: 'def forjar_espada(material, temperatura):', label: 'CABECA DA FUNÇÃO', explain: 'def cria a função. O nome é forjar_espada. Entre parênteses estão os PARAMETROS (entradas).' },
            { code: '    if temperatura > 1000:', label: 'CORPO', explain: 'Indentado sob o def. Tudo aqui é o código que a função executa quando chamada.' },
            { code: '        return material + " forjada"', label: 'RETORNO', explain: 'return devolve o resultado e encerra a função. Quem chamou recebe esse valor.' },
            { code: '    return "falhou"', label: 'RETORNO ALTERNATIVO', explain: 'Se a temperatura for baixa, retorna "falhou".' },
            { code: 'espada = forjar_espada("ferro", 1200)', label: 'CHAMADA', explain: 'Chama a função passando "ferro" e 1200. O resultado é guardado em espada.' },
          ],
        },
      },
      {
        id: 2,
        type: 'interactive',
        title: 'A Forja',
        narrative: [
          { speaker: 'master', text: 'Va até a forja! Crie uma variável "metal" com valor "ferro", e imprima "Forjando: {metal}" para ver a magia acontecer.' },
        ],
        challenge: {
          description: 'Organize os blocos: crie variável "metal" com valor "ferro", imprima "Forjando: {metal}".',
          expectedBlocks: ['variable', 'print'],
          expectedParams: {
            variable: { name: 'metal', value: 'ferro' },
            print: { value: 'Forjando: {metal}' },
          },
          expectedOutput: 'Forjando: ferro',
          testInput: '',
        },
      },
      {
        id: 3,
        type: 'story',
        title: 'Parâmetros: Os Ingredientes',
        narrative: [
          { speaker: 'narrator', text: 'O mestre artesão mostra como criar poções. Cada poção precisa de ingredientes diferentes, mas o processo é o mesmo.' },
          { speaker: 'master', text: 'Os parâmetros são como ingredientes da receita. criarPocao(água, erva) mistura os dois. O return entrega a poção pronta.' },
          { speaker: 'master', text: 'Sem return, a função faz algo mas não devolve nada. Como um artesão que forja mas não entrega a espada.' },
        ],
        concept: {
          title: 'Parâmetros e Retorno',
          text: 'Parâmetros: entradas da função. return: o valor que a função devolve após processar.',
        },
        codeStructure: {
          title: 'Parâmetros x Argumentos x Retorno',
          lines: [
            { code: 'def criar_pocao(agua, erva):', label: 'PARAMETROS', explain: 'água e erva são PARAMETROS: espaços reservados para valores que serão passados.' },
            { code: '    mistura = agua + " + " + erva', label: 'PROCESSAMENTO', explain: 'Usa os parâmetros como variáveis dentro da função.' },
            { code: '    return mistura', label: 'RETORNO', explain: 'Devolve o resultado. Sem return, a função executa mas não entrega nada.' },
            { code: 'pocao = criar_pocao("agua pura", "erva magica")', label: 'ARGUMENTOS', explain: '"água pura" e "erva mágica" são ARGUMENTOS: os valores reais passados aos parâmetros.' },
            { code: 'print(pocao)', label: 'USO DO RETORNO', explain: 'Mostra o valor que a função retornou: "água pura + erva mágica".' },
          ],
        },
      },
      {
        id: 4,
        type: 'quiz',
        title: 'O Exame da Guilda',
        narrative: [
          { speaker: 'master', text: 'Para entrar oficialmente na Guilda, prove seu conhecimento sobre funções.' },
        ],
        questions: [
          {
            question: 'O que são parâmetros de uma função?',
            options: ['O retorno', 'As entradas que a função recebe', 'O nome da função', 'Variaveis globais'],
            correct: 1,
            feedback: 'Correto! Parâmetros são as entradas, como ingredientes de uma receita.',
          },
          {
            question: 'A palavra return serve para:',
            options: ['Repetir a função', 'Devolver um valor', 'Imprimir na tela', 'Criar variáveis'],
            correct: 1,
            feedback: 'Isso! Return devolve o resultado da função.',
          },
          {
            question: 'Por que usamos funções?',
            options: ['Para complicar o código', 'Para reutilizar código e dividir problemas', 'Para usar mais memória', 'Nenhuma alternativa'],
            correct: 1,
            feedback: 'Exato! Funções evitam repetição e organizam o código.',
          },
        ],
      },
      {
        id: 5,
        type: 'story',
        title: 'Escopo: A Sala Secreta',
        narrative: [
          { speaker: 'narrator', text: 'O mestre mostra uma sala secreta dentro da oficina. "Tudo o que esta dentro desta sala só existe aqui dentro", diz ele.' },
          { speaker: 'master', text: 'Variaveis criadas dentro de uma função são locais: só existem dentro dela. Variaveis fora são globais: todos podem acessar.' },
          { speaker: 'master', text: 'Mas cuidado! Variaveis globais em excesso são como ferramentas espalhadas pela oficina toda. Fácil de perder, dificil de organizar.' },
        ],
        concept: {
          title: 'Escopo de Variaveis',
          text: 'Locais: existem apenas dentro da função. Globais: acessiveis de qualquer lugar. Evite globais em excesso.',
        },
        codeStructure: {
          title: 'Escopo Local x Global',
          lines: [
            { code: 'ferramenta_global = "martelo"', label: 'VARIAVEL GLOBAL', explain: 'Criada FORA de qualquer função. Todas as funções podem acessa-la.' },
            { code: 'def consertar():', label: 'DEFINICAO', explain: 'Cria a função consertar sem parâmetros.' },
            { code: '    ferramenta_local = "chave de fenda"', label: 'VARIAVEL LOCAL', explain: 'Criada DENTRO da função. Só existe aqui. Fora da função, não existe.' },
            { code: '    print(ferramenta_global)', label: 'ACESSO GLOBAL', explain: 'A função consegue ler a variável global.' },
            { code: '    print(ferramenta_local)', label: 'ACESSO LOCAL', explain: 'A função le sua propria variável local.' },
            { code: 'print(ferramenta_local)', label: 'ERRO!', explain: 'Tentar acessar ferramenta_local fora da função causa erro: ela não existe aqui.' },
          ],
        },
      },
      {
        id: 6,
        type: 'interactive',
        title: 'A Poção Perfeita',
        narrative: [
          { speaker: 'master', text: 'Crie uma variável "ingrediente" com valor "erva-mágica" e imprima "Poção criada com: {ingrediente}".' },
        ],
        challenge: {
          description: 'Organize os blocos: crie variável "ingrediente" com valor "erva-mágica", imprima "Poção criada com: {ingrediente}".',
          expectedBlocks: ['variable', 'print'],
          expectedParams: {
            variable: { name: 'ingrediente', value: 'erva-magica' },
            print: { value: 'Pocao criada com: {ingrediente}' },
          },
          expectedOutput: 'Pocao criada com: erva-magica',
          testInput: '',
        },
      },
      {
        id: 7,
        type: 'practice',
        title: 'A Obra-Prima',
        narrative: [
          { speaker: 'master', text: 'Você está pronto para criar sua obra-prima! Escreva uma função que recebe um número e retorna True se for par, False se for impar.' },
        ],
        description: 'Escreva uma função que recebe um número e retorna True se par, False se impar.',
        exerciseRoute: '/exercício',
        blockRoute: '/exercício-blocos',
      },
    ],
  },

  'arrays-listas': {
    title: 'Arrays e Listas',
    difficulty: 'AVANCADO',
    diffColor: 'border-rose-400 text-rose-300',
    xp: 450,
    chapter: 'Capitulo 5: O Tesouro do Dragao',
    lessons: [
      {
        id: 1,
        type: 'story',
        title: 'A Caverna do Dragao',
        narrative: [
          { speaker: 'narrator', text: 'Após dias de jornada, você encontra a caverna do dragão Pixelion. Dentro, ha pilhas e pilhas de tesouros organizados em sequência.' },
          { speaker: 'dragon', text: 'Cada tesouro está em uma posição. O primeiro está na posição 0, o segundo na 1, o terceiro na 2... Isso é um array!' },
          { speaker: 'dragon', text: 'Um array armazena vários valores em uma unica variável. O índice começa em ZERO, não em um. Lembre-se disso!' },
        ],
        concept: {
          title: 'O que são Arrays?',
          text: 'Arrays armazenam múltiplos valores em uma variável. Acesso por índice que começa em 0. Ex: tesouros[0] é o primeiro item.',
        },
        codeStructure: {
          title: 'Anatomia de um Array',
          lines: [
            { code: 'tesouros = ["Ouro", "Prata", "Bronze"]', label: 'CRIACAO', explain: 'Colchetes [] criam um array com 3 valores. Cada valor tem uma posição chamada índice.' },
            { code: 'print(tesouros[0])', label: 'ACESSO INDICE 0', explain: 'O INDICE 0 e sempre o PRIMEIRO elemento. Mostra "Ouro".' },
            { code: 'print(tesouros[1])', label: 'ACESSO INDICE 1', explain: 'Índice 1 é o SEGUNDO elemento. Mostra "Prata".' },
            { code: 'print(tesouros[2])', label: 'ACESSO INDICE 2', explain: 'Índice 2 é o TERCEIRO elemento. Mostra "Bronze". O último índice e sempre tamanho-1.' },
            { code: 'print(len(tesouros))', label: 'TAMANHO', explain: 'len() retorna 3, o número de elementos. Indices validos: 0, 1, 2.' },
          ],
        },
      },
      {
        id: 2,
        type: 'interactive',
        title: 'O Primeiro Tesouro',
        narrative: [
          { speaker: 'dragon', text: 'O tesouro mais valioso esta na posição 0. Crie uma variável "tesouro" com valor "Ouro" e imprima "Encontrei: {tesouro}".' },
        ],
        challenge: {
          description: 'Organize os blocos: crie variável "tesouro" com valor "Ouro", imprima "Encontrei: {tesouro}".',
          expectedBlocks: ['variable', 'print'],
          expectedParams: {
            variable: { name: 'tesouro', value: 'Ouro' },
            print: { value: 'Encontrei: {tesouro}' },
          },
          expectedOutput: 'Encontrei: Ouro',
          testInput: '',
        },
      },
      {
        id: 3,
        type: 'story',
        title: 'A Sala dos Espelhos',
        narrative: [
          { speaker: 'narrator', text: 'Dentro da caverna ha uma sala com 100 espelhos. Cada um reflete um tesouro diferente.' },
          { speaker: 'dragon', text: 'Para ver todos, você não olha um por um manualmente. Usa um laço para percorrer o array! for (item in espelhos) { print(item) }.' },
          { speaker: 'dragon', text: 'O laço passa por cada elemento automaticamente. O índice vai de 0 até tamanho-1.' },
        ],
        concept: {
          title: 'Percorrendo Arrays',
          text: 'Use um laço for para visitar cada elemento. O índice vai de 0 até tamanho-1.',
        },
        codeStructure: {
          title: 'Percorrendo Arrays com for',
          lines: [
            { code: 'espelhos = ["ruby", "safira", "esmeralda", "topazio"]', label: 'ARRAY', explain: 'Um array com 4 elementos. Indices de 0 a 3.' },
            { code: 'for item in espelhos:', label: 'FOR-EACH', explain: 'Percorre cada elemento automaticamente. A variável item recebe cada valor do array.' },
            { code: '    print(item)', label: 'CORPO', explain: 'Mostra cada item: ruby, depois safira, depois esmeralda, depois topazio.' },
            { code: '', label: 'ALTERNATIVA COM INDICE:', explain: 'for i in range(len(espelhos)): print(espelhos[i])' },
          ],
        },
      },
      {
        id: 4,
        type: 'quiz',
        title: 'O Enigma do Dragao',
        narrative: [
          { speaker: 'dragon', text: 'Antes de levar qualquer tesouro, prove que entende os arrays.' },
        ],
        questions: [
          {
            question: 'O primeiro índice de um array e:',
            options: ['1', '0', '-1', 'Depende do tamanho'],
            correct: 1,
            feedback: 'Correto! Arrays comecam no índice 0, sempre.',
          },
          {
            question: 'Um array de tamanho 5 tem índices de:',
            options: ['1 a 5', '0 a 4', '0 a 5', '1 a 4'],
            correct: 1,
            feedback: 'Exato! 0, 1, 2, 3, 4. Cinco elementos, índices 0 a 4.',
          },
          {
            question: 'Para percorrer todos os elementos de um array, usamos:',
            options: ['if/else', 'Um laço for', 'Uma função', 'Switch case'],
            correct: 1,
            feedback: 'Isso! O laço for passa por cada elemento do array.',
          },
        ],
      },
      {
        id: 5,
        type: 'story',
        title: 'A Transformacao',
        narrative: [
          { speaker: 'narrator', text: 'O dragão mostra como ele reorganiza seus tesouros: adiciona novos no final, remove os últimos, e ordena por valor.' },
          { speaker: 'dragon', text: 'append/push adiciona no final. pop remove o último. sort ordena. len/length diz o tamanho. São as operações básicas de um array.' },
        ],
        concept: {
          title: 'Operacoes com Arrays',
          text: 'append/push: adiciona no final. pop: remove o último. sort: ordena. len: tamanho do array.',
        },
        codeStructure: {
          title: 'Operacoes Basicas de Array',
          lines: [
            { code: 'mochila = ["mapa", "bussola"]', label: 'ARRAY INICIAL', explain: 'Cria um array com 2 itens. Indices: 0 (mapa), 1 (bussola).' },
            { code: 'mochila.append("pocao")', label: 'APPEND', explain: 'Adiciona "poção" no FINAL do array. Agora tem 3 itens. Equivalente a push() em JS.' },
            { code: 'mochila.pop()', label: 'POP', explain: 'Remove e retorna o ÚLTIMO elemento ("poção"). O array volta a ter 2 itens.' },
            { code: 'mochila.sort()', label: 'SORT', explain: 'Ordena os elementos em ordem alfabetica. ["bussola", "mapa"].' },
            { code: 'print(len(mochila))', label: 'LEN', explain: 'Retorna 2, o número de elementos. Em JS, usa-se mochila.length.' },
          ],
        },
      },
      {
        id: 6,
        type: 'interactive',
        title: 'O Tesouro Escondido',
        narrative: [
          { speaker: 'dragon', text: 'Ha um tesouro escondido que só aparece se você imprimir o nome correto. Crie variável "gemas" com valor "Rubi" e imprima "Tesouro: {gemas}".' },
        ],
        challenge: {
          description: 'Organize os blocos: crie variável "gemas" com valor "Rubi", imprima "Tesouro: {gemas}".',
          expectedBlocks: ['variable', 'print'],
          expectedParams: {
            variable: { name: 'gemas', value: 'Rubi' },
            print: { value: 'Tesouro: {gemas}' },
          },
          expectedOutput: 'Tesouro: Rubi',
          testInput: '',
        },
      },
      {
        id: 7,
        type: 'practice',
        title: 'A Heranca',
        narrative: [
          { speaker: 'dragon', text: 'Você provou seu valor! Como herança, escreva um programa que le 5 números em um array e imprime o maior deles.' },
        ],
        description: 'Escreva um programa que le 5 números em um array e imprime o maior valor.',
        exerciseRoute: '/exercício',
        blockRoute: '/exercício-blocos',
      },
    ],
  },

  'algoritmos-classicos': {
    title: 'Algoritmos Classicos',
    difficulty: 'AVANCADO',
    diffColor: 'border-rose-400 text-rose-300',
    xp: 600,
    chapter: 'Capitulo 6: O Arquivo Perdido',
    lessons: [
      {
        id: 1,
        type: 'story',
        title: 'A Biblioteca Antiga',
        narrative: [
          { speaker: 'narrator', text: 'No coracao da montanha, você descobre a Biblioteca Antiga, onde os primeiros programadores registraram seus algoritmos em paredes de pedra.' },
          { speaker: 'archivist', text: 'Um algoritmo é uma sequência finita de instruções que resolve um problema. Mas nem todos são iguais: alguns são rápidos, outros lentos.' },
          { speaker: 'archivist', text: 'A notação Big-O mede a eficiência. O(1) é instantâneo. O(n) cresce linearmente. O(n^2) é lento para grandes entradas. O(log n) e muito eficiente.' },
        ],
        concept: {
          title: 'O que são Algoritmos?',
          text: 'Algoritmo: sequência finita de instruções. Big-O mede eficiência: O(1) constante, O(n) linear, O(n^2) quadrático, O(log n) logarítmico.',
        },
        codeStructure: {
          title: 'Estrutura de um Algoritmo',
          lines: [
            { code: 'def encontrar_maior(números):', label: 'FUNÇÃO', explain: 'Define um algoritmo: recebe um array de números.' },
            { code: '    maior = números[0]', label: 'INICIALIZACAO', explain: 'Começa assumindo que o primeiro é o maior. Precisamos de um ponto de partida.' },
            { code: '    for num in números:', label: 'PERCURSO', explain: 'Percorre cada elemento do array. O(n) faz n operações.' },
            { code: '        if num > maior:', label: 'COMPARACAO', explain: 'Compara cada número com o maior encontrado até agora.' },
            { code: '            maior = num', label: 'ATUALIZACAO', explain: 'Se achou um maior, atualiza. Ao final, maior contem o resultado.' },
            { code: '    return maior', label: 'RETORNO', explain: 'Devolve o resultado. O algoritmo faz n comparações: complexidade O(n).' },
          ],
        },
      },
      {
        id: 2,
        type: 'story',
        title: 'A Busca',
        narrative: [
          { speaker: 'narrator', text: 'O arquivista precisa encontrar um livro em uma estante com milhares de volumes. Ele mostra dois metodos.' },
          { speaker: 'archivist', text: 'Busca linear: pega cada livro e verifica. Funciona mas e lento. O(n). Se houver 1000 livros, no pior caso verifica 1000.' },
          { speaker: 'archivist', text: 'Busca binaria: se os livros estiverem ordenados, va ao meio. Se o que você quer vem antes, descarte a metade de tras. Repita. O(log n). Para 1000 livros, são cerca de 10 passos!' },
        ],
        concept: {
          title: 'Algoritmos de Busca',
          text: 'Linear: percorre tudo, O(n). Binaria: divide ao meio, O(log n), mas exige array ordenado.',
        },
        codeStructure: {
          title: 'Busca Linear x Busca Binaria',
          lines: [
            { code: 'def busca_linear(arr, alvo):', label: 'LINEAR - CABECA', explain: 'Recebe um array e um valor a procurar.' },
            { code: '    for i in range(len(arr)):', label: 'LINEAR - PERCURSO', explain: 'Verifica cada posição, uma por uma. O(n): no pior caso, percorre tudo.' },
            { code: '        if arr[i] == alvo:', label: 'LINEAR - COMPARACAO', explain: 'Compara o elemento atual com o alvo.' },
            { code: '            return i', label: 'LINEAR - RESULTADO', explain: 'Se achou, retorna o índice. Se não, continua até o fim.' },
            { code: '', label: '', explain: '' },
            { code: 'def busca_binaria(arr, alvo):', label: 'BINARIA - CABECA', explain: 'Exige array ORDENADO. Divide o problema pela metade a cada passo.' },
            { code: '    início, fim = 0, len(arr) - 1', label: 'BINARIA - LIMITES', explain: 'Define os limites da área de busca: todo o array inicialmente.' },
            { code: '    while início <= fim:', label: 'BINARIA - LACO', explain: 'Repete enquanto houver área de busca. O(log n): a área diminui pela metade.' },
            { code: '        meio = (início + fim) // 2', label: 'BINARIA - MEIO', explain: 'Calcula o índice do meio da área atual.' },
            { code: '        if arr[meio] == alvo:', label: 'BINARIA - ACHOU', explain: 'Se o elemento do meio for o alvo, retorna o índice.' },
            { code: '        elif arr[meio] < alvo:', label: 'BINARIA - DIREITA', explain: 'Se o meio for menor, descarta a metade esquerda: início = meio + 1.' },
            { code: '        else:', label: 'BINARIA - ESQUERDA', explain: 'Se o meio for maior, descarta a metade direita: fim = meio - 1.' },
          ],
        },
      },
      {
        id: 3,
        type: 'quiz',
        title: 'O Teste do Arquivista',
        narrative: [
          { speaker: 'archivist', text: 'Prove que compreende as buscas antes de acessar o arquivo secreto.' },
        ],
        questions: [
          {
            question: 'A busca binaria exige que o array esteja:',
            options: ['Vazio', 'Ordenado', 'Invertido', 'Sem repetidos'],
            correct: 1,
            feedback: 'Correto! Sem ordenação, a busca binaria não funciona.',
          },
          {
            question: 'A complexidade da busca linear e:',
            options: ['O(1)', 'O(log n)', 'O(n)', 'O(n^2)'],
            correct: 2,
            feedback: 'Exato! No pior caso, percorre todos os n elementos.',
          },
          {
            question: 'Para 1000 elementos, a busca binaria faz cerca de:',
            options: ['1000 passos', '500 passos', '10 passos', '1 passo'],
            correct: 2,
            feedback: 'Isso! O(log 1000) e aproximadamente 10. Muito mais rápido!',
          },
        ],
      },
      {
        id: 4,
        type: 'story',
        title: 'A Sala de Ordenacao',
        narrative: [
          { speaker: 'narrator', text: 'O arquivista leva você a uma sala onde livros desordenados são organizados em estantes.' },
          { speaker: 'archivist', text: 'Bubble sort: compara pares adjacentes e troca. Simples mas lento, O(n^2). Como bolhas, os maiores sobem.' },
          { speaker: 'archivist', text: 'Quick sort: escolhe um pivo, divide os menores de um lado é maiores do outro. Rapido! O(n log n) em média.' },
          { speaker: 'archivist', text: 'Merge sort: divide tudo ao meio até sobrar 1, depois junta ordenando. Também O(n log n), mas estavel.' },
        ],
        concept: {
          title: 'Algoritmos de Ordenacao',
          text: 'Bubble sort: O(n^2), simples. Quick sort: O(n log n), usa pivo. Merge sort: O(n log n), divide e combina.',
        },
        codeStructure: {
          title: 'Anatomia do Bubble Sort',
          lines: [
            { code: 'def bubble_sort(arr):', label: 'FUNÇÃO', explain: 'Recebe um array desordenado. Ordena in-place (modifica o próprio array).' },
            { code: '    n = len(arr)', label: 'TAMANHO', explain: 'Guarda o tamanho. Determina quantas passadas são necessarias.' },
            { code: '    for i in range(n):', label: 'PASSADAS', explain: 'Faz n passadas pelo array. Cada passada move o maior restante para o fim.' },
            { code: '        for j in range(0, n - i - 1):', label: 'COMPARACOES', explain: 'Compara pares adjacentes. n-i-1 porque o fim já esta ordenado a cada passada.' },
            { code: '            if arr[j] > arr[j + 1]:', label: 'TESTE', explain: 'Se o elemento atual for maior que o próximo, estão fora de ordem.' },
            { code: '                arr[j], arr[j+1] = arr[j+1], arr[j]', label: 'TROCA', explain: 'Troca os dois de lugar. Como bolhas, os maiores "sobem" para o fim.' },
            { code: '    return arr', label: 'RETORNO', explain: 'O array está ordenado. Complexidade: O(n^2) - dois laços aninhados.' },
          ],
        },
      },
      {
        id: 5,
        type: 'interactive',
        title: 'O Pergaminho',
        narrative: [
          { speaker: 'archivist', text: 'Para abrir o pergaminho secreto, crie uma variável "chave" com valor "abrir" e imprima "Acesso liberado: {chave}".' },
        ],
        challenge: {
          description: 'Organize os blocos: crie variável "chave" com valor "abrir", imprima "Acesso liberado: {chave}".',
          expectedBlocks: ['variable', 'print'],
          expectedParams: {
            variable: { name: 'chave', value: 'abrir' },
            print: { value: 'Acesso liberado: {chave}' },
          },
          expectedOutput: 'Acesso liberado: abrir',
          testInput: '',
        },
      },
      {
        id: 6,
        type: 'quiz',
        title: 'O Julgamento Final',
        narrative: [
          { speaker: 'archivist', text: 'O último teste antes de você se tornar um Mestre da Lógica.' },
        ],
        questions: [
          {
            question: 'Bubble sort tem complexidade:',
            options: ['O(n)', 'O(n log n)', 'O(n^2)', 'O(1)'],
            correct: 2,
            feedback: 'Correto! Bubble sort compara pares, por isso e O(n^2).',
          },
          {
            question: 'Qual algoritmo usa um elemento pivo para dividir?',
            options: ['Merge sort', 'Quick sort', 'Bubble sort', 'Selection sort'],
            correct: 1,
            feedback: 'Isso! Quick sort escolhe um pivo e separa menores/maiores.',
          },
          {
            question: 'Qual algoritmo divide ao meio, ordena e depois combina?',
            options: ['Quick sort', 'Bubble sort', 'Merge sort', 'Insertion sort'],
            correct: 2,
            feedback: 'Exato! Merge sort divide, ordena cada metade e junta.',
          },
        ],
      },
      {
        id: 7,
        type: 'practice',
        title: 'A Mestria',
        narrative: [
          { speaker: 'archivist', text: 'Você completou sua jornada! Escreva um programa que ordena um array de 5 números usando qualquer método. Você e agora um Mestre da Lógica!' },
        ],
        description: 'Escreva um programa que ordena um array de 5 números usando qualquer método.',
        exerciseRoute: '/exercício',
        blockRoute: '/exercício-blocos',
      },
    ],
  },
}
