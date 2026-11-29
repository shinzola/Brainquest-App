import os
import shutil
import signal
import subprocess
import sys
import tempfile
from functools import partial
from pathlib import Path

try:
    import resource
except ImportError:
    resource = None

from fastapi import APIRouter, Query
from pydantic import BaseModel

from app.core.code_harness import (
    FUNCTION_MODE,
    build_program,
    function_template,
    outputs_match,
    parse_arg,
)
from app.core.templates import CODE_TEMPLATES, SUPPORTED_LANGUAGES

router = APIRouter(prefix="/code", tags=["Código"])

LANG_CONFIG = {
    "Python": {"ext": ".py", "cmd": ["python3"]},
    "JavaScript": {"ext": ".js", "cmd": ["node"]},
    "C": {"ext": ".c", "cmd": ["gcc"]},
    "Java": {"ext": ".java", "cmd": ["javac"]},
}

RUNNER_UID = 65534
RUNNER_GID = 65534

CPU_TIME_LIMIT = 5
ADDRESS_SPACE_LIMIT = 512 * 1024 * 1024
JVM_ADDRESS_SPACE_LIMIT = 4 * 1024 * 1024 * 1024
FILE_SIZE_LIMIT = 8 * 1024 * 1024
MAX_SUBPROCESSES = 32
MAX_MEM_MB = 256

NODE_FLAGS = ["--max-old-space-size=256"]
PYTHON_CMD = "python3" if os.name == "posix" else sys.executable
JAVA_FLAGS = [
    "-Xmx256m",
    "-Xss512k",
    "-XX:MaxMetaspaceSize=128m",
    "-XX:ReservedCodeCacheSize=64m",
    "-XX:CompressedClassSpaceSize=32m",
]


class CodeRunIn(BaseModel):
    language: str
    code: str
    input: str = ""


class CodeRunOut(BaseModel):
    output: str
    error: str
    exit_code: int


class TestCaseIn(BaseModel):
    args: list[str] = []
    expected_output: str = ""
    input: str = ""


class CodeTestIn(BaseModel):
    language: str
    code: str
    mode: str = "function"
    function_name: str = "main"
    test_cases: list[TestCaseIn] = []


class TestCaseOut(BaseModel):
    index: int
    passed: bool
    expected: str
    received: str
    error: str


class CodeTestOut(BaseModel):
    results: list[TestCaseOut]
    passed: int
    total: int


@router.get("/templates")
def code_templates(
    mode: str = Query("stdin"),
    function_name: str = Query(""),
    params: str = Query(""),
) -> dict:
    """Código padrão automático de cada linguagem para exercícios de código."""
    if mode == FUNCTION_MODE:
        names = [p.strip() for p in params.split(",") if p.strip()]
        return {
            lang: function_template(lang, function_name, names)
            for lang in SUPPORTED_LANGUAGES
        }
    return {lang: CODE_TEMPLATES.get(lang, "") for lang in SUPPORTED_LANGUAGES}



def _runner_preexec(address_space: int | None) -> None:
    if hasattr(os, "setpgrp"):
        os.setpgrp()
    if resource is None:
        return
    resource.setrlimit(resource.RLIMIT_CPU, (CPU_TIME_LIMIT, CPU_TIME_LIMIT))
    if address_space:
        resource.setrlimit(resource.RLIMIT_AS, (address_space, address_space))
    resource.setrlimit(resource.RLIMIT_FSIZE, (FILE_SIZE_LIMIT, FILE_SIZE_LIMIT))
    resource.setrlimit(resource.RLIMIT_NPROC, (MAX_SUBPROCESSES, MAX_SUBPROCESSES))
    if address_space == ADDRESS_SPACE_LIMIT:
        try:
            resource.setrlimit(resource.RLIMIT_DATA, (MAX_MEM_MB * 1024 * 1024, MAX_MEM_MB * 1024 * 1024))
        except (ValueError, OSError):
            pass
    try:
        os.setgroups([])
        os.setgid(RUNNER_GID)
        os.setuid(RUNNER_UID)
    except OSError:
        pass


def _run_isolated(
    cmd: list[str],
    stdin: str,
    timeout: int,
    cwd: str,
    address_space: int | None = ADDRESS_SPACE_LIMIT,
) -> subprocess.CompletedProcess:
    proc = subprocess.Popen(
        cmd,
        stdin=subprocess.PIPE,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
        encoding="utf-8",
        errors="replace",
        cwd=cwd,
        preexec_fn=partial(_runner_preexec, address_space) if os.name == "posix" else None,
    )
    try:
        stdout, stderr = proc.communicate(input=stdin, timeout=timeout)
        return subprocess.CompletedProcess(
            proc.args, proc.returncode, stdout or "", stderr or ""
        )
    except subprocess.TimeoutExpired:
        try:
            if hasattr(os, "killpg"):
                os.killpg(os.getpgid(proc.pid), signal.SIGKILL)
            else:
                proc.kill()
        except (ProcessLookupError, OSError):
            pass
        proc.communicate()
        return subprocess.CompletedProcess(
            proc.args, -9, "", "Tempo limite excedido ({}s).\n".format(timeout)
        )


