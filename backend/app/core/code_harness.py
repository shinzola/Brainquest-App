"""Harness de exercícios de código no modo FUNÇÃO.

No modo função o aluno escreve apenas a função pedida (ex.: ``somar(a, b)``)
e o sistema monta um programa completo que chama essa função com os
argumentos definidos pelo professor em cada caso de teste, imprimindo o
retorno. A saída impressa é comparada com a saída esperada do caso.

No modo ``stdin`` (programa completo) nada muda: o aluno escreve o programa
inteiro, que lê a entrada padrão e imprime o resultado.
"""

import json
import re

FUNCTION_MODE = "function"
STDIN_MODE = "stdin"


def parse_arg(raw) -> object:
    """Interpreta um argumento digitado pelo professor.

    Aceita JSON (``2``, ``3.5``, ``"texto"``, ``true``, ``[1, 2]``) e cai
    para texto puro quando não for JSON válido.
    """
    if isinstance(raw, (int, float, bool)) or raw is None:
        return raw
    text = str(raw).strip()
    if text == "":
        return ""
    try:
        return json.loads(text)
    except (ValueError, TypeError):
        return text


def _py_literal(value) -> str:
    return repr(value)


def _js_literal(value) -> str:
    if isinstance(value, bool):
        return "true" if value else "false"
    if value is None:
        return "null"
    if isinstance(value, (int, float)):
        return repr(value)
    return json.dumps(str(value), ensure_ascii=False)


def _java_literal(value) -> str:
    if isinstance(value, bool):
        return "true" if value else "false"
    if isinstance(value, (int, float)):
        return repr(value)
    return json.dumps(str(value), ensure_ascii=False)


def _c_literal(value) -> str:
    if isinstance(value, bool):
        return "1" if value else "0"
    if isinstance(value, (int, float)):
        return repr(value)
    return json.dumps(str(value), ensure_ascii=False)


def _c_format(code: str, function_name: str) -> str:
    pattern = re.compile(
        r"\b(void|char\s*\*|int|long|float|double)\s*" + re.escape(function_name) + r"\s*\("
    )
    match = pattern.search(code or "")
    if not match:
        return "%d"
    kind = " ".join(match.group(1).split())
    if kind == "void":
        return ""
    if kind == "char *":
        return "%s"
    if kind in ("float", "double"):
        return "%g"
    if kind == "long":
        return "%ld"
    return "%d"


def build_program(language: str, code: str, function_name: str, args: list) -> str:
    """Monta o programa completo que chama a função do aluno com ``args``."""
    name = (function_name or "main").strip()

    if language == "Python":
        call = ", ".join(_py_literal(parse_arg(a)) for a in args)
        return f"{code.rstrip()}\n\nprint({name}({call}))\n"

    if language == "JavaScript":
        call = ", ".join(_js_literal(parse_arg(a)) for a in args)
        return f"{code.rstrip()}\n\nconsole.log({name}({call}));\n"

    if language == "Java":
        call = ", ".join(_java_literal(parse_arg(a)) for a in args)
        return (
            "public class Runner {\n"
            "    public static void main(String[] args) {\n"
            f"        System.out.println(Main.{name}({call}));\n"
            "    }\n"
            "}\n"
        )

    if language == "C":
        call = ", ".join(_c_literal(parse_arg(a)) for a in args)
        fmt = _c_format(code, name)
        if fmt:
            body = f'    printf("{fmt}\\n", {name}({call}));\n'
        else:
            body = f"    {name}({call});\n"
        return f"{code.rstrip()}\n\nint main(void) {{\n{body}    return 0;\n}}\n"

    return code


def function_template(language: str, function_name: str, params: list) -> str:
    """Código inicial com a assinatura da função já pronta."""
    name = (function_name or "minha_funcao").strip() or "minha_funcao"
    names = [str(p).strip() for p in params if str(p).strip()] or ["a"]
    joined = ", ".join(names)

    if language == "Python":
        return f"def {name}({joined}):\n    # escreva sua solução aqui\n    pass\n"

    if language == "JavaScript":
        return f"function {name}({joined}) {{\n    // escreva sua solução aqui\n}}\n"

    if language == "Java":
        typed = ", ".join(f"int {p}" for p in names)
        return (
            "public class Main {\n"
            f"    public static int {name}({typed}) {{\n"
            "        // escreva sua solução aqui\n"
            "        return 0;\n"
            "    }\n"
            "}\n"
        )

    if language == "C":
        typed = ", ".join(f"int {p}" for p in names)
        return (
            "#include <stdio.h>\n\n"
            f"int {name}({typed}) {{\n"
            "    // escreva sua solução aqui\n"
            "    return 0;\n"
            "}\n"
        )

    return ""
