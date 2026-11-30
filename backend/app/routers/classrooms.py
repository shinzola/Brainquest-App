import secrets
import string

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.models.classroom import Classroom, ClassroomMember, Exercise, Submission
from app.models.user import Profile, User
from app.routers.auth import get_current_user
from app.routers.code import run_c, run_function, run_java, run_javascript, run_python
from app.core.code_harness import FUNCTION_MODE, outputs_match, parse_arg
from app.core.achievements import get_equipped_title
from app.core.xp import compute_level
from app.schemas.classroom import (
    ClassroomCreate,
    ClassroomJoinIn,
    ClassroomMemberOut,
    ClassroomOut,
    ClassroomProgressExercise,
    ClassroomProgressOut,
    ClassroomRankingEntry,
    ClassroomUpdate,
    ExerciseCreate,
    ExerciseOut,
    ExerciseUpdate,
    SubmissionCreate,
    SubmissionOut,
    SubmissionResultOut,
    SubmissionSummary,
)
from app.schemas.achievement import AchievementOut

router = APIRouter(prefix="/classrooms", tags=["Salas"])


def generate_invite_code(length: int = 6) -> str:
    alphabet = string.ascii_uppercase + string.digits
    return "".join(secrets.choice(alphabet) for _ in range(length))


def require_teacher(user: User = Depends(get_current_user)) -> User:
    if user.role != "TEACHER":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Acesso restrito a professores.",
        )
    return user


def classroom_to_out(classroom: Classroom, db: Session) -> ClassroomOut:
    member_count = (
        db.scalar(
            select(func.count()).select_from(ClassroomMember).where(
                ClassroomMember.classroom_id == classroom.id
            )
        )
        or 0
    )
    teacher_name = "—"
    if classroom.teacher and classroom.teacher.profile:
        teacher_name = classroom.teacher.profile.username
    return ClassroomOut(
        id=classroom.id,
        teacher_id=classroom.teacher_id,
        teacher_name=teacher_name,
        name=classroom.name,
        description=classroom.description,
        invite_code=classroom.invite_code,
        member_count=member_count,
        created_at=classroom.created_at,
    )


def get_classroom_with_access(classroom_id: int, user: User, db: Session) -> Classroom:
    classroom = db.scalar(select(Classroom).where(Classroom.id == classroom_id))
    if not classroom:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Sala não encontrada.")
    if classroom.teacher_id != user.id:
        is_member = (
            db.scalar(
                select(ClassroomMember.id).where(
                    ClassroomMember.classroom_id == classroom_id,
                    ClassroomMember.user_id == user.id,
                )
            )
            is not None
        )
        if not is_member:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Você não tem acesso a esta sala.",
            )
    return classroom


@router.post("", response_model=ClassroomOut, status_code=status.HTTP_201_CREATED)
def create_classroom(
    data: ClassroomCreate,
    db: Session = Depends(get_db),
    user: User = Depends(require_teacher),
):
    code = generate_invite_code()
    while db.scalar(select(Classroom.id).where(Classroom.invite_code == code)) is not None:
        code = generate_invite_code()
    classroom = Classroom(
        teacher_id=user.id,
        name=data.name,
        description=data.description,
        invite_code=code,
    )
    db.add(classroom)
    db.commit()
    db.refresh(classroom)
    return classroom_to_out(classroom, db)