def _sandboxed_dir() -> str:
    tmp = tempfile.mkdtemp(prefix="bq_run_")
    try:
        os.chown(tmp, RUNNER_UID, RUNNER_GID)
    except (OSError, AttributeError):
        pass
    os.chmod(tmp, 0o777)
    return tmp


def run_python(code: str, stdin: str, tmpdir: str | None = None) -> CodeRunOut:
    own = False
    if tmpdir is None:
        own = True
        tmpdir = _sandboxed_dir()
    src = Path(tmpdir) / "main.py"
    src.write_text(code, encoding="utf-8")
    os.chmod(src, 0o644)
    proc = _run_isolated([PYTHON_CMD, str(src)], stdin, timeout=10, cwd=tmpdir)
    if own:
        shutil.rmtree(tmpdir, ignore_errors=True)
    return CodeRunOut(output=proc.stdout, error=proc.stderr, exit_code=proc.returncode)


def run_javascript(code: str, stdin: str, tmpdir: str | None = None) -> CodeRunOut:
    own = False
    if tmpdir is None:
        own = True
        tmpdir = _sandboxed_dir()
    src = Path(tmpdir) / "main.js"
    src.write_text(code, encoding="utf-8")
    os.chmod(src, 0o644)
    proc = _run_isolated(
        ["node", *NODE_FLAGS, str(src)], stdin, timeout=10, cwd=tmpdir, address_space=None
    )
    if own:
        shutil.rmtree(tmpdir, ignore_errors=True)
    return CodeRunOut(output=proc.stdout, error=proc.stderr, exit_code=proc.returncode)


def run_c(code: str, stdin: str, tmpdir: str | None = None) -> CodeRunOut:
    own = False
    if tmpdir is None:
        own = True
        tmpdir = _sandboxed_dir()
    src = Path(tmpdir) / "main.c"
    binary = Path(tmpdir) / "main_bin"
    src.write_text(code, encoding="utf-8")
    os.chmod(src, 0o644)
    compile_proc = _run_isolated(
        ["gcc", str(src), "-o", str(binary)],
        stdin,
        timeout=15,
        cwd=tmpdir,
    )
    if compile_proc.returncode != 0:
        if own:
            shutil.rmtree(tmpdir, ignore_errors=True)
        return CodeRunOut(output="", error=compile_proc.stderr or compile_proc.stdout, exit_code=compile_proc.returncode)
    proc = _run_isolated([str(binary)], stdin, timeout=10, cwd=tmpdir)
    if own:
        shutil.rmtree(tmpdir, ignore_errors=True)
    return CodeRunOut(output=proc.stdout, error=proc.stderr, exit_code=proc.returncode)


def run_java(code: str, stdin: str, tmpdir: str | None = None) -> CodeRunOut:
    own = False
    if tmpdir is None:
        own = True
        tmpdir = _sandboxed_dir()
    src = Path(tmpdir) / "Main.java"
    src.write_text(code, encoding="utf-8")
    os.chmod(src, 0o644)
    compile_proc = _run_isolated(
        ["javac", "-J-Xmx128m", str(src)], stdin, timeout=20, cwd=tmpdir,
        address_space=JVM_ADDRESS_SPACE_LIMIT,
    )
    if compile_proc.returncode != 0:
        if own:
            shutil.rmtree(tmpdir, ignore_errors=True)
        return CodeRunOut(output="", error=compile_proc.stderr or compile_proc.stdout, exit_code=compile_proc.returncode)
    proc = _run_isolated(
        ["java", *JAVA_FLAGS, "Main"],
        stdin,
        timeout=10,
        cwd=tmpdir,
        address_space=JVM_ADDRESS_SPACE_LIMIT,
    )
    if own:
        shutil.rmtree(tmpdir, ignore_errors=True)
    return CodeRunOut(output=proc.stdout, error=proc.stderr, exit_code=proc.returncode)


def run_function(language: str, code: str, function_name: str, args: list, tmpdir: str | None = None) -> CodeRunOut:
    """Executa a função do aluno com os argumentos do caso de teste."""
    own = False
    if tmpdir is None:
        own = True
        tmpdir = _sandboxed_dir()
    try:
        return _run_function_in(language, code, function_name, args, tmpdir)
    finally:
        if own:
            shutil.rmtree(tmpdir, ignore_errors=True)


