export const TRACKS_DATA = {
  'logica-basica': {
    title: 'Logica Basica',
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
          { speaker: 'narrator', text: 'Na pacata vila de Byteburg, os habitantes viviam em harmonia processando dados dia apos dia. Tudo funcionava em sequencia: acordar, processar, responder, dormir.' },
          { speaker: 'elder', text: 'Jovem aprendiz, voce foi escolhido para dominar a Logica Antiga. Sem ela, nossa vila nao conseguira tomar nenhuma decisao. Veja aquele cao robtico parado na encruzilhada...' },
          { speaker: 'narrator', text: 'O cao robtico precisa decidir: se a bateria esta acima de 50%, ele anda. Se nao, ele dorme. Isso e uma condicao logica.' },
        ],
        concept: {
          title: 'O que e Logica?',
          text: 'Logica de programacao e a arte de organizar pensamentos em instrucoes claras que um computador executa. Todo programa tem 3 pilares: Entrada, Processamento e Saida.',
        },
        codeStructure: {
          title: 'Anatomia de um Programa',
          lines: [
            { code: 'nome = input("Digite seu nome: ")', label: 'ENTRADA', explain: 'input() le dados do teclado e guarda na variavel nome. A variavel e como uma caixa com etiqueta.' },
            { code: 'saudacao = "Ola, " + nome', label: 'PROCESSAMENTO', explain: 'O operador + junta dois textos. O resultado e guardado na variavel saudacao.' },
            { code: 'print(saudacao)', label: 'SAIDA', explain: 'print() mostra o resultado na tela. Toda saida precisa de um comando explicito.' },
          ],
        },
      },
      {
        id: 2,
        type: 'interactive',
        title: 'O Portao de Byteburg',
        narrative: [
          { speaker: 'elder', text: 'Para entrar na vila, voce precisa ativar o portao. Ele so abre se a senha estiver correta. Arraste os blocos na ordem certa para criar a logica do portao!' },
        ],
        challenge: {
          description: 'Organize os blocos para: ler a senha, verificar se e igual a "ABRIR", e imprimir "Portao aberto" se for correta.',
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
          { speaker: 'narrator', text: 'O Conselho dos Ancios convoca voce para testar seu conhecimento. Cada resposta correta aproxima voce de dominar a Logica Antiga.' },
        ],
        questions: [
          {
            question: 'O cao robtico anda se a bateria > 50. Isso e um exemplo de:',
            options: ['Loop', 'Condicao logica', 'Variavel', 'Funcao'],
            correct: 1,
            feedback: 'Exato! O cao avalia uma condicao para decidir o que fazer.',
          },
          {
            question: 'Quais sao os 3 pilares de qualquer programa?',
            options: ['Loop, condicao, funcao', 'Entrada, processamento, saida', 'Codigo, memoria, processador', 'Variavel, constante, array'],
            correct: 1,
            feedback: 'Correto! Todo programa recebe dados, processa e devolve um resultado.',
          },
          {
            question: 'O computador executa instrucoes de forma:',
            options: ['Aleatoria', 'Sequencial e literal', 'Inteligente', 'Paralela sempre'],
            correct: 1,
            feedback: 'Isso! Cada instrucao e executada na ordem, literalmente como escrita.',
          },
        ],
      },
      {
        id: 4,
        type: 'story',
        title: 'A Biblioteca dos Booleanos',
        narrative: [
          { speaker: 'narrator', text: 'Voce chega a Biblioteca dos Booleanos. O guardiao, um antigo computador de cristal, bloqueia a entrada.' },
          { speaker: 'guardian', text: 'Para passar, voce deve compreender os valores da verdade: True e False. Sao apenas dois, mas governam todo o universo digital.' },
          { speaker: 'guardian', text: 'Comparacoes geram booleanos. 5 > 3 gera True. 10 == 5 gera False. 7 != 7 gera False. Domine essas comparacoes e o caminho se abrira.' },
        ],
        concept: {
          title: 'Valores Booleanos',
          text: 'True (verdadeiro) e False (falso) sao a base de toda decisao. Operadores: == (igual), != (diferente), > (maior), < (menor), >= (maior ou igual), <= (menor ou igual).',
        },
        codeStructure: {
          title: 'Comparacoes e Booleanos',
          lines: [
            { code: 'resultado = (5 > 3)', label: 'COMPARACAO', explain: '5 > 3 avalia para True. O resultado True e guardado na variavel resultado.' },
            { code: 'resultado = (10 == 5)', label: 'IGUALDADE', explain: '== verifica se dois valores sao iguais. 10 nao e 5, entao resulta em False.' },
            { code: 'resultado = (7 != 7)', label: 'DIFERENCA', explain: '!= verifica se sao diferentes. 7 e igual a 7, entao resulta em False.' },
            { code: 'print(resultado)', label: 'SAIDA', explain: 'Mostra o valor booleano guardado: True ou False.' },
          ],
        },
      },
      {
        id: 5,
        type: 'interactive',
        title: 'O Cristal da Verdade',
        narrative: [
          { speaker: 'guardian', text: 'Diante de voce ha um cristal que so brilha se suas variaveis forem verdadeiras. Crie uma variavel com valor 10, depois verifique se ela e maior que 5.' },
        ],
        challenge: {
          description: 'Organize os blocos: crie uma variavel "energia" com valor 10, verifique se energia > 5, e imprima "Cristal ativado".',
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
          { speaker: 'guardian', text: 'Antes de liberar a passagem, prove que compreende os operadores logicos AND, OR e NOT.' },
        ],
        questions: [
          {
            question: 'O guardiao diz: "True AND False". Qual o resultado?',
            options: ['True', 'False', 'Erro', 'Depende'],
            correct: 1,
            feedback: 'Correto! AND so e True se AMBAS forem verdadeiras.',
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
        title: 'A Missao Final',
        narrative: [
          { speaker: 'elder', text: 'Voce esta pronto, aprendiz. Volte a vila e crie um programa que le o nome de um viajante e o sauda com "Ola, [nome]!". Use tudo que aprendeu!' },
        ],
        description: 'Escreva um programa que le o nome do usuario e imprime uma saudacao personalizada.',
        exerciseRoute: '/exercicio',
        blockRoute: '/exercicio-blocos',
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
          { speaker: 'narrator', text: 'Apos deixar Byteburg, voce chega a uma bifurcacao na estrada. Um sinal diz: "Se voce tem mapa, va pela direita. Se nao, va pela esquerda."' },
          { speaker: 'elder', text: 'Isso e uma condicional, aprendiz. O programa avalia uma condicao e segue por um de dois caminhos: if (se) ou else (caso contrario).' },
          { speaker: 'narrator', text: 'If significa "se". Else significa "senao". Juntos, eles formam uma bifurcacao no fluxo do seu programa.' },
        ],
        concept: {
          title: 'Estrutura if/else',
          text: 'if (condicao) { executa se verdadeiro } else { executa se falso }. A condicao decide qual caminho o programa segue.',
        },
        codeStructure: {
          title: 'Anatomia do if/else',
          lines: [
            { code: 'tem_mapa = True', label: 'VARIAVEL', explain: 'Guarda True ou False. Essa variavel sera testada pelo if.' },
            { code: 'if tem_mapa:', label: 'CONDICAO if', explain: 'if significa "se". Se tem_mapa for True, o bloco indentado abaixo executa.' },
            { code: '    print("Va pela direita")', label: 'BLOCO if', explain: 'A indentacao (4 espacos) define o que esta dentro do if. So executa se a condicao for True.' },
            { code: 'else:', label: 'ALTERNATIVA', explain: 'else significa "senao". Executa apenas quando o if foi False.' },
            { code: '    print("Va pela esquerda")', label: 'BLOCO else', explain: 'Bloco indentado sob o else. So roda quando a condicao do if era falsa.' },
          ],
        },
      },
      {
        id: 2,
        type: 'interactive',
        title: 'O Guarda da Ponte',
        narrative: [
          { speaker: 'guard', text: 'Pare! Esta ponte so pode ser cruzada por quem tem mais de 18 anos. Prove sua idade digitando-a.' },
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
          { speaker: 'narrator', text: 'Mais adiante, voce encontra tres portas: ouro, prata e bronze. Cada uma exige uma nota diferente para abrir.' },
          { speaker: 'elder', text: 'Quando ha mais de dois caminhos, usamos else if (ou elif). O programa testa cada condicao em ordem e para na primeira que for verdadeira.' },
          { speaker: 'narrator', text: 'Nota >= 9: Porta de Ouro. Nota >= 7: Porta de Prata. Nota >= 5: Porta de Bronze. Senao: Nenhuma porta abre.' },
        ],
        concept: {
          title: 'Else if: Multiplas Condicoes',
          text: 'if (cond1) { ... } else if (cond2) { ... } else if (cond3) { ... } else { ... }. Apenas UM bloco e executado.',
        },
        codeStructure: {
          title: 'Anatomia do elif (else if)',
          lines: [
            { code: 'nota = 8', label: 'VARIAVEL', explain: 'Guarda o valor que sera testado em cada condicao.' },
            { code: 'if nota >= 9:', label: 'CONDICAO 1', explain: 'Se nota for 9 ou mais, executa o bloco abaixo e IGNORA o resto.' },
            { code: '    print("Porta de Ouro")', label: 'BLOCO 1', explain: 'So executa se nota >= 9 for True.' },
            { code: 'elif nota >= 7:', label: 'CONDICAO 2', explain: 'elif = else if. So e testado se a condicao anterior foi False. 8 >= 7 e True.' },
            { code: '    print("Porta de Prata")', label: 'BLOCO 2', explain: 'Executa porque nota=8 satisfaz >= 7. As condicoes abaixo sao puladas.' },
            { code: 'elif nota >= 5:', label: 'CONDICAO 3', explain: 'Nunca e avaliada porque uma condicao anterior ja foi True.' },
            { code: 'else:', label: 'PADRAO', explain: 'So executa se TODAS as condicoes acima forem False.' },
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
            question: 'O bloco else e executado quando a condicao do if e:',
            options: ['Verdadeira', 'Falsa', 'Sempre', 'Nunca'],
            correct: 1,
            feedback: 'Isso! Else so roda quando if nao acontece.',
          },
          {
            question: 'Em if/else if/else, quantos blocos executam no maximo?',
            options: ['Todos', 'Apenas 1', '2', 'Depende da linguagem'],
            correct: 1,
            feedback: 'Exato! Apenas o primeiro que for verdadeiro executa.',
          },
          {
            question: 'Se nota=8 e as condicoes sao: >=9, >=7, >=5. Qual porta abre?',
            options: ['Ouro (>=9)', 'Prata (>=7)', 'Bronze (>=5)', 'Nenhuma'],
            correct: 1,
            feedback: 'Correto! 8 nao e >=9, mas e >=7, entao a Porta de Prata abre.',
          },
        ],
      },
      {
        id: 5,
        type: 'interactive',
        title: 'O Mercador de Switch',
        narrative: [
          { speaker: 'merchant', text: 'Ola viajante! Compre uma pocao: 1 para vida, 2 para mana, 3 para forca. Digite o numero da pocao desejada.' },
        ],
        challenge: {
          description: 'Organize os blocos: le a escolha, verifique se escolha == 1, e imprima "Pocao de Vida".',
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
          { speaker: 'elder', text: 'Voce chegou ao fim da encruzilhada. Agora crie um programa completo que le a idade e diz se a pessoa e crianca, adolescente, adulto ou idoso.' },
        ],
        description: 'Escreva um programa que le a idade e classifica: 0-12 crianca, 13-17 adolescente, 18-59 adulto, 60+ idoso.',
        exerciseRoute: '/exercicio',
        blockRoute: '/exercicio-blocos',
      },
      {
        id: 7,
        type: 'quiz',
        title: 'O Teste do Conselho',
        narrative: [
          { speaker: 'narrator', text: 'O Conselho faz um ultimo teste antes de liberar sua passagem para o proximo capitulo.' },
        ],
        questions: [
          {
            question: 'Switch case serve para:',
            options: ['Criar loops', 'Comparar uma variavel com varios valores fixos', 'Definir funcoes', 'Somar numeros'],
            correct: 1,
            feedback: 'Correto! Switch e uma alternativa ao if/else if para valores fixos.',
          },
          {
            question: 'O comando break em um switch:',
            options: ['Pula para o proximo case', 'Sai do switch', 'Reinicia', 'Nao faz nada'],
            correct: 1,
            feedback: 'Isso! Break impede que a execucao continue nos proximos cases.',
          },
        ],
      },
    ],
  },

  'lacos-repeticao': {
    title: 'Lacos de Repeticao',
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
          { speaker: 'narrator', text: 'Voce encontra uma torre que parece nao ter fim. Cada andar tem um cristal que precisa ser coletado. Sao 10 andares.' },
          { speaker: 'guide', text: 'Nao escreva "colete cristal" 10 vezes! Use um laco while: ele repete enquanto a condicao for verdadeira.' },
          { speaker: 'guide', text: 'while (andar <= 10) { colete_cristal(); andar++; }. A condicao e verificada ANTES de cada repeticao.' },
        ],
        concept: {
          title: 'Laco While',
          text: 'while (condicao) { bloco }. Repete enquanto a condicao for True. Se for False desde o inicio, o bloco nunca executa. Cuidado com loops infinitos!',
        },
        codeStructure: {
          title: 'Anatomia do while',
          lines: [
            { code: 'andar = 1', label: 'INICIALIZACAO', explain: 'Cria um contador comecando em 1. Essa variavel controla quantas vezes o laco repete.' },
            { code: 'while andar <= 10:', label: 'CONDICAO', explain: 'while significa "enquanto". O bloco repete ENQUANTO andar <= 10 for True.' },
            { code: '    print("Andar", andar)', label: 'CORPO DO LACO', explain: 'Indentado sob o while. Executa a cada repeticao.' },
            { code: '    andar = andar + 1', label: 'INCREMENTO', explain: 'CRITICAL: aumenta andar em 1 a cada volta. Sem isso, andar nunca muda e o laco seria infinito!' },
          ],
        },
      },
      {
        id: 2,
        type: 'interactive',
        title: 'Os Cristais da Torre',
        narrative: [
          { speaker: 'guide', text: 'A torre tem 5 cristais. Use um laco para repetir a coleta 5 vezes e imprimir "Cristal coletado" a cada iteracao.' },
        ],
        challenge: {
          description: 'Organize os blocos: use um loop com count 5 e um print "Cristal coletado" dentro da logica.',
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
          { speaker: 'narrator', text: 'No topo da torre, um relogio magico conta de 0 a 9. Cada numero aparece em um display de cristal.' },
          { speaker: 'guide', text: 'Quando sabemos exatamente quantas vezes repetir, usamos o for. Ele tem 3 partes: inicio, condicao e incremento.' },
          { speaker: 'guide', text: 'for (int i = 0; i < 10; i++) { print(i); }. Inicia em 0, repete enquanto i < 10, incrementa i apos cada volta.' },
        ],
        concept: {
          title: 'Laco For',
          text: 'for (inicializacao; condicao; incremento) { bloco }. Ideal quando sabemos o numero exato de repeticoes.',
        },
        codeStructure: {
          title: 'Anatomia do for',
          lines: [
            { code: 'for i in range(10):', label: 'CABECA DO FOR', explain: 'range(10) gera os numeros 0 a 9. A variavel i recebe cada valor, um por vez.' },
            { code: '    print(i)', label: 'CORPO DO LACO', explain: 'Indentado sob o for. Executa uma vez para cada valor de i (0, 1, 2, ..., 9).' },
            { code: '', label: '', explain: 'Equivalente em C/Java: for (int i = 0; i < 10; i++) { print(i); }' },
            { code: '', label: '3 PARTES DO FOR EM C:', explain: '1) int i = 0 (inicio) 2) i < 10 (condicao) 3) i++ (incremento)' },
          ],
        },
      },
      {
        id: 4,
        type: 'quiz',
        title: 'O Enigma do Relogio',
        narrative: [
          { speaker: 'guide', text: 'O relogio so desbloqueia se voce provar que entende os lacos.' },
        ],
        questions: [
          {
            question: 'O laco while verifica a condicao:',
            options: ['Depois de executar', 'Antes de executar', 'Nunca', 'A cada 2 voltas'],
            correct: 1,
            feedback: 'Correto! While testa antes. Se for False, o bloco nao roda nenhuma vez.',
          },
          {
            question: 'for(int i=0; i<5; i++) quantas vezes repete?',
            options: ['4', '5', '6', 'Infinito'],
            correct: 1,
            feedback: 'Exato! i comeca em 0 e vai ate 4 (0,1,2,3,4) = 5 vezes.',
          },
          {
            question: 'O que causa um loop infinito?',
            options: ['Condicao nunca fica falsa', 'Falta de print', 'Excesso de memoria', 'Falta de variavel'],
            correct: 0,
            feedback: 'Isso! Se a condicao sempre e True, o laco nunca para.',
          },
        ],
      },
      {
        id: 5,
        type: 'story',
        title: 'A Armadilha',
        narrative: [
          { speaker: 'narrator', text: 'De repente, voce pisa em uma armadilha! Espinhos surgem do chao. Voce precisa parar o laco imediatamente.' },
          { speaker: 'guide', text: 'break! Ele interrompe o laco na hora, nao importa a condicao. Ja o continue pula apenas a iteracao atual e vai para a proxima.' },
        ],
        concept: {
          title: 'Break e Continue',
          text: 'break: sai do laco imediatamente. continue: pula a iteracao atual e continua na proxima.',
        },
        codeStructure: {
          title: 'Anatomia do break e continue',
          lines: [
            { code: 'for i in range(10):', label: 'LACO', explain: 'Repete 10 vezes (i de 0 a 9).' },
            { code: '    if i == 5:', label: 'CONDICAO DE PARADA', explain: 'Verifica se i chegou a 5.' },
            { code: '        break', label: 'BREAK', explain: 'Interrompe o laco IMEDIATAMENTE. Nao executa mais nenhuma iteracao, mesmo faltando 5.' },
            { code: '    if i == 2:', label: 'CONDICAO DE PULO', explain: 'Verifica se i e 2.' },
            { code: '        continue', label: 'CONTINUE', explain: 'Pula apenas ESTA iteracao. O laco continua com i=3. O print abaixo nao executa para i=2.' },
            { code: '    print(i)', label: 'CORPO', explain: 'Mostra i. Sera pulado quando continue age. Sera parado quando break age.' },
          ],
        },
      },
      {
        id: 6,
        type: 'interactive',
        title: 'A Fuga da Armadilha',
        narrative: [
          { speaker: 'guide', text: 'Voce precisa repetir 10 vezes, mas parar quando encontrar "fuga". Crie um laco de 3 e imprima "Procurando saida".' },
        ],
        challenge: {
          description: 'Organize os blocos: use um loop com count 3 e imprima "Procurando saida".',
          expectedBlocks: ['loop', 'print'],
          expectedParams: {
            loop: { count: '3' },
            print: { value: 'Procurando saida' },
          },
          expectedOutput: 'Procurando saida\nProcurando saida\nProcurando saida',
          testInput: '',
        },
      },
      {
        id: 7,
        type: 'practice',
        title: 'A Escalada Final',
        narrative: [
          { speaker: 'guide', text: 'Voce alcancou o topo da torre! Agora crie um programa que le 5 numeros e imprime a soma de todos.' },
        ],
        description: 'Escreva um programa que le 5 numeros e imprime a soma total.',
        exerciseRoute: '/exercicio',
        blockRoute: '/exercicio-blocos',
      },
    ],
  },

  'funcoes': {
    title: 'Funcoes e Abstracao',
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
          { speaker: 'narrator', text: 'Na cidade de Codenvale, existe a Guilda dos Artesaos. Cada artesao domina uma tecnica: forjar espadas, criar pocoes, consertar armaduras.' },
          { speaker: 'master', text: 'Cada tecnica que dominamos e como uma funcao: um bloco de codigo reutilizavel que faz uma tarefa especifica. Em vez de repetir os mesmos passos, chamamos a funcao.' },
          { speaker: 'master', text: 'Por exemplo, forjarEspada(material, temperatura) retorna uma espada. Os parenteses recebem parametros (entradas) e o return devolve o resultado.' },
        ],
        concept: {
          title: 'O que sao Funcoes?',
          text: 'Funcoes sao blocos reutilizaveis. Recebem parametros (entradas), processam e retornam um resultado com a palavra return.',
        },
        codeStructure: {
          title: 'Anatomia de uma Funcao',
          lines: [
            { code: 'def forjar_espada(material, temperatura):', label: 'CABECA DA FUNCAO', explain: 'def cria a funcao. O nome e forjar_espada. Entre parenteses estao os PARAMETROS (entradas).' },
            { code: '    if temperatura > 1000:', label: 'CORPO', explain: 'Indentado sob o def. Tudo aqui e o codigo que a funcao executa quando chamada.' },
            { code: '        return material + " forjada"', label: 'RETORNO', explain: 'return devolve o resultado e encerra a funcao. Quem chamou recebe esse valor.' },
            { code: '    return "falhou"', label: 'RETORNO ALTERNATIVO', explain: 'Se a temperatura for baixa, retorna "falhou".' },
            { code: 'espada = forjar_espada("ferro", 1200)', label: 'CHAMADA', explain: 'Chama a funcao passando "ferro" e 1200. O resultado e guardado em espada.' },
          ],
        },
      },
      {
        id: 2,
        type: 'interactive',
        title: 'A Forja',
        narrative: [
          { speaker: 'master', text: 'Va ate a forja! Crie uma variavel "metal" com valor "ferro", e imprima "Forjando: {metal}" para ver a magia acontecer.' },
        ],
        challenge: {
          description: 'Organize os blocos: crie variavel "metal" com valor "ferro", imprima "Forjando: {metal}".',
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
        title: 'Parametros: Os Ingredientes',
        narrative: [
          { speaker: 'narrator', text: 'O mestre artesao mostra como criar pocoes. Cada pocao precisa de ingredientes diferentes, mas o processo e o mesmo.' },
          { speaker: 'master', text: 'Os parametros sao como ingredientes da receita. criarPocao(agua, erva) mistura os dois. O return entrega a pocao pronta.' },
          { speaker: 'master', text: 'Sem return, a funcao faz algo mas nao devolve nada. Como um artesao que forja mas nao entrega a espada.' },
        ],
        concept: {
          title: 'Parametros e Retorno',
          text: 'Parametros: entradas da funcao. return: o valor que a funcao devolve apos processar.',
        },
        codeStructure: {
          title: 'Parametros x Argumentos x Retorno',
          lines: [
            { code: 'def criar_pocao(agua, erva):', label: 'PARAMETROS', explain: 'agua e erva sao PARAMETROS: espacos reservados para valores que serao passados.' },
            { code: '    mistura = agua + " + " + erva', label: 'PROCESSAMENTO', explain: 'Usa os parametros como variaveis dentro da funcao.' },
            { code: '    return mistura', label: 'RETORNO', explain: 'Devolve o resultado. Sem return, a funcao executa mas nao entrega nada.' },
            { code: 'pocao = criar_pocao("agua pura", "erva magica")', label: 'ARGUMENTOS', explain: '"agua pura" e "erva magica" sao ARGUMENTOS: os valores reais passados aos parametros.' },
            { code: 'print(pocao)', label: 'USO DO RETORNO', explain: 'Mostra o valor que a funcao retornou: "agua pura + erva magica".' },
          ],
        },
      },
      {
        id: 4,
        type: 'quiz',
        title: 'O Exame da Guilda',
        narrative: [
          { speaker: 'master', text: 'Para entrar oficialmente na Guilda, prove seu conhecimento sobre funcoes.' },
        ],
        questions: [
          {
            question: 'O que sao parametros de uma funcao?',
            options: ['O retorno', 'As entradas que a funcao recebe', 'O nome da funcao', 'Variaveis globais'],
            correct: 1,
            feedback: 'Correto! Parametros sao as entradas, como ingredientes de uma receita.',
          },
          {
            question: 'A palavra return serve para:',
            options: ['Repetir a funcao', 'Devolver um valor', 'Imprimir na tela', 'Criar variaveis'],
            correct: 1,
            feedback: 'Isso! Return devolve o resultado da funcao.',
          },
          {
            question: 'Por que usamos funcoes?',
            options: ['Para complicar o codigo', 'Para reutilizar codigo e dividir problemas', 'Para usar mais memoria', 'Nenhuma alternativa'],
            correct: 1,
            feedback: 'Exato! Funcoes evitam repeticao e organizam o codigo.',
          },
        ],
      },
      {
        id: 5,
        type: 'story',
        title: 'Escopo: A Sala Secreta',
        narrative: [
          { speaker: 'narrator', text: 'O mestre mostra uma sala secreta dentro da oficina. "Tudo o que esta dentro desta sala so existe aqui dentro", diz ele.' },
          { speaker: 'master', text: 'Variaveis criadas dentro de uma funcao sao locais: so existem dentro dela. Variaveis fora sao globais: todos podem acessar.' },
          { speaker: 'master', text: 'Mas cuidado! Variaveis globais em excesso sao como ferramentas espalhadas pela oficina toda. Facil de perder, dificil de organizar.' },
        ],
        concept: {
          title: 'Escopo de Variaveis',
          text: 'Locais: existem apenas dentro da funcao. Globais: acessiveis de qualquer lugar. Evite globais em excesso.',
        },
        codeStructure: {
          title: 'Escopo Local x Global',
          lines: [
            { code: 'ferramenta_global = "martelo"', label: 'VARIAVEL GLOBAL', explain: 'Criada FORA de qualquer funcao. Todas as funcoes podem acessa-la.' },
            { code: 'def consertar():', label: 'DEFINICAO', explain: 'Cria a funcao consertar sem parametros.' },
            { code: '    ferramenta_local = "chave de fenda"', label: 'VARIAVEL LOCAL', explain: 'Criada DENTRO da funcao. So existe aqui. Fora da funcao, nao existe.' },
            { code: '    print(ferramenta_global)', label: 'ACESSO GLOBAL', explain: 'A funcao consegue ler a variavel global.' },
            { code: '    print(ferramenta_local)', label: 'ACESSO LOCAL', explain: 'A funcao le sua propria variavel local.' },
            { code: 'print(ferramenta_local)', label: 'ERRO!', explain: 'Tentar acessar ferramenta_local fora da funcao causa erro: ela nao existe aqui.' },
          ],
        },
      },
      {
        id: 6,
        type: 'interactive',
        title: 'A Pocao Perfeita',
        narrative: [
          { speaker: 'master', text: 'Crie uma variavel "ingrediente" com valor "erva-magica" e imprima "Pocao criada com: {ingrediente}".' },
        ],
        challenge: {
          description: 'Organize os blocos: crie variavel "ingrediente" com valor "erva-magica", imprima "Pocao criada com: {ingrediente}".',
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
          { speaker: 'master', text: 'Voce esta pronto para criar sua obra-prima! Escreva uma funcao que recebe um numero e retorna True se for par, False se for impar.' },
        ],
        description: 'Escreva uma funcao que recebe um numero e retorna True se par, False se impar.',
        exerciseRoute: '/exercicio',
        blockRoute: '/exercicio-blocos',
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
          { speaker: 'narrator', text: 'Apos dias de jornada, voce encontra a caverna do dragao Pixelion. Dentro, ha pilhas e pilhas de tesouros organizados em sequencia.' },
          { speaker: 'dragon', text: 'Cada tesouro esta em uma posicao. O primeiro esta na posicao 0, o segundo na 1, o terceiro na 2... Isso e um array!' },
          { speaker: 'dragon', text: 'Um array armazena varios valores em uma unica variavel. O indice comeca em ZERO, nao em um. Lembre-se disso!' },
        ],
        concept: {
          title: 'O que sao Arrays?',
          text: 'Arrays armazenam multiplos valores em uma variavel. Acesso por indice que comeca em 0. Ex: tesouros[0] e o primeiro item.',
        },
        codeStructure: {
          title: 'Anatomia de um Array',
          lines: [
            { code: 'tesouros = ["Ouro", "Prata", "Bronze"]', label: 'CRIACAO', explain: 'Colchetes [] criam um array com 3 valores. Cada valor tem uma posicao chamada indice.' },
            { code: 'print(tesouros[0])', label: 'ACESSO INDICE 0', explain: 'O INDICE 0 e sempre o PRIMEIRO elemento. Mostra "Ouro".' },
            { code: 'print(tesouros[1])', label: 'ACESSO INDICE 1', explain: 'Indice 1 e o SEGUNDO elemento. Mostra "Prata".' },
            { code: 'print(tesouros[2])', label: 'ACESSO INDICE 2', explain: 'Indice 2 e o TERCEIRO elemento. Mostra "Bronze". O ultimo indice e sempre tamanho-1.' },
            { code: 'print(len(tesouros))', label: 'TAMANHO', explain: 'len() retorna 3, o numero de elementos. Indices validos: 0, 1, 2.' },
          ],
        },
      },
      {
        id: 2,
        type: 'interactive',
        title: 'O Primeiro Tesouro',
        narrative: [
          { speaker: 'dragon', text: 'O tesouro mais valioso esta na posicao 0. Crie uma variavel "tesouro" com valor "Ouro" e imprima "Encontrei: {tesouro}".' },
        ],
        challenge: {
          description: 'Organize os blocos: crie variavel "tesouro" com valor "Ouro", imprima "Encontrei: {tesouro}".',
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
          { speaker: 'dragon', text: 'Para ver todos, voce nao olha um por um manualmente. Usa um laco para percorrer o array! for (item in espelhos) { print(item) }.' },
          { speaker: 'dragon', text: 'O laco passa por cada elemento automaticamente. O indice vai de 0 ate tamanho-1.' },
        ],
        concept: {
          title: 'Percorrendo Arrays',
          text: 'Use um laco for para visitar cada elemento. O indice vai de 0 ate tamanho-1.',
        },
        codeStructure: {
          title: 'Percorrendo Arrays com for',
          lines: [
            { code: 'espelhos = ["ruby", "safira", "esmeralda", "topazio"]', label: 'ARRAY', explain: 'Um array com 4 elementos. Indices de 0 a 3.' },
            { code: 'for item in espelhos:', label: 'FOR-EACH', explain: 'Percorre cada elemento automaticamente. A variavel item recebe cada valor do array.' },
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
            question: 'O primeiro indice de um array e:',
            options: ['1', '0', '-1', 'Depende do tamanho'],
            correct: 1,
            feedback: 'Correto! Arrays comecam no indice 0, sempre.',
          },
          {
            question: 'Um array de tamanho 5 tem indices de:',
            options: ['1 a 5', '0 a 4', '0 a 5', '1 a 4'],
            correct: 1,
            feedback: 'Exato! 0, 1, 2, 3, 4. Cinco elementos, indices 0 a 4.',
          },
          {
            question: 'Para percorrer todos os elementos de um array, usamos:',
            options: ['if/else', 'Um laco for', 'Uma funcao', 'Switch case'],
            correct: 1,
            feedback: 'Isso! O laco for passa por cada elemento do array.',
          },
        ],
      },
      {
        id: 5,
        type: 'story',
        title: 'A Transformacao',
        narrative: [
          { speaker: 'narrator', text: 'O dragao mostra como ele reorganiza seus tesouros: adiciona novos no final, remove os ultimos, e ordena por valor.' },
          { speaker: 'dragon', text: 'append/push adiciona no final. pop remove o ultimo. sort ordena. len/length diz o tamanho. Sao as operacoes basicas de um array.' },
        ],
        concept: {
          title: 'Operacoes com Arrays',
          text: 'append/push: adiciona no final. pop: remove o ultimo. sort: ordena. len: tamanho do array.',
        },
        codeStructure: {
          title: 'Operacoes Basicas de Array',
          lines: [
            { code: 'mochila = ["mapa", "bussola"]', label: 'ARRAY INICIAL', explain: 'Cria um array com 2 itens. Indices: 0 (mapa), 1 (bussola).' },
            { code: 'mochila.append("pocao")', label: 'APPEND', explain: 'Adiciona "pocao" no FINAL do array. Agora tem 3 itens. Equivalente a push() em JS.' },
            { code: 'mochila.pop()', label: 'POP', explain: 'Remove e retorna o ULTIMO elemento ("pocao"). O array volta a ter 2 itens.' },
            { code: 'mochila.sort()', label: 'SORT', explain: 'Ordena os elementos em ordem alfabetica. ["bussola", "mapa"].' },
            { code: 'print(len(mochila))', label: 'LEN', explain: 'Retorna 2, o numero de elementos. Em JS, usa-se mochila.length.' },
          ],
        },
      },
      {
        id: 6,
        type: 'interactive',
        title: 'O Tesouro Escondido',
        narrative: [
          { speaker: 'dragon', text: 'Ha um tesouro escondido que so aparece se voce imprimir o nome correto. Crie variavel "gemas" com valor "Rubi" e imprima "Tesouro: {gemas}".' },
        ],
        challenge: {
          description: 'Organize os blocos: crie variavel "gemas" com valor "Rubi", imprima "Tesouro: {gemas}".',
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
          { speaker: 'dragon', text: 'Voce provou seu valor! Como heranca, escreva um programa que le 5 numeros em um array e imprime o maior deles.' },
        ],
        description: 'Escreva um programa que le 5 numeros em um array e imprime o maior valor.',
        exerciseRoute: '/exercicio',
        blockRoute: '/exercicio-blocos',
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
          { speaker: 'narrator', text: 'No coracao da montanha, voce descobre a Biblioteca Antiga, onde os primeiros programadores registraram seus algoritmos em paredes de pedra.' },
          { speaker: 'archivist', text: 'Um algoritmo e uma sequencia finita de instrucoes que resolve um problema. Mas nem todos sao iguais: alguns sao rapidos, outros lentos.' },
          { speaker: 'archivist', text: 'A notacao Big-O mede a eficiencia. O(1) e instantaneo. O(n) cresce linearmente. O(n^2) e lento para grandes entradas. O(log n) e muito eficiente.' },
        ],
        concept: {
          title: 'O que sao Algoritmos?',
          text: 'Algoritmo: sequencia finita de instrucoes. Big-O mede eficiencia: O(1) constante, O(n) linear, O(n^2) quadratico, O(log n) logaritmico.',
        },
        codeStructure: {
          title: 'Estrutura de um Algoritmo',
          lines: [
            { code: 'def encontrar_maior(numeros):', label: 'FUNCAO', explain: 'Define um algoritmo: recebe um array de numeros.' },
            { code: '    maior = numeros[0]', label: 'INICIALIZACAO', explain: 'Comeca assumindo que o primeiro e o maior. Precisamos de um ponto de partida.' },
            { code: '    for num in numeros:', label: 'PERCURSO', explain: 'Percorre cada elemento do array. O(n) faz n operacoes.' },
            { code: '        if num > maior:', label: 'COMPARACAO', explain: 'Compara cada numero com o maior encontrado ate agora.' },
            { code: '            maior = num', label: 'ATUALIZACAO', explain: 'Se achou um maior, atualiza. Ao final, maior contem o resultado.' },
            { code: '    return maior', label: 'RETORNO', explain: 'Devolve o resultado. O algoritmo faz n comparacoes: complexidade O(n).' },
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
          { speaker: 'archivist', text: 'Busca binaria: se os livros estiverem ordenados, va ao meio. Se o que voce quer vem antes, descarte a metade de tras. Repita. O(log n). Para 1000 livros, sao cerca de 10 passos!' },
        ],
        concept: {
          title: 'Algoritmos de Busca',
          text: 'Linear: percorre tudo, O(n). Binaria: divide ao meio, O(log n), mas exige array ordenado.',
        },
        codeStructure: {
          title: 'Busca Linear x Busca Binaria',
          lines: [
            { code: 'def busca_linear(arr, alvo):', label: 'LINEAR - CABECA', explain: 'Recebe um array e um valor a procurar.' },
            { code: '    for i in range(len(arr)):', label: 'LINEAR - PERCURSO', explain: 'Verifica cada posicao, uma por uma. O(n): no pior caso, percorre tudo.' },
            { code: '        if arr[i] == alvo:', label: 'LINEAR - COMPARACAO', explain: 'Compara o elemento atual com o alvo.' },
            { code: '            return i', label: 'LINEAR - RESULTADO', explain: 'Se achou, retorna o indice. Se nao, continua ate o fim.' },
            { code: '', label: '', explain: '' },
            { code: 'def busca_binaria(arr, alvo):', label: 'BINARIA - CABECA', explain: 'Exige array ORDENADO. Divide o problema pela metade a cada passo.' },
            { code: '    inicio, fim = 0, len(arr) - 1', label: 'BINARIA - LIMITES', explain: 'Define os limites da area de busca: todo o array inicialmente.' },
            { code: '    while inicio <= fim:', label: 'BINARIA - LACO', explain: 'Repete enquanto houver area de busca. O(log n): a area diminui pela metade.' },
            { code: '        meio = (inicio + fim) // 2', label: 'BINARIA - MEIO', explain: 'Calcula o indice do meio da area atual.' },
            { code: '        if arr[meio] == alvo:', label: 'BINARIA - ACHOU', explain: 'Se o elemento do meio for o alvo, retorna o indice.' },
            { code: '        elif arr[meio] < alvo:', label: 'BINARIA - DIREITA', explain: 'Se o meio for menor, descarta a metade esquerda: inicio = meio + 1.' },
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
            feedback: 'Correto! Sem ordenacao, a busca binaria nao funciona.',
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
            feedback: 'Isso! O(log 1000) e aproximadamente 10. Muito mais rapido!',
          },
        ],
      },
      {
        id: 4,
        type: 'story',
        title: 'A Sala de Ordenacao',
        narrative: [
          { speaker: 'narrator', text: 'O arquivista leva voce a uma sala onde livros desordenados sao organizados em estantes.' },
          { speaker: 'archivist', text: 'Bubble sort: compara pares adjacentes e troca. Simples mas lento, O(n^2). Como bolhas, os maiores sobem.' },
          { speaker: 'archivist', text: 'Quick sort: escolhe um pivo, divide os menores de um lado e maiores do outro. Rapido! O(n log n) em media.' },
          { speaker: 'archivist', text: 'Merge sort: divide tudo ao meio ate sobrar 1, depois junta ordenando. Tambem O(n log n), mas estavel.' },
        ],
        concept: {
          title: 'Algoritmos de Ordenacao',
          text: 'Bubble sort: O(n^2), simples. Quick sort: O(n log n), usa pivo. Merge sort: O(n log n), divide e combina.',
        },
        codeStructure: {
          title: 'Anatomia do Bubble Sort',
          lines: [
            { code: 'def bubble_sort(arr):', label: 'FUNCAO', explain: 'Recebe um array desordenado. Ordena in-place (modifica o proprio array).' },
            { code: '    n = len(arr)', label: 'TAMANHO', explain: 'Guarda o tamanho. Determina quantas passadas sao necessarias.' },
            { code: '    for i in range(n):', label: 'PASSADAS', explain: 'Faz n passadas pelo array. Cada passada move o maior restante para o fim.' },
            { code: '        for j in range(0, n - i - 1):', label: 'COMPARACOES', explain: 'Compara pares adjacentes. n-i-1 porque o fim ja esta ordenado a cada passada.' },
            { code: '            if arr[j] > arr[j + 1]:', label: 'TESTE', explain: 'Se o elemento atual for maior que o proximo, estao fora de ordem.' },
            { code: '                arr[j], arr[j+1] = arr[j+1], arr[j]', label: 'TROCA', explain: 'Troca os dois de lugar. Como bolhas, os maiores "sobem" para o fim.' },
            { code: '    return arr', label: 'RETORNO', explain: 'O array esta ordenado. Complexidade: O(n^2) - dois lacos aninhados.' },
          ],
        },
      },
      {
        id: 5,
        type: 'interactive',
        title: 'O Pergaminho',
        narrative: [
          { speaker: 'archivist', text: 'Para abrir o pergaminho secreto, crie uma variavel "chave" com valor "abrir" e imprima "Acesso liberado: {chave}".' },
        ],
        challenge: {
          description: 'Organize os blocos: crie variavel "chave" com valor "abrir", imprima "Acesso liberado: {chave}".',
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
          { speaker: 'archivist', text: 'O ultimo teste antes de voce se tornar um Mestre da Logica.' },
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
          { speaker: 'archivist', text: 'Voce completou sua jornada! Escreva um programa que ordena um array de 5 numeros usando qualquer metodo. Voce e agora um Mestre da Logica!' },
        ],
        description: 'Escreva um programa que ordena um array de 5 numeros usando qualquer metodo.',
        exerciseRoute: '/exercicio',
        blockRoute: '/exercicio-blocos',
      },
    ],
  },
}
