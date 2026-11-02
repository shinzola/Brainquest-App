export function getLangKey(preferredLanguage) {
  const map = { Python: 'py', JavaScript: 'js', Java: 'java', C: 'c' }
  return map[preferredLanguage] || 'py'
}

export function getLangLabel(preferredLanguage) {
  return preferredLanguage || 'Python'
}

export const CODE_EXAMPLES = {
  'logica-basica-1': {
    title: 'Anatomia de um Programa',
    lines: [
      {
        label: 'ENTRADA',
        code: {
          py: `nome = input("Digite seu nome: ")`,
          js: `let nome = prompt("Digite seu nome:");`,
          java: `Scanner sc = new Scanner(System.in);\nString nome = sc.nextLine();`,
          c: `char nome[100];\nscanf("%s", nome);`,
        },
        explain: 'Le dados do teclado e guarda na variavel nome. A variavel e como uma caixa com etiqueta.',
      },
      {
        label: 'PROCESSAMENTO',
        code: {
          py: `saudacao = "Ola, " + nome`,
          js: `let saudacao = "Ola, " + nome;`,
          java: `String saudacao = "Ola, " + nome;`,
          c: `char saudacao[200];\nsprintf(saudacao, "Ola, %s", nome);`,
        },
        explain: 'Junta dois textos em um so. O resultado e guardado na variavel saudacao.',
      },
      {
        label: 'SAIDA',
        code: {
          py: `print(saudacao)`,
          js: `console.log(saudacao);`,
          java: `System.out.println(saudacao);`,
          c: `printf("%s", saudacao);`,
        },
        explain: 'Mostra o resultado na tela. Toda saida precisa de um comando explicito.',
      },
    ],
  },

  'logica-basica-4': {
    title: 'Comparacoes e Booleanos',
    lines: [
      {
        label: 'COMPARACAO',
        code: {
          py: `resultado = (5 > 3)`,
          js: `let resultado = (5 > 3);`,
          java: `boolean resultado = (5 > 3);`,
          c: `int resultado = (5 > 3);`,
        },
        explain: '5 > 3 avalia para verdadeiro. O resultado e guardado na variavel resultado.',
      },
      {
        label: 'IGUALDADE',
        code: {
          py: `resultado = (10 == 5)`,
          js: `resultado = (10 === 5);`,
          java: `resultado = (10 == 5);`,
          c: `resultado = (10 == 5);`,
        },
        explain: 'Verifica se dois valores sao iguais. 10 nao e 5, entao resulta em falso.',
      },
      {
        label: 'DIFERENCA',
        code: {
          py: `resultado = (7 != 7)`,
          js: `resultado = (7 !== 7);`,
          java: `resultado = (7 != 7);`,
          c: `resultado = (7 != 7);`,
        },
        explain: 'Verifica se sao diferentes. 7 e igual a 7, entao resulta em falso.',
      },
      {
        label: 'SAIDA',
        code: {
          py: `print(resultado)`,
          js: `console.log(resultado);`,
          java: `System.out.println(resultado);`,
          c: `printf("%d", resultado);`,
        },
        explain: 'Mostra o valor guardado: verdadeiro ou falso.',
      },
    ],
  },

  'condicionais-1': {
    title: 'Anatomia do if/else',
    lines: [
      {
        label: 'VARIAVEL',
        code: {
          py: `tem_mapa = True`,
          js: `let tem_mapa = true;`,
          java: `boolean tem_mapa = true;`,
          c: `int tem_mapa = 1;`,
        },
        explain: 'Guarda verdadeiro ou falso. Essa variavel sera testada pelo if.',
      },
      {
        label: 'CONDICAO if',
        code: {
          py: `if tem_mapa:`,
          js: `if (tem_mapa) {`,
          java: `if (tem_mapa) {`,
          c: `if (tem_mapa) {`,
        },
        explain: 'if significa "se". Se a condicao for verdadeira, o bloco abaixo executa.',
      },
      {
        label: 'BLOCO if',
        code: {
          py: `    print("Va pela direita")`,
          js: `    console.log("Va pela direita");`,
          java: `    System.out.println("Va pela direita");`,
          c: `    printf("Va pela direita");`,
        },
        explain: 'O bloco de codigo que executa quando a condicao do if e verdadeira.',
      },
      {
        label: 'ALTERNATIVA',
        code: {
          py: `else:`,
          js: `} else {`,
          java: `} else {`,
          c: `} else {`,
        },
        explain: 'else significa "senao". Executa apenas quando o if foi falso.',
      },
      {
        label: 'BLOCO else',
        code: {
          py: `    print("Va pela esquerda")`,
          js: `    console.log("Va pela esquerda");`,
          java: `    System.out.println("Va pela esquerda");`,
          c: `    printf("Va pela esquerda");`,
        },
        explain: 'O bloco que so roda quando a condicao do if era falsa.',
      },
    ],
  },

  'condicionais-3': {
    title: 'Anatomia do elif (else if)',
    lines: [
      {
        label: 'VARIAVEL',
        code: {
          py: `nota = 8`,
          js: `let nota = 8;`,
          java: `int nota = 8;`,
          c: `int nota = 8;`,
        },
        explain: 'Guarda o valor que sera testado em cada condicao.',
      },
      {
        label: 'CONDICAO 1',
        code: {
          py: `if nota >= 9:`,
          js: `if (nota >= 9) {`,
          java: `if (nota >= 9) {`,
          c: `if (nota >= 9) {`,
        },
        explain: 'Se nota for 9 ou mais, executa o bloco abaixo e ignora o resto.',
      },
      {
        label: 'BLOCO 1',
        code: {
          py: `    print("Porta de Ouro")`,
          js: `    console.log("Porta de Ouro");`,
          java: `    System.out.println("Porta de Ouro");`,
          c: `    printf("Porta de Ouro");`,
        },
        explain: 'So executa se a condicao 1 for verdadeira.',
      },
      {
        label: 'CONDICAO 2',
        code: {
          py: `elif nota >= 7:`,
          js: `} else if (nota >= 7) {`,
          java: `} else if (nota >= 7) {`,
          c: `} else if (nota >= 7) {`,
        },
        explain: 'else if so e testado se a condicao anterior foi falsa. 8 >= 7 e verdadeiro.',
      },
      {
        label: 'BLOCO 2',
        code: {
          py: `    print("Porta de Prata")`,
          js: `    console.log("Porta de Prata");`,
          java: `    System.out.println("Porta de Prata");`,
          c: `    printf("Porta de Prata");`,
        },
        explain: 'Executa porque nota=8 satisfaz >= 7. As condicoes abaixo sao puladas.',
      },
      {
        label: 'CONDICAO 3',
        code: {
          py: `elif nota >= 5:`,
          js: `} else if (nota >= 5) {`,
          java: `} else if (nota >= 5) {`,
          c: `} else if (nota >= 5) {`,
        },
        explain: 'Nunca e avaliada porque uma condicao anterior ja foi verdadeira.',
      },
      {
        label: 'PADRAO',
        code: {
          py: `else:`,
          js: `} else {`,
          java: `} else {`,
          c: `} else {`,
        },
        explain: 'So executa se TODAS as condicoes acima forem falsas.',
      },
    ],
  },

  'lacos-repeticao-1': {
    title: 'Anatomia do while',
    lines: [
      {
        label: 'INICIALIZACAO',
        code: {
          py: `andar = 1`,
          js: `let andar = 1;`,
          java: `int andar = 1;`,
          c: `int andar = 1;`,
        },
        explain: 'Cria um contador comecando em 1. Essa variavel controla quantas vezes o laco repete.',
      },
      {
        label: 'CONDICAO',
        code: {
          py: `while andar <= 10:`,
          js: `while (andar <= 10) {`,
          java: `while (andar <= 10) {`,
          c: `while (andar <= 10) {`,
        },
        explain: 'while significa "enquanto". O bloco repete enquanto a condicao for verdadeira.',
      },
      {
        label: 'CORPO DO LACO',
        code: {
          py: `    print("Andar", andar)`,
          js: `    console.log("Andar " + andar);`,
          java: `    System.out.println("Andar " + andar);`,
          c: `    printf("Andar %d", andar);`,
        },
        explain: 'Executa a cada repeticao do laco.',
      },
      {
        label: 'INCREMENTO',
        code: {
          py: `    andar = andar + 1`,
          js: `    andar = andar + 1;`,
          java: `    andar = andar + 1;`,
          c: `    andar = andar + 1;`,
        },
        explain: 'Aumenta andar em 1 a cada volta. Sem isso, o laco seria infinito!',
      },
    ],
  },

  'lacos-repeticao-3': {
    title: 'Anatomia do for',
    lines: [
      {
        label: 'CABECA DO FOR',
        code: {
          py: `for i in range(10):`,
          js: `for (let i = 0; i < 10; i++) {`,
          java: `for (int i = 0; i < 10; i++) {`,
          c: `for (int i = 0; i < 10; i++) {`,
        },
        explain: 'A variavel i recebe cada valor de 0 a 9. O laco repete 10 vezes.',
      },
      {
        label: 'CORPO DO LACO',
        code: {
          py: `    print(i)`,
          js: `    console.log(i);`,
          java: `    System.out.println(i);`,
          c: `    printf("%d", i);`,
        },
        explain: 'Executa uma vez para cada valor de i (0, 1, 2, ..., 9).',
      },
      {
        label: '3 PARTES DO FOR',
        code: {
          py: ``,
          js: ``,
          java: ``,
          c: ``,
        },
        explain: 'O for tem 3 partes: 1) inicializacao (i=0) 2) condicao (i<10) 3) incremento (i++). Python usa range(10) que faz tudo automaticamente.',
      },
    ],
  },

  'lacos-repeticao-5': {
    title: 'break e continue',
    lines: [
      {
        label: 'LACO',
        code: {
          py: `for i in range(10):`,
          js: `for (let i = 0; i < 10; i++) {`,
          java: `for (int i = 0; i < 10; i++) {`,
          c: `for (int i = 0; i < 10; i++) {`,
        },
        explain: 'Repete 10 vezes (i de 0 a 9).',
      },
      {
        label: 'CONDICAO DE PARADA',
        code: {
          py: `    if i == 5:`,
          js: `    if (i === 5) {`,
          java: `    if (i == 5) {`,
          c: `    if (i == 5) {`,
        },
        explain: 'Verifica se i chegou a 5.',
      },
      {
        label: 'BREAK',
        code: {
          py: `        break`,
          js: `        break;`,
          java: `        break;`,
          c: `        break;`,
        },
        explain: 'Interrompe o laco imediatamente. Nao executa mais nenhuma iteracao.',
      },
      {
        label: 'CONDICAO DE PULO',
        code: {
          py: `    if i == 2:`,
          js: `    if (i === 2) {`,
          java: `    if (i == 2) {`,
          c: `    if (i == 2) {`,
        },
        explain: 'Verifica se i e 2.',
      },
      {
        label: 'CONTINUE',
        code: {
          py: `        continue`,
          js: `        continue;`,
          java: `        continue;`,
          c: `        continue;`,
        },
        explain: 'Pula apenas esta iteracao. O laco continua com o proximo valor de i.',
      },
      {
        label: 'CORPO',
        code: {
          py: `    print(i)`,
          js: `    console.log(i);`,
          java: `    System.out.println(i);`,
          c: `    printf("%d", i);`,
        },
        explain: 'Mostra i. Sera pulado quando continue age e parado quando break age.',
      },
    ],
  },

  'funcoes-1': {
    title: 'Anatomia de uma Funcao',
    lines: [
      {
        label: 'CABECA DA FUNCAO',
        code: {
          py: `def forjar_espada(material, temperatura):`,
          js: `function forjarEspada(material, temperatura) {`,
          java: `String forjarEspada(String material, int temperatura) {`,
          c: `char* forjarEspada(char* material, int temperatura) {`,
        },
        explain: 'Cria a funcao. O nome e forjarEspada. Entre parenteses estao os parametros (entradas).',
      },
      {
        label: 'CORPO',
        code: {
          py: `    if temperatura > 1000:`,
          js: `    if (temperatura > 1000) {`,
          java: `    if (temperatura > 1000) {`,
          c: `    if (temperatura > 1000) {`,
        },
        explain: 'O codigo dentro da funcao e executado quando ela e chamada.',
      },
      {
        label: 'RETORNO',
        code: {
          py: `        return material + " forjada"`,
          js: `        return material + " forjada";`,
          java: `        return material + " forjada";`,
          c: `        return strcat(material, " forjada");`,
        },
        explain: 'return devolve o resultado e encerra a funcao. Quem chamou recebe esse valor.',
      },
      {
        label: 'RETORNO ALTERNATIVO',
        code: {
          py: `    return "falhou"`,
          js: `    return "falhou";`,
          java: `    return "falhou";`,
          c: `    return "falhou";`,
        },
        explain: 'Se a temperatura for baixa, retorna "falhou".',
      },
      {
        label: 'CHAMADA',
        code: {
          py: `espada = forjar_espada("ferro", 1200)`,
          js: `let espada = forjarEspada("ferro", 1200);`,
          java: `String espada = forjarEspada("ferro", 1200);`,
          c: `char* espada = forjarEspada("ferro", 1200);`,
        },
        explain: 'Chama a funcao passando argumentos. O resultado e guardado em espada.',
      },
    ],
  },

  'funcoes-3': {
    title: 'Parametros x Argumentos x Retorno',
    lines: [
      {
        label: 'PARAMETROS',
        code: {
          py: `def criar_pocao(agua, erva):`,
          js: `function criarPocao(agua, erva) {`,
          java: `String criarPocao(String agua, String erva) {`,
          c: `char* criarPocao(char* agua, char* erva) {`,
        },
        explain: 'agua e erva sao parametros: espacos reservados para valores que serao passados.',
      },
      {
        label: 'PROCESSAMENTO',
        code: {
          py: `    mistura = agua + " + " + erva`,
          js: `    let mistura = agua + " + " + erva;`,
          java: `    String mistura = agua + " + " + erva;`,
          c: `    char mistura[200];\n    sprintf(mistura, "%s + %s", agua, erva);`,
        },
        explain: 'Usa os parametros como variaveis dentro da funcao.',
      },
      {
        label: 'RETORNO',
        code: {
          py: `    return mistura`,
          js: `    return mistura;`,
          java: `    return mistura;`,
          c: `    return mistura;`,
        },
        explain: 'Devolve o resultado. Sem return, a funcao executa mas nao entrega nada.',
      },
      {
        label: 'ARGUMENTOS',
        code: {
          py: `pocao = criar_pocao("agua pura", "erva magica")`,
          js: `let pocao = criarPocao("agua pura", "erva magica");`,
          java: `String pocao = criarPocao("agua pura", "erva magica");`,
          c: `char* pocao = criarPocao("agua pura", "erva magica");`,
        },
        explain: 'Os valores passados sao argumentos: os valores reais dados aos parametros.',
      },
      {
        label: 'USO DO RETORNO',
        code: {
          py: `print(pocao)`,
          js: `console.log(pocao);`,
          java: `System.out.println(pocao);`,
          c: `printf("%s", pocao);`,
        },
        explain: 'Mostra o valor que a funcao retornou.',
      },
    ],
  },

  'funcoes-5': {
    title: 'Escopo Local x Global',
    lines: [
      {
        label: 'VARIAVEL GLOBAL',
        code: {
          py: `ferramenta_global = "martelo"`,
          js: `let ferramenta_global = "martelo";`,
          java: `static String ferramenta_global = "martelo";`,
          c: `char* ferramenta_global = "martelo";`,
        },
        explain: 'Criada fora de qualquer funcao. Todas as funcoes podem acessa-la.',
      },
      {
        label: 'DEFINICAO',
        code: {
          py: `def consertar():`,
          js: `function consertar() {`,
          java: `void consertar() {`,
          c: `void consertar() {`,
        },
        explain: 'Cria a funcao consertar sem parametros.',
      },
      {
        label: 'VARIAVEL LOCAL',
        code: {
          py: `    ferramenta_local = "chave de fenda"`,
          js: `    let ferramenta_local = "chave de fenda";`,
          java: `    String ferramenta_local = "chave de fenda";`,
          c: `    char* ferramenta_local = "chave de fenda";`,
        },
        explain: 'Criada dentro da funcao. So existe aqui. Fora da funcao, nao existe.',
      },
      {
        label: 'ACESSO GLOBAL',
        code: {
          py: `    print(ferramenta_global)`,
          js: `    console.log(ferramenta_global);`,
          java: `    System.out.println(ferramenta_global);`,
          c: `    printf("%s", ferramenta_global);`,
        },
        explain: 'A funcao consegue ler a variavel global.',
      },
      {
        label: 'ACESSO LOCAL',
        code: {
          py: `    print(ferramenta_local)`,
          js: `    console.log(ferramenta_local);`,
          java: `    System.out.println(ferramenta_local);`,
          c: `    printf("%s", ferramenta_local);`,
        },
        explain: 'A funcao le sua propria variavel local.',
      },
      {
        label: 'ERRO',
        code: {
          py: `print(ferramenta_local)  # Erro!`,
          js: `console.log(ferramenta_local); // Erro!`,
          java: `System.out.println(ferramenta_local); // Erro!`,
          c: `printf("%s", ferramenta_local); // Erro!`,
        },
        explain: 'Tentar acessar ferramenta_local fora da funcao causa erro: ela nao existe aqui.',
      },
    ],
  },

  'arrays-listas-1': {
    title: 'Anatomia de um Array',
    lines: [
      {
        label: 'CRIACAO',
        code: {
          py: `tesouros = ["Ouro", "Prata", "Bronze"]`,
          js: `let tesouros = ["Ouro", "Prata", "Bronze"];`,
          java: `String[] tesouros = {"Ouro", "Prata", "Bronze"};`,
          c: `char* tesouros[] = {"Ouro", "Prata", "Bronze"};`,
        },
        explain: 'Cria um array com 3 valores. Cada valor tem uma posicao chamada indice.',
      },
      {
        label: 'ACESSO INDICE 0',
        code: {
          py: `print(tesouros[0])`,
          js: `console.log(tesouros[0]);`,
          java: `System.out.println(tesouros[0]);`,
          c: `printf("%s", tesouros[0]);`,
        },
        explain: 'O indice 0 e sempre o primeiro elemento. Mostra "Ouro".',
      },
      {
        label: 'ACESSO INDICE 1',
        code: {
          py: `print(tesouros[1])`,
          js: `console.log(tesouros[1]);`,
          java: `System.out.println(tesouros[1]);`,
          c: `printf("%s", tesouros[1]);`,
        },
        explain: 'Indice 1 e o segundo elemento. Mostra "Prata".',
      },
      {
        label: 'ACESSO INDICE 2',
        code: {
          py: `print(tesouros[2])`,
          js: `console.log(tesouros[2]);`,
          java: `System.out.println(tesouros[2]);`,
          c: `printf("%s", tesouros[2]);`,
        },
        explain: 'Indice 2 e o terceiro elemento. O ultimo indice e sempre tamanho-1.',
      },
      {
        label: 'TAMANHO',
        code: {
          py: `print(len(tesouros))`,
          js: `console.log(tesouros.length);`,
          java: `System.out.println(tesouros.length);`,
          c: `printf("%d", 3);`,
        },
        explain: 'Retorna o numero de elementos. Indices validos: 0, 1, 2.',
      },
    ],
  },

  'arrays-listas-3': {
    title: 'Percorrendo Arrays com for',
    lines: [
      {
        label: 'ARRAY',
        code: {
          py: `espelhos = ["ruby", "safira", "esmeralda", "topazio"]`,
          js: `let espelhos = ["ruby", "safira", "esmeralda", "topazio"];`,
          java: `String[] espelhos = {"ruby", "safira", "esmeralda", "topazio"};`,
          c: `char* espelhos[] = {"ruby", "safira", "esmeralda", "topazio"};`,
        },
        explain: 'Um array com 4 elementos. Indices de 0 a 3.',
      },
      {
        label: 'FOR-EACH',
        code: {
          py: `for item in espelhos:`,
          js: `for (let item of espelhos) {`,
          java: `for (String item : espelhos) {`,
          c: `for (int i = 0; i < 4; i++) {`,
        },
        explain: 'Percorre cada elemento automaticamente. A variavel recebe cada valor do array.',
      },
      {
        label: 'CORPO',
        code: {
          py: `    print(item)`,
          js: `    console.log(item);`,
          java: `    System.out.println(item);`,
          c: `    printf("%s", espelhos[i]);`,
        },
        explain: 'Mostra cada item do array, um por vez.',
      },
    ],
  },

  'arrays-listas-5': {
    title: 'Operacoes Basicas de Array',
    lines: [
      {
        label: 'ARRAY INICIAL',
        code: {
          py: `mochila = ["mapa", "bussola"]`,
          js: `let mochila = ["mapa", "bussola"];`,
          java: `ArrayList<String> mochila = new ArrayList<>();\nmochila.add("mapa");\nmochila.add("bussola");`,
          c: `char* mochila[10] = {"mapa", "bussola"};\nint tamanho = 2;`,
        },
        explain: 'Cria um array com 2 itens.',
      },
      {
        label: 'APPEND',
        code: {
          py: `mochila.append("pocao")`,
          js: `mochila.push("pocao");`,
          java: `mochila.add("pocao");`,
          c: `mochila[tamanho++] = "pocao";`,
        },
        explain: 'Adiciona um item no final do array.',
      },
      {
        label: 'POP',
        code: {
          py: `mochila.pop()`,
          js: `mochila.pop();`,
          java: `mochila.remove(mochila.size() - 1);`,
          c: `tamanho--;`,
        },
        explain: 'Remove o ultimo elemento do array.',
      },
      {
        label: 'SORT',
        code: {
          py: `mochila.sort()`,
          js: `mochila.sort();`,
          java: `Collections.sort(mochila);`,
          c: `qsort(mochila, tamanho, sizeof(char*), comparar);`,
        },
        explain: 'Ordena os elementos em ordem alfabetica.',
      },
      {
        label: 'LEN',
        code: {
          py: `print(len(mochila))`,
          js: `console.log(mochila.length);`,
          java: `System.out.println(mochila.size());`,
          c: `printf("%d", tamanho);`,
        },
        explain: 'Retorna o numero de elementos no array.',
      },
    ],
  },

  'algoritmos-classicos-1': {
    title: 'Estrutura de um Algoritmo',
    lines: [
      {
        label: 'FUNCAO',
        code: {
          py: `def encontrar_maior(numeros):`,
          js: `function encontrarMaior(numeros) {`,
          java: `int encontrarMaior(int[] numeros) {`,
          c: `int encontrarMaior(int numeros[], int n) {`,
        },
        explain: 'Define um algoritmo: recebe um array de numeros.',
      },
      {
        label: 'INICIALIZACAO',
        code: {
          py: `    maior = numeros[0]`,
          js: `    let maior = numeros[0];`,
          java: `    int maior = numeros[0];`,
          c: `    int maior = numeros[0];`,
        },
        explain: 'Comeca assumindo que o primeiro e o maior. Precisamos de um ponto de partida.',
      },
      {
        label: 'PERCURSO',
        code: {
          py: `    for num in numeros:`,
          js: `    for (let num of numeros) {`,
          java: `    for (int num : numeros) {`,
          c: `    for (int i = 0; i < n; i++) {`,
        },
        explain: 'Percorre cada elemento do array. O(n) faz n operacoes.',
      },
      {
        label: 'COMPARACAO',
        code: {
          py: `        if num > maior:`,
          js: `        if (num > maior) {`,
          java: `        if (num > maior) {`,
          c: `        if (numeros[i] > maior) {`,
        },
        explain: 'Compara cada numero com o maior encontrado ate agora.',
      },
      {
        label: 'ATUALIZACAO',
        code: {
          py: `            maior = num`,
          js: `            maior = num;`,
          java: `            maior = num;`,
          c: `            maior = numeros[i];`,
        },
        explain: 'Se achou um maior, atualiza. Ao final, maior contem o resultado.',
      },
      {
        label: 'RETORNO',
        code: {
          py: `    return maior`,
          js: `    return maior;`,
          java: `    return maior;`,
          c: `    return maior;`,
        },
        explain: 'Devolve o resultado. Complexidade: O(n) - percorre o array uma vez.',
      },
    ],
  },

  'algoritmos-classicos-2': {
    title: 'Busca Linear x Busca Binaria',
    lines: [
      {
        label: 'LINEAR - CABECA',
        code: {
          py: `def busca_linear(arr, alvo):`,
          js: `function buscaLinear(arr, alvo) {`,
          java: `int buscaLinear(int[] arr, int alvo) {`,
          c: `int buscaLinear(int arr[], int n, int alvo) {`,
        },
        explain: 'Recebe um array e um valor a procurar.',
      },
      {
        label: 'LINEAR - PERCURSO',
        code: {
          py: `    for i in range(len(arr)):`,
          js: `    for (let i = 0; i < arr.length; i++) {`,
          java: `    for (int i = 0; i < arr.length; i++) {`,
          c: `    for (int i = 0; i < n; i++) {`,
        },
        explain: 'Verifica cada posicao, uma por uma. O(n): no pior caso, percorre tudo.',
      },
      {
        label: 'LINEAR - COMPARACAO',
        code: {
          py: `        if arr[i] == alvo:`,
          js: `        if (arr[i] === alvo) {`,
          java: `        if (arr[i] == alvo) {`,
          c: `        if (arr[i] == alvo) {`,
        },
        explain: 'Compara o elemento atual com o alvo.',
      },
      {
        label: 'LINEAR - RESULTADO',
        code: {
          py: `            return i`,
          js: `            return i;`,
          java: `            return i;`,
          c: `            return i;`,
        },
        explain: 'Se achou, retorna o indice. Se nao, continua ate o fim.',
      },
      {
        label: 'BUSCA BINARIA',
        code: { py: ``, js: ``, java: ``, c: `` },
        explain: 'Exige array ORDENADO. Divide o problema pela metade a cada passo.',
      },
      {
        label: 'BINARIA - CABECA',
        code: {
          py: `def busca_binaria(arr, alvo):`,
          js: `function buscaBinaria(arr, alvo) {`,
          java: `int buscaBinaria(int[] arr, int alvo) {`,
          c: `int buscaBinaria(int arr[], int n, int alvo) {`,
        },
        explain: 'Exige array ordenado. Divide a area de busca pela metade a cada passo.',
      },
      {
        label: 'BINARIA - LIMITES',
        code: {
          py: `    inicio, fim = 0, len(arr) - 1`,
          js: `    let inicio = 0, fim = arr.length - 1;`,
          java: `    int inicio = 0, fim = arr.length - 1;`,
          c: `    int inicio = 0, fim = n - 1;`,
        },
        explain: 'Define os limites da area de busca: todo o array inicialmente.',
      },
      {
        label: 'BINARIA - LACO',
        code: {
          py: `    while inicio <= fim:`,
          js: `    while (inicio <= fim) {`,
          java: `    while (inicio <= fim) {`,
          c: `    while (inicio <= fim) {`,
        },
        explain: 'Repete enquanto houver area de busca. O(log n): a area diminui pela metade.',
      },
      {
        label: 'BINARIA - MEIO',
        code: {
          py: `        meio = (inicio + fim) // 2`,
          js: `        let meio = Math.floor((inicio + fim) / 2);`,
          java: `        int meio = (inicio + fim) / 2;`,
          c: `        int meio = (inicio + fim) / 2;`,
        },
        explain: 'Calcula o indice do meio da area atual.',
      },
      {
        label: 'BINARIA - ACHOU',
        code: {
          py: `        if arr[meio] == alvo:`,
          js: `        if (arr[meio] === alvo) {`,
          java: `        if (arr[meio] == alvo) {`,
          c: `        if (arr[meio] == alvo) {`,
        },
        explain: 'Se o elemento do meio for o alvo, retorna o indice.',
      },
      {
        label: 'BINARIA - DIREITA',
        code: {
          py: `        elif arr[meio] < alvo:`,
          js: `        } else if (arr[meio] < alvo) {`,
          java: `        } else if (arr[meio] < alvo) {`,
          c: `        } else if (arr[meio] < alvo) {`,
        },
        explain: 'Se o meio for menor, descarta a metade esquerda: inicio = meio + 1.',
      },
      {
        label: 'BINARIA - ESQUERDA',
        code: {
          py: `        else:`,
          js: `        } else {`,
          java: `        } else {`,
          c: `        } else {`,
        },
        explain: 'Se o meio for maior, descarta a metade direita: fim = meio - 1.',
      },
    ],
  },

  'algoritmos-classicos-4': {
    title: 'Anatomia do Bubble Sort',
    lines: [
      {
        label: 'FUNCAO',
        code: {
          py: `def bubble_sort(arr):`,
          js: `function bubbleSort(arr) {`,
          java: `void bubbleSort(int[] arr) {`,
          c: `void bubbleSort(int arr[], int n) {`,
        },
        explain: 'Recebe um array desordenado. Ordena modificando o proprio array.',
      },
      {
        label: 'TAMANHO',
        code: {
          py: `    n = len(arr)`,
          js: `    let n = arr.length;`,
          java: `    int n = arr.length;`,
          c: ``,
        },
        explain: 'Guarda o tamanho. Determina quantas passadas sao necessarias.',
      },
      {
        label: 'PASSADAS',
        code: {
          py: `    for i in range(n):`,
          js: `    for (let i = 0; i < n; i++) {`,
          java: `    for (int i = 0; i < n; i++) {`,
          c: `    for (int i = 0; i < n; i++) {`,
        },
        explain: 'Faz n passadas pelo array. Cada passada move o maior restante para o fim.',
      },
      {
        label: 'COMPARACOES',
        code: {
          py: `        for j in range(0, n - i - 1):`,
          js: `        for (let j = 0; j < n - i - 1; j++) {`,
          java: `        for (int j = 0; j < n - i - 1; j++) {`,
          c: `        for (int j = 0; j < n - i - 1; j++) {`,
        },
        explain: 'Compara pares adjacentes. O fim ja esta ordenado apos cada passada.',
      },
      {
        label: 'TESTE',
        code: {
          py: `            if arr[j] > arr[j + 1]:`,
          js: `            if (arr[j] > arr[j + 1]) {`,
          java: `            if (arr[j] > arr[j + 1]) {`,
          c: `            if (arr[j] > arr[j + 1]) {`,
        },
        explain: 'Se o elemento atual for maior que o proximo, estao fora de ordem.',
      },
      {
        label: 'TROCA',
        code: {
          py: `                arr[j], arr[j+1] = arr[j+1], arr[j]`,
          js: `                let temp = arr[j];\n                arr[j] = arr[j+1];\n                arr[j+1] = temp;`,
          java: `                int temp = arr[j];\n                arr[j] = arr[j+1];\n                arr[j+1] = temp;`,
          c: `                int temp = arr[j];\n                arr[j] = arr[j+1];\n                arr[j+1] = temp;`,
        },
        explain: 'Troca os dois de lugar. Os maiores "sobem" para o fim como bolhas.',
      },
      {
        label: 'RETORNO',
        code: {
          py: `    return arr`,
          js: `    return arr;`,
          java: `}`,
          c: `}`,
        },
        explain: 'O array esta ordenado. Complexidade: O(n^2) - dois lacos aninhados.',
      },
    ],
  },
}