def _run_function_in(language: str, code: str, function_name: str, args: list, tmpdir: str) -> CodeRunOut:
    program = build_program(language, code, function_name, args)

    if language == "Python":
        src = Path(tmpdir) / "main.py"
        src.write_text(program, encoding="utf-8")
        os.chmod(src, 0o644)
        proc = _run_isolated([PYTHON_CMD, str(src)], "", timeout=10, cwd=tmpdir)
        return CodeRunOut(output=proc.stdout, error=proc.stderr, exit_code=proc.returncode)

    if language == "JavaScript":
        src = Path(tmpdir) / "main.js"
        src.write_text(program, encoding="utf-8")
        os.chmod(src, 0o644)
        proc = _run_isolated(
            ["node", *NODE_FLAGS, str(src)], "", timeout=10, cwd=tmpdir, address_space=None
        )
        return CodeRunOut(output=proc.stdout, error=proc.stderr, exit_code=proc.returncode)

    if language == "C":
        src = Path(tmpdir) / "main.c"
        binary = Path(tmpdir) / "main_bin"
        src.write_text(program, encoding="utf-8")
        os.chmod(src, 0o644)
        compile_proc = _run_isolated(["gcc", str(src), "-o", str(binary)], "", timeout=15, cwd=tmpdir)
        if compile_proc.returncode != 0:
            return CodeRunOut(output="", error=compile_proc.stderr or compile_proc.stdout, exit_code=compile_proc.returncode)
        proc = _run_isolated([str(binary)], "", timeout=10, cwd=tmpdir)
        return CodeRunOut(output=proc.stdout, error=proc.stderr, exit_code=proc.returncode)

    if language == "Java":
        main_src = Path(tmpdir) / "Main.java"
        runner_src = Path(tmpdir) / "Runner.java"
        main_src.write_text(code, encoding="utf-8")
        runner_src.write_text(program, encoding="utf-8")
        os.chmod(main_src, 0o644)
        os.chmod(runner_src, 0o644)
        compile_proc = _run_isolated(
            ["javac", "-J-Xmx128m", str(main_src), str(runner_src)], "", timeout=20, cwd=tmpdir,
            address_space=JVM_ADDRESS_SPACE_LIMIT,
        )
        if compile_proc.returncode != 0:
            return CodeRunOut(output="", error=compile_proc.stderr or compile_proc.stdout, exit_code=compile_proc.returncode)
        proc = _run_isolated(
            ["java", *JAVA_FLAGS, "Runner"],
            "",
            timeout=10,
            cwd=tmpdir,
            address_space=JVM_ADDRESS_SPACE_LIMIT,
        )
        return CodeRunOut(output=proc.stdout, error=proc.stderr, exit_code=proc.returncode)

    return CodeRunOut(output="", error=f"Linguagem não suportada: {language}", exit_code=1)


RUN_MAP = {
    "Python": run_python,
    "JavaScript": run_javascript,
    "Java": run_java,
    "C": run_c,
}


@router.post("/test", response_model=CodeTestOut)
def test_code(data: CodeTestIn):
    """Roda todos os casos de teste e devolve o resultado de cada um."""
    results: list[TestCaseOut] = []
    tmpdir = _sandboxed_dir()
    try:
        for index, case in enumerate(data.test_cases):
            expected = (case.expected_output or "").strip()
            if data.mode == FUNCTION_MODE:
                args = [parse_arg(a) for a in case.args]
                run = run_function(data.language, data.code, data.function_name, args, tmpdir)
            else:
                runner = RUN_MAP.get(data.language)
                if not runner:
                    run = CodeRunOut(output="", error=f"Linguagem não suportada: {data.language}", exit_code=1)
                else:
                    run = runner(data.code, case.input or "", tmpdir)
            received = (run.output or "").strip()
            passed = outputs_match(expected, received) and run.exit_code == 0
            results.append(
                TestCaseOut(
                    index=index,
                    passed=passed,
                    expected=expected,
                    received=received,
                    error=(run.error or "").strip()[:800],
                )
            )
    finally:
        shutil.rmtree(tmpdir, ignore_errors=True)

    return CodeTestOut(
        results=results,
        passed=sum(1 for r in results if r.passed),
        total=len(results),
    )


@router.post("/run", response_model=CodeRunOut)
def run_code(data: CodeRunIn):
    tmpdir = _sandboxed_dir()
    try:
        if data.language == "Python":
            return run_python(data.code, data.input, tmpdir)
        if data.language == "JavaScript":
            return run_javascript(data.code, data.input, tmpdir)
        if data.language == "C":
            return run_c(data.code, data.input, tmpdir)
        if data.language == "Java":
            return run_java(data.code, data.input, tmpdir)
        return CodeRunOut(output="", error=f"Linguagem não suportada: {data.language}", exit_code=1)
    finally:
        shutil.rmtree(tmpdir, ignore_errors=True)
