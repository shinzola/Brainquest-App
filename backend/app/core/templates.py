"""Templates de código padrão por linguagem para exercícios de código.

O professor cria apenas o enunciado e os casos de teste; o código inicial
é definido automaticamente aqui, de acordo com a linguagem escolhida pelo
aluno ao resolver o exercício.

Estes templates são EXATAMENTE os mesmos usados na lição de prática das
trilhas (Exercise.jsx): são uma "casca" básica para o aluno preencher a
solução, idênticos ao que aparece na trilha, sem diferença alguma.
"""

SUPPORTED_LANGUAGES = ["Python", "Java", "JavaScript", "C"]

CODE_TEMPLATES = {
    "Python": (
        'def main():\n'
        '    pass\n'
        '\n'
        'if __name__ == "__main__":\n'
        '    main()\n'
    ),
    "Java": (
        "public class Main {\n"
        "    public static void main(String[] args) {\n"
        "        \n"
        "    }\n"
        "}\n"
    ),
    "JavaScript": (
        "function main() {\n"
        "    \n"
        "}\n"
        "\n"
        "main();\n"
    ),
    "C": (
        "#include <stdio.h>\n"
        "\n"
        "int main() {\n"
        "    \n"
        "    return 0;\n"
        "}\n"
    ),
}