@router.get("", response_model=list[ClassroomOut])
def list_classrooms(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    if user.role == "TEACHER":
        classrooms = db.scalars(
            select(Classroom)
            .options(joinedload(Classroom.teacher).joinedload(User.profile))
            .where(Classroom.teacher_id == user.id)
            .order_by(Classroom.created_at.desc())
        ).all()
    else:
        classrooms = db.scalars(
            select(Classroom)
            .options(joinedload(Classroom.teacher).joinedload(User.profile))
            .join(ClassroomMember, ClassroomMember.classroom_id == Classroom.id)
            .where(ClassroomMember.user_id == user.id)
            .order_by(Classroom.created_at.desc())
        ).all()
    return [classroom_to_out(c, db) for c in classrooms]


@router.get("/{classroom_id}", response_model=ClassroomOut)
def get_classroom(
    classroom_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    classroom = db.scalar(
        select(Classroom)
        .options(joinedload(Classroom.teacher).joinedload(User.profile))
        .where(Classroom.id == classroom_id)
    )
    if not classroom:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Sala não encontrada.")
    if classroom.teacher_id != user.id:
        is_member = (
            db.scalar(
                select(ClassroomMember.id).where(
                    ClassroomMember.classroom_id == classroom_id,
                    ClassroomMember.user_id == user.id,
                )
            )
            is not None
        )
        if not is_member:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Você não tem acesso a esta sala.",
            )
    return classroom_to_out(classroom, db)


@router.post("/join", response_model=ClassroomOut)
def join_classroom(
    data: ClassroomJoinIn,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    code = data.invite_code.strip().upper()
    classroom = db.scalar(
        select(Classroom)
        .options(joinedload(Classroom.teacher).joinedload(User.profile))
        .where(Classroom.invite_code == code)
    )
    if not classroom:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Código de sala inválido.")
    if classroom.teacher_id == user.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Você e o professor desta sala.",
        )
    existing = db.scalar(
        select(ClassroomMember.id).where(
            ClassroomMember.classroom_id == classroom.id,
            ClassroomMember.user_id == user.id,
        )
    )
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Você já esta nesta sala.",
        )
    db.add(ClassroomMember(classroom_id=classroom.id, user_id=user.id))
    db.commit()
    return classroom_to_out(classroom, db)


@router.get("/{classroom_id}/members", response_model=list[ClassroomMemberOut])
def list_members(
    classroom_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    classroom = get_classroom_with_access(classroom_id, user, db)
    members = db.scalars(
        select(ClassroomMember)
        .options(joinedload(ClassroomMember.user).joinedload(User.profile))
        .where(ClassroomMember.classroom_id == classroom.id)
        .order_by(ClassroomMember.joined_at)
    ).all()
    return [
        ClassroomMemberOut(
            user_id=m.user_id,
            username=m.user.profile.username if m.user and m.user.profile else "—",
            avatar_seed=m.user.profile.avatar_seed if m.user and m.user.profile else "pixel_default",
            preferred_language=m.user.profile.preferred_language if m.user and m.user.profile else None,
            joined_at=m.joined_at,
        )
        for m in members
    ]


@router.get("/{classroom_id}/ranking", response_model=list[ClassroomRankingEntry])
def classroom_ranking(
    classroom_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    classroom = get_classroom_with_access(classroom_id, user, db)
    members = db.scalars(
        select(ClassroomMember)
        .options(joinedload(ClassroomMember.user).joinedload(User.profile))
        .where(ClassroomMember.classroom_id == classroom.id)
    ).all()
    xp_rows = db.execute(
        select(Submission.user_id, func.coalesce(func.sum(Submission.xp_earned), 0))
        .where(Submission.classroom_id == classroom.id)
        .group_by(Submission.user_id)
    ).all()
    xp_map = {uid: int(xp) for uid, xp in xp_rows}
    rows = []
    for m in members:
        p = m.user.profile if m.user and m.user.profile else None
        if p is None:
            continue
        rows.append(
            {
                "user_id": m.user_id,
                "username": p.username,
                "avatar_seed": p.avatar_seed,
                "preferred_language": p.preferred_language,
                "total_xp": p.total_xp,
                "classroom_xp": xp_map.get(m.user_id, 0),
                "level": compute_level(p.total_xp),
                "title": get_equipped_title(m.user_id, db),
            }
        )
    rows.sort(key=lambda r: r["classroom_xp"], reverse=True)
    return [
        ClassroomRankingEntry(position=idx + 1, **row)
        for idx, row in enumerate(rows)
    ]


@router.delete("/{classroom_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_classroom(
    classroom_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(require_teacher),
):
    classroom = db.scalar(select(Classroom).where(Classroom.id == classroom_id))
    if not classroom:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Sala não encontrada.")
    if classroom.teacher_id != user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Você não é o professor desta sala.",
        )
    db.delete(classroom)
    db.commit()
    return None


@router.post("/{classroom_id}/exercises", response_model=ExerciseOut, status_code=status.HTTP_201_CREATED)
def create_exercise(
    classroom_id: int,
    data: ExerciseCreate,
    db: Session = Depends(get_db),
    user: User = Depends(require_teacher),
):
    classroom = db.scalar(select(Classroom).where(Classroom.id == classroom_id))
    if not classroom:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Sala não encontrada.")
    if classroom.teacher_id != user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Você não é o professor desta sala.",
        )
    exercise = Exercise(
        classroom_id=classroom_id,
        teacher_id=user.id,
        type=data.type,
        title=data.title,
        description=data.description,
        content=data.content,
        language=data.language,
    )
    db.add(exercise)
    db.commit()
    db.refresh(exercise)
    return exercise


