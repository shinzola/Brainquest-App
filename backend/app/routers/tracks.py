import re
import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.track import TrackProgress, Trilha
from app.models.user import User
from app.routers.auth import get_current_user
from app.schemas.achievement import AchievementOut
from app.schemas.track import (
    LessonCompleteOut,
    TrackContentOut,
    TrackProgressOut,
    TrackSummaryOut,
    TrackCreate,
    TrackUpdate,
)

router = APIRouter(prefix="/tracks", tags=["Trilhas"])

DEFAULT_LESSON_COUNT = 7


def require_teacher(user: User = Depends(get_current_user)) -> User:
    if user.role != "TEACHER":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Acesso restrito a professores.",
        )
    return user


def _lessons_count(t: Trilha) -> int:
    if t.is_default:
        return DEFAULT_LESSON_COUNT
    lessons = (t.content or {}).get("lessons") or []
    return len(lessons) if lessons else 0


def _get_track_list(db: Session) -> list[Trilha]:
    return list(db.scalars(select(Trilha).order_by(Trilha.order)).all())


def list_track_meta(db: Session) -> list[dict]:
    return [
        {
            "slug": t.slug,
            "title": t.title,
            "difficulty": t.difficulty,
            "lessons_count": _lessons_count(t),
            "xp_total": t.xp_total,
            "order": t.order,
            "is_default": t.is_default,
        }
        for t in _get_track_list(db)
    ]


def _get_track(db: Session, slug: str) -> Trilha:
    t = db.scalar(select(Trilha).where(Trilha.slug == slug))
    if t is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Trilha não encontrada.")
    return t


def _get_completed_lessons(user_id: int, track_slug: str, db: Session) -> list[int]:
    rows = db.scalars(
        select(TrackProgress.lesson_id)
        .where(TrackProgress.user_id == user_id, TrackProgress.track_slug == track_slug)
        .order_by(TrackProgress.lesson_id)
    ).all()
    return list(rows)


def _is_track_completed(user_id: int, t: Trilha, db: Session) -> bool:
    completed = _get_completed_lessons(user_id, t.slug, db)
    return len(completed) >= _lessons_count(t)


def _is_track_unlocked(user_id: int, t: Trilha, tracks: list[Trilha], db: Session) -> bool:
    if t.order <= 1:
        return True
    prev = next((x for x in tracks if x.order == t.order - 1), None)
    if prev is None:
        return False
    return _is_track_completed(user_id, prev, db)


