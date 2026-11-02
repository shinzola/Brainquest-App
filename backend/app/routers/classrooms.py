import secrets
import string

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.models.classroom import Classroom, ClassroomMember, Exercise, Submission
from app.models.user import Profile, User
from app.routers.auth import get_current_user
from app.routers.code import run_c, run_java, run_javascript, run_python
from app.core.achievements import get_equipped_title
from app.core.xp import compute_level
from app.schemas.classroom import (
    ClassroomCreate,
    ClassroomJoinIn,
    ClassroomMemberOut,
    ClassroomOut,
    ClassroomRankingEntry,
    ClassroomUpdate,
    ExerciseCreate,
    ExerciseOut,
    ExerciseUpdate,
    SubmissionCreate,
    SubmissionOut,
    SubmissionSummary,
)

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
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Sala nao encontrada.")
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
                detail="Voce nao tem acesso a esta sala.",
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
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Sala nao encontrada.")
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
                detail="Voce nao tem acesso a esta sala.",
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
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Codigo de sala invalido.")
    if classroom.teacher_id == user.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Voce e o professor desta sala.",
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
            detail="Voce ja esta nesta sala.",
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
                "level": compute_level(p.total_xp),
                "title": get_equipped_title(m.user_id, db),
            }
        )
    rows.sort(key=lambda r: r["total_xp"], reverse=True)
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
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Sala nao encontrada.")
    if classroom.teacher_id != user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Voce nao e o professor desta sala.",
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
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Sala nao encontrada.")
    if classroom.teacher_id != user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Voce nao e o professor desta sala.",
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
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Exercicio nao encontrado.")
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
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Exercicio nao encontrado.")
    if exercise.teacher_id != user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Voce nao e o professor deste exercicio.",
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
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Sala nao encontrada.")
    if classroom.teacher_id != user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Voce nao e o professor desta sala.",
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
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Sala nao encontrada.")
    if classroom.teacher_id != user.id and user.id != user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Voce so pode remover a si mesmo ou ser o professor da sala.",
        )
    member = db.scalar(
        select(ClassroomMember).where(
            ClassroomMember.classroom_id == classroom_id,
            ClassroomMember.user_id == user_id,
        )
    )
    if not member:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Membro nao encontrado nesta sala.")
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
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Exercicio nao encontrado.")
    if exercise.teacher_id != user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Voce nao e o professor deste exercicio.",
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
        test_cases = content.get("test_cases", [])
        if not test_cases:
            return "INCORRECT", "Nenhum caso de teste definido.", ""
        runner = RUN_MAP.get(lang)
        if not runner:
            return "INCORRECT", f"Linguagem nao suportada: {lang}", ""
        results = []
        output_parts = []
        for i, tc in enumerate(test_cases):
            stdin = tc.get("input", "")
            expected = tc.get("expected_output", "").strip()
            result = runner(code, stdin)
            received = result.output.strip()
            passed = received == expected and result.exit_code == 0
            results.append(passed)
            output_parts.append(f"Teste {i + 1}: {'PASS' if passed else 'FAIL'} (esperado={expected}, recebido={received})")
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
            if i < len(answers) and answers[i] == q.get("correct")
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
            return "CORRECT", "Saida correta.", received
        return "INCORRECT", "Saida incorreta.", f"Esperado: {expected}\nRecebido: {received}"

    return "INCORRECT", "Tipo de exercicio nao suportado.", ""


@router.post(
    "/{classroom_id}/exercises/{exercise_id}/submit",
    response_model=SubmissionOut,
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
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Exercicio nao encontrado.")
    if exercise.teacher_id == user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Professores nao podem submeter exercicios proprios.",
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
    check_and_unlock(user.id, db)

    return submission


@router.get("/{classroom_id}/exercises/{exercise_id}/submissions", response_model=list[SubmissionOut])
def list_exercise_submissions(
    classroom_id: int,
    exercise_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(require_teacher),
):
    classroom = db.scalar(select(Classroom).where(Classroom.id == classroom_id))
    if not classroom:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Sala nao encontrada.")
    if classroom.teacher_id != user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Apenas o professor pode ver todas as submissoes.",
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
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Sala nao encontrada.")
    if classroom.teacher_id != user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Apenas o professor pode ver todas as submissoes.",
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