@router.get("/{classroom_id}/exercises", response_model=list[ExerciseOut])
def list_exercises(
    classroom_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    classroom = get_classroom_with_access(classroom_id, user, db)
    return db.scalars(
        select(Exercise)
        .where(Exercise.classroom_id == classroom.id)
        .order_by(Exercise.created_at.desc())
    ).all()


@router.get("/{classroom_id}/exercises/{exercise_id}", response_model=ExerciseOut)
def get_exercise(
    classroom_id: int,
    exercise_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    classroom = get_classroom_with_access(classroom_id, user, db)
    exercise = db.scalar(
        select(Exercise).where(
            Exercise.id == exercise_id,
            Exercise.classroom_id == classroom.id,
        )
    )
    if not exercise:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Exercício não encontrado.")
    return exercise


@router.delete("/{classroom_id}/exercises/{exercise_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_exercise(
    classroom_id: int,
    exercise_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(require_teacher),
):
    exercise = db.scalar(
        select(Exercise).where(
            Exercise.id == exercise_id,
            Exercise.classroom_id == classroom_id,
        )
    )
    if not exercise:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Exercício não encontrado.")
    if exercise.teacher_id != user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Você não é o professor deste exercício.",
        )
    db.delete(exercise)
    db.commit()
    return None


@router.patch("/{classroom_id}", response_model=ClassroomOut)
def update_classroom(
    classroom_id: int,
    data: ClassroomUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(require_teacher),
):
    classroom = db.scalar(select(Classroom).where(Classroom.id == classroom_id))
    if not classroom:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Sala não encontrada.")
    if classroom.teacher_id != user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Você não é o professor desta sala.",
        )
    if data.name is not None:
        classroom.name = data.name
    if data.description is not None:
        classroom.description = data.description
    db.commit()
    db.refresh(classroom)
    return classroom_to_out(classroom, db)


@router.delete("/{classroom_id}/members/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_member(
    classroom_id: int,
    user_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    classroom = db.scalar(select(Classroom).where(Classroom.id == classroom_id))
    if not classroom:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Sala não encontrada.")
    if classroom.teacher_id != user.id and user.id != user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Você só pode remover a si mesmo ou ser o professor da sala.",
        )
    member = db.scalar(
        select(ClassroomMember).where(
            ClassroomMember.classroom_id == classroom_id,
            ClassroomMember.user_id == user_id,
        )
    )
    if not member:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Membro não encontrado nesta sala.")
    db.delete(member)
    db.commit()
    return None


@router.patch("/{classroom_id}/exercises/{exercise_id}", response_model=ExerciseOut)
def update_exercise(
    classroom_id: int,
    exercise_id: int,
    data: ExerciseUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(require_teacher),
):
    exercise = db.scalar(
        select(Exercise).where(
            Exercise.id == exercise_id,
            Exercise.classroom_id == classroom_id,
        )
    )
    if not exercise:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Exercício não encontrado.")
    if exercise.teacher_id != user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Você não é o professor deste exercício.",
        )
    if data.title is not None:
        exercise.title = data.title
    if data.description is not None:
        exercise.description = data.description
    if data.content is not None:
        exercise.content = data.content
    if data.language is not None:
        exercise.language = data.language
    db.commit()
    db.refresh(exercise)
    return exercise


RUN_MAP = {
    "Python": run_python,
    "JavaScript": run_javascript,
    "C": run_c,
    "Java": run_java,
}