def _to_summary(user_id: int, t: Trilha, tracks: list[Trilha], db: Session) -> TrackSummaryOut:
    completed = _get_completed_lessons(user_id, t.slug, db)
    count = _lessons_count(t)
    xp_per_lesson = (t.xp_total // count) if count else 0
    return TrackSummaryOut(
        slug=t.slug,
        title=t.title,
        difficulty=t.difficulty,
        lessons_count=count,
        completed_count=len(completed),
        xp_total=t.xp_total,
        xp_earned=len(completed) * xp_per_lesson,
        progress_pct=round((len(completed) / count) * 100) if count else 0,
        is_unlocked=_is_track_unlocked(user_id, t, tracks, db),
        is_completed=_is_track_completed(user_id, t, db),
        order=t.order,
    )


@router.get("", response_model=list[TrackSummaryOut])
def list_tracks(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    tracks = _get_track_list(db)
    return [_to_summary(current_user.id, t, tracks, db) for t in tracks]


@router.get("/{track_slug}/progress", response_model=TrackProgressOut)
def get_track_progress(
    track_slug: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    t = _get_track(db, track_slug)
    completed = _get_completed_lessons(current_user.id, track_slug, db)
    count = _lessons_count(t)
    current_lesson = 1
    for i in range(1, count + 1):
        if i not in completed:
            current_lesson = i
            break
    else:
        current_lesson = count
    return TrackProgressOut(
        track_slug=track_slug,
        completed_lessons=completed,
        current_lesson=current_lesson,
        is_completed=len(completed) >= count,
        progress_pct=round((len(completed) / count) * 100) if count else 0,
    )


@router.get("/{track_slug}/content", response_model=TrackContentOut)
def get_track_content(
    track_slug: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    t = _get_track(db, track_slug)
    return TrackContentOut(
        slug=t.slug,
        title=t.title,
        difficulty=t.difficulty,
        is_default=t.is_default,
        content=(t.content or {}).get("lessons") or [],
    )


@router.post("", response_model=TrackContentOut, status_code=status.HTTP_201_CREATED)
def create_track(
    data: TrackCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_teacher),
):
    tracks = _get_track_list(db)
    max_order = max((x.order for x in tracks), default=0)
    base = re.sub(r"[^a-z0-9]+", "-", data.title.lower()).strip("-") or "trilha"
    slug = base
    suffix = 1
    while db.scalar(select(Trilha.id).where(Trilha.slug == slug)) is not None:
        suffix += 1
        slug = f"{base}-{suffix}"
    t = Trilha(
        slug=slug,
        title=data.title.strip(),
        difficulty=data.difficulty,
        xp_total=data.xp_total,
        order=max_order + 1,
        is_default=False,
        teacher_id=current_user.id,
        content={"lessons": data.lessons},
    )
    db.add(t)
    db.commit()
    db.refresh(t)
    return TrackContentOut(
        slug=t.slug,
        title=t.title,
        difficulty=t.difficulty,
        is_default=t.is_default,
        content=(t.content or {}).get("lessons") or [],
    )


@router.patch("/{track_slug}", response_model=TrackContentOut)
def update_track(
    track_slug: str,
    data: TrackUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    t = _get_track(db, track_slug)
    if t.is_default and current_user.role != "ADMIN":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Trilhas padrão só podem ser editadas pelo administrador.",
        )
    if not t.is_default and t.teacher_id != current_user.id and current_user.role != "ADMIN":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Você não tem permissão para editar esta trilha.",
        )
    if data.title is not None:
        t.title = data.title.strip()
    if data.difficulty is not None:
        t.difficulty = data.difficulty
    if data.xp_total is not None:
        t.xp_total = data.xp_total
    if data.lessons is not None:
        t.content = {"lessons": data.lessons}
    db.commit()
    db.refresh(t)
    return TrackContentOut(
        slug=t.slug,
        title=t.title,
        difficulty=t.difficulty,
        is_default=t.is_default,
        content=(t.content or {}).get("lessons") or [],
    )


@router.delete("/{track_slug}", status_code=status.HTTP_204_NO_CONTENT)
def delete_track(
    track_slug: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    t = _get_track(db, track_slug)
    if t.is_default and current_user.role != "ADMIN":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Trilhas padrão só podem ser excluidas pelo administrador.",
        )
    if not t.is_default and t.teacher_id != current_user.id and current_user.role != "ADMIN":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Você não tem permissão para excluir esta trilha.",
        )
    db.execute(delete(TrackProgress).where(TrackProgress.track_slug == t.slug))
    db.delete(t)
    db.commit()
    return None


@router.post("/{track_slug}/lessons/{lesson_id}/complete", response_model=LessonCompleteOut)
def complete_lesson(
    track_slug: str,
    lesson_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    t = _get_track(db, track_slug)
    count = _lessons_count(t)
    if lesson_id < 1 or lesson_id > count:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Lição inválida.")
    tracks = _get_track_list(db)
    if not _is_track_unlocked(current_user.id, t, tracks, db):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Trilha bloqueada. Conclua a trilha anterior primeiro.",
        )
    completed = _get_completed_lessons(current_user.id, track_slug, db)
    if lesson_id > 1 and (lesson_id - 1) not in completed:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Lição bloqueada. Conclua a lição anterior primeiro.",
        )
    existing = db.scalar(
        select(TrackProgress.id).where(
            TrackProgress.user_id == current_user.id,
            TrackProgress.track_slug == track_slug,
            TrackProgress.lesson_id == lesson_id,
        )
    )
    if existing is not None:
        xp_per_lesson = (t.xp_total // count) if count else 0
        return LessonCompleteOut(
            track_slug=track_slug,
            lesson_id=lesson_id,
            completed=True,
            xp_earned=0,
            track_completed=_is_track_completed(current_user.id, t, db),
            new_achievements=[],
        )
    progress = TrackProgress(
        user_id=current_user.id,
        track_slug=track_slug,
        lesson_id=lesson_id,
    )
    db.add(progress)
    xp_per_lesson = (t.xp_total // count) if count else 0
    current_user.profile.total_xp += xp_per_lesson
    current_user.profile.current_xp += xp_per_lesson
    db.commit()

    from app.core.achievements import check_and_unlock
    new_achievements = check_and_unlock(current_user.id, db)

    return LessonCompleteOut(
        track_slug=track_slug,
        lesson_id=lesson_id,
        completed=True,
        xp_earned=xp_per_lesson,
        track_completed=_is_track_completed(current_user.id, t, db),
        new_achievements=[
            AchievementOut.model_validate(a) for a in new_achievements
        ],
    )


@router.delete("/progress", status_code=status.HTTP_204_NO_CONTENT)
def reset_all_progress(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    db.execute(delete(TrackProgress).where(TrackProgress.user_id == current_user.id))
    db.commit()
    return None


@router.delete("/{track_slug}/progress", status_code=status.HTTP_204_NO_CONTENT)
def reset_track_progress(
    track_slug: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    _get_track(db, track_slug)
    db.execute(
        delete(TrackProgress).where(
            TrackProgress.user_id == current_user.id,
            TrackProgress.track_slug == track_slug,
        )
    )
    db.commit()
    return None
