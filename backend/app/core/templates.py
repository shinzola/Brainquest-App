"""Templates de código padrão por linguagem para exercícios de código.

O professor cria apenas o enunciado e os casos de teste; o código inicial
é definido automaticamente aqui, de acordo com a linguagem escolhida pelo
aluno ao resolver o exercício.
"""

SUPPORTED_LANGUAGES = ["Python", "Java", "JavaScript", "C"]

CODE_TEMPLATES = {
    "Python": (
        "import sys\n"
        "\n"
        "def main():\n"
        "    # Leia a entrada e imprima o resultado\n"
        "    linhas = sys.stdin.read().splitlines()\n"
        "    dados = linhas[0] if linhas else ''\n"
        "    print(dados)\n"
        "\n"
        'if __name__ == "__main__":\n'
        "    main()\n"
    ),
    "Java": (
        "import java.util.Scanner;\n"
        "\n"
        "public class Main {\n"
        "    public static void main(String[] args) {\n"
        "        Scanner scanner = new Scanner(System.in);\n"
        "        // Leia a entrada e imprima o resultado\n"
        "        String dados = \"\";\n"
        "        if (scanner.hasNextLine()) {\n"
        "            dados = scanner.nextLine();\n"
        "        }\n"
        "        System.out.println(dados);\n"
        "        scanner.close();\n"
        "    }\n"
        "}\n"
    ),
    "JavaScript": (
        "const readline = require('readline');\n"
        "const rl = readline.createInterface({ input: process.stdin });\n"
        "\n"
        "rl.on('line', (linha) => {\n"
        "  // Leia a entrada e imprima o resultado\n"
        "  console.log(linha);\n"
        "  rl.close();\n"
        "});\n"
    ),
    "C": (
        "#include <stdio.h>\n"
        "\n"
        "int main(void) {\n"
        "    char dados[100] = \"\";\n"
        "    // Leia a entrada e imprima o resultado\n"
        "    if (fgets(dados, sizeof(dados), stdin) != NULL) {\n"
        "        printf(\"%s\", dados);\n"
        "    }\n"
        "    return 0;\n"
        "}\n"
    ),
}