def evaluate_submission(exercise: Exercise, answer: dict, language: str | None) -> tuple[str, str, str]:
    content = exercise.content or {}

    if exercise.type == "code":
        code = answer.get("code", "")
        lang = language or answer.get("language", "Python")
        mode = content.get("mode", "stdin")
        function_name = content.get("function_name") or "main"
        test_cases = content.get("test_cases", [])
        if not test_cases:
            legacy_expected = (content.get("expected_output") or "").strip()
            if legacy_expected:
                test_cases = [{"input": content.get("test_input", ""), "expected_output": legacy_expected}]
            else:
                return "INCORRECT", "Nenhum caso de teste definido.", ""
        runner = RUN_MAP.get(lang)
        if mode != FUNCTION_MODE and not runner:
            return "INCORRECT", f"Linguagem não suportada: {lang}", ""
        results = []
        output_parts = []
        for i, tc in enumerate(test_cases):
            expected = (tc.get("expected_output") or "").strip()
            if mode == FUNCTION_MODE:
                args = [parse_arg(a) for a in (tc.get("args") or [])]
                result = run_function(lang, code, function_name, args, None)
            else:
                result = runner(code, tc.get("input", ""))
            received = (result.output or "").strip()
            passed = outputs_match(expected, received) and result.exit_code == 0
            results.append(passed)
            detail = f"Teste {i + 1}: {'PASS' if passed else 'FAIL'} (esperado={expected}, recebido={received})"
            if not passed and (result.error or "").strip():
                detail += f"\n  erro: {(result.error or '').strip().splitlines()[0][:200]}"
            output_parts.append(detail)
        output_text = "\n".join(output_parts)
        if all(results):
            return "CORRECT", f"Todos os {len(results)} testes passaram.", output_text
        if any(results):
            return "PARTIAL", f"{sum(results)} de {len(results)} testes passaram.", output_text
        return "INCORRECT", "Nenhum teste passou.", output_text

    if exercise.type == "quiz":
        questions = content.get("questions", [])
        answers = answer.get("answers", [])
        if not questions:
            return "INCORRECT", "Nenhuma pergunta definida.", ""
        correct_count = sum(
            1 for i, q in enumerate(questions)
            if i < len(answers) and answers[i] == q.get("correct_index", q.get("correct"))
        )
        total = len(questions)
        output_text = f"{correct_count} de {total} respostas corretas."
        if correct_count == total:
            return "CORRECT", f"Todas as {total} respostas corretas.", output_text
        if correct_count > 0:
            return "PARTIAL", output_text, output_text
        return "INCORRECT", "Nenhuma resposta correta.", output_text

    if exercise.type == "block":
        expected = (content.get("expected_output") or "").strip()
        received = (answer.get("output") or "").strip()
        required_blocks = content.get("required_blocks") or content.get("expected_blocks") or []
        used_blocks = answer.get("used_blocks") or []
        if required_blocks:
            missing = [b for b in required_blocks if b not in used_blocks]
            if missing:
                return "INCORRECT", f"Blocos obrigatorios faltando: {', '.join(missing)}.", f"Esperado: {expected}\nRecebido: {received}"
        if expected and received == expected:
            return "CORRECT", "Saída correta.", received
        return "INCORRECT", "Saída incorreta.", f"Esperado: {expected}\nRecebido: {received}"

    return "INCORRECT", "Tipo de exercício não suportado.", ""


@router.post(
    "/{classroom_id}/exercises/{exercise_id}/submit",
    response_model=SubmissionResultOut,
    status_code=status.HTTP_201_CREATED,
)
def submit_exercise(
    classroom_id: int,
    exercise_id: int,
    data: SubmissionCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    classroom = get_classroom_with_access(classroom_id, user, db)
    exercise = db.scalar(
        select(Exercise).where(
            Exercise.id == exercise_id,
            Exercise.classroom_id == classroom.id,
        )
    )
    if not exercise:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Exercício não encontrado.")
    if exercise.teacher_id == user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Professores não podem submeter exercícios próprios.",
        )

    status_val, _message, output_text = evaluate_submission(exercise, data.answer, data.language)

    existing_correct = db.scalar(
        select(Submission.id).where(
            Submission.exercise_id == exercise_id,
            Submission.user_id == user.id,
            Submission.status == "CORRECT",
        )
    )
    xp_earned = 0
    if status_val == "CORRECT" and not existing_correct:
        xp_earned = (exercise.content or {}).get("xp", 50)

        user.profile.total_xp += xp_earned
        user.profile.current_xp += xp_earned

    submission = Submission(
        exercise_id=exercise_id,
        user_id=user.id,
        classroom_id=classroom.id,
        status=status_val,
        answer=data.answer,
        output=output_text,
        xp_earned=xp_earned,
    )
    db.add(submission)
    db.commit()
    db.refresh(submission)

    from app.core.achievements import check_and_unlock
    new_achievements = check_and_unlock(user.id, db)

    return SubmissionResultOut(
        id=submission.id,
        exercise_id=submission.exercise_id,
        user_id=submission.user_id,
        classroom_id=submission.classroom_id,
        status=submission.status,
        answer=submission.answer,
        output=submission.output,
        xp_earned=submission.xp_earned,
        created_at=submission.created_at,
        new_achievements=[
            AchievementOut.model_validate(a) for a in new_achievements
        ],
    )


@router.get("/{classroom_id}/exercises/{exercise_id}/submissions", response_model=list[SubmissionOut])
def list_exercise_submissions(
    classroom_id: int,
    exercise_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(require_teacher),
):
    classroom = db.scalar(select(Classroom).where(Classroom.id == classroom_id))
    if not classroom:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Sala não encontrada.")
    if classroom.teacher_id != user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Apenas o professor pode ver todas as submissões.",
        )
    return db.scalars(
        select(Submission)
        .options(joinedload(Submission.user).joinedload(User.profile))
        .where(Submission.exercise_id == exercise_id, Submission.classroom_id == classroom_id)
        .order_by(Submission.created_at.desc())
    ).all()


@router.get("/{classroom_id}/exercises/{exercise_id}/submissions/me", response_model=list[SubmissionOut])
def list_my_submissions(
    classroom_id: int,
    exercise_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    get_classroom_with_access(classroom_id, user, db)
    return db.scalars(
        select(Submission).where(
            Submission.exercise_id == exercise_id,
            Submission.classroom_id == classroom_id,
            Submission.user_id == user.id,
        ).order_by(Submission.created_at.desc())
    ).all()


@router.get("/{classroom_id}/submissions", response_model=list[SubmissionSummary])
def list_classroom_submissions(
    classroom_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(require_teacher),
):
    classroom = db.scalar(select(Classroom).where(Classroom.id == classroom_id))
    if not classroom:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Sala não encontrada.")
    if classroom.teacher_id != user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Apenas o professor pode ver todas as submissões.",
        )
    rows = db.scalars(
        select(Submission)
        .options(
            joinedload(Submission.user).joinedload(User.profile),
            joinedload(Submission.exercise),
        )
        .where(Submission.classroom_id == classroom_id)
        .order_by(Submission.created_at.desc())
    ).all()
    return [
        SubmissionSummary(
            id=s.id,
            exercise_id=s.exercise_id,
            exercise_title=s.exercise.title if s.exercise else "—",
            user_id=s.user_id,
            username=s.user.profile.username if s.user and s.user.profile else "—",
            status=s.status,
            xp_earned=s.xp_earned,
            created_at=s.created_at,
        )
        for s in rows
    ]


@router.get("/{classroom_id}/progress", response_model=list[ClassroomProgressOut])
def classroom_progress(
    classroom_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(require_teacher),
):
    """Matriz de acertos/erros por aluno e exercício (apenas professor)."""
    classroom = db.scalar(select(Classroom).where(Classroom.id == classroom_id))
    if not classroom:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Sala não encontrada.")
    if classroom.teacher_id != user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Apenas o professor pode ver o progresso dos alunos.",
        )

    exercises = db.scalars(
        select(Exercise)
        .where(Exercise.classroom_id == classroom_id)
        .order_by(Exercise.created_at)
    ).all()
    members = db.scalars(
        select(ClassroomMember)
        .options(joinedload(ClassroomMember.user).joinedload(User.profile))
        .where(ClassroomMember.classroom_id == classroom_id)
    ).all()
    submissions = db.scalars(
        select(Submission)
        .where(Submission.classroom_id == classroom_id)
    ).all()

    STATUS_RANK = {"CORRECT": 2, "PARTIAL": 1, "INCORRECT": 0}
    per_user: dict[int, dict[int, dict]] = {}
    for s in submissions:
        u = per_user.setdefault(s.user_id, {})
        agg = u.setdefault(
            s.exercise_id,
            {"best_status": "INCORRECT", "attempts": 0, "xp_earned": 0, "last_attempt_at": None},
        )
        agg["attempts"] += 1
        agg["xp_earned"] += s.xp_earned or 0
        if agg["last_attempt_at"] is None or s.created_at > agg["last_attempt_at"]:
            agg["last_attempt_at"] = s.created_at
        if STATUS_RANK.get(s.status, 0) > STATUS_RANK.get(agg["best_status"], 0):
            agg["best_status"] = s.status

    result = []
    for m in members:
        p = m.user.profile if m.user and m.user.profile else None
        if p is None:
            continue
        user_agg = per_user.get(m.user_id, {})
        result.append(
            ClassroomProgressOut(
                user_id=m.user_id,
                username=p.username,
                avatar_seed=p.avatar_seed,
                preferred_language=p.preferred_language,
                exercises=[
                    ClassroomProgressExercise(
                        exercise_id=e.id,
                        exercise_title=e.title,
                        **user_agg.get(e.id, {"best_status": "-", "attempts": 0, "xp_earned": 0, "last_attempt_at": None}),
                    )
                    for e in exercises
                ],
            )
        )
    return result


@router.get("/{classroom_id}/difficulties")
def classroom_difficulties(
    classroom_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(require_teacher),
):
    """Diagnóstico da turma: exercícios mais difíceis e alunos com dificuldade (apenas professor)."""
    classroom = db.scalar(select(Classroom).where(Classroom.id == classroom_id))
    if not classroom:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Sala não encontrada.")
    if classroom.teacher_id != user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Apenas o professor pode ver o diagnóstico da turma.",
        )

    exercises = db.scalars(
        select(Exercise).where(Exercise.classroom_id == classroom_id).order_by(Exercise.created_at)
    ).all()
    members = db.scalars(
        select(ClassroomMember)
        .options(joinedload(ClassroomMember.user).joinedload(User.profile))
        .where(ClassroomMember.classroom_id == classroom_id)
    ).all()
    names = {
        m.user_id: m.user.profile.username
        for m in members
        if m.user and m.user.profile
    }
    submissions = db.scalars(
        select(Submission)
        .where(Submission.classroom_id == classroom_id)
        .order_by(Submission.created_at, Submission.id)
    ).all()

    per_pair: dict[tuple[int, int], list] = {}
    for s in submissions:
        per_pair.setdefault((s.exercise_id, s.user_id), []).append(s)

    type_label = {"block": "Blocos", "quiz": "Quiz", "code": "Código"}
    ex_rows = []
    student_wrong: dict[int, int] = {}
    student_unsolved: dict[int, list[str]] = {}
    for e in exercises:
        attempted = 0
        solved = 0
        attempts = 0
        wrong = 0
        first_try = 0
        stuck = []
        for uid in names:
            subs = per_pair.get((e.id, uid))
            if not subs:
                continue
            attempted += 1
            idx = next((i for i, x in enumerate(subs) if x.status == "CORRECT"), None)
            considered = subs[: idx + 1] if idx is not None else subs
            attempts += len(considered)
            w = sum(1 for x in considered if x.status != "CORRECT")
            wrong += w
            student_wrong[uid] = student_wrong.get(uid, 0) + w
            if idx is not None:
                solved += 1
                if idx == 0:
                    first_try += 1
            else:
                stuck.append(names[uid])
                student_unsolved.setdefault(uid, []).append(e.title)
        error_rate = round(100 * wrong / attempts) if attempts else 0
        if attempted == 0:
            level = "SEM DADOS"
        elif error_rate >= 60 or (attempted >= 2 and solved / attempted < 0.5):
            level = "CRÍTICO"
        elif error_rate >= 35:
            level = "DIFÍCIL"
        elif error_rate > 0:
            level = "MODERADO"
        else:
            level = "TRANQUILO"
        ex_rows.append(
            {
                "exercise_id": e.id,
                "title": e.title,
                "type": type_label.get(e.type, e.type),
                "students_total": len(names),
                "attempted": attempted,
                "solved": solved,
                "first_try": first_try,
                "attempts": attempts,
                "wrong": wrong,
                "error_rate": error_rate,
                "level": level,
                "stuck_students": stuck,
            }
        )
    order = {"CRÍTICO": 0, "DIFÍCIL": 1, "MODERADO": 2, "TRANQUILO": 3, "SEM DADOS": 4}
    ex_rows.sort(key=lambda r: (order[r["level"]], -r["error_rate"]))

    students = [
        {
            "user_id": uid,
            "username": name,
            "wrong": student_wrong.get(uid, 0),
            "unsolved": student_unsolved.get(uid, []),
            "attempted_any": any(k[1] == uid for k in per_pair),
        }
        for uid, name in names.items()
    ]
    students.sort(key=lambda r: (-len(r["unsolved"]), -r["wrong"]))
    return {"exercises": ex_rows, "students": students}
