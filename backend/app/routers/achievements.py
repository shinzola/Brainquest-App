from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import delete, select
from sqlalchemy.orm import Session, joinedload

from app.core.achievements import check_and_unlock, ensure_achievements_seeded
from app.database import get_db
from app.models.achievement import Achievement, UserAchievement
from app.models.user import User
from app.routers.auth import get_current_user
from app.schemas.achievement import (
    AchievementCreate,
    AchievementOut,
    AchievementUpdate,
    EquipTitleOut,
    UserAchievementOut,
)

router = APIRouter(prefix="/achievements", tags=["Conquistas"])

EDITOR_ROLES = {"TEACHER", "ADMIN", "CONTENT_MANAGER"}


def require_editor(user: User = Depends(get_current_user)) -> User:
    if user.role not in EDITOR_ROLES:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Apenas professores e administradores podem gerenciar conquistas.",
        )
    return user


@router.post("", response_model=AchievementOut, status_code=status.HTTP_201_CREATED)
def create_achievement(
    payload: AchievementCreate,
    db: Session = Depends(get_db),
    user: User = Depends(require_editor),
):
    code = payload.code or payload.title.lower().replace(" ", "_").replace("-", "_")[:80]
    existing = db.scalar(select(Achievement).where(Achievement.code == code))
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Ja existe uma conquista com este codigo.",
        )
    ach = Achievement(
        code=code,
        title=payload.title.strip(),
        description=payload.description.strip(),
        icon=payload.icon,
        category=payload.category,
        requirement_type=payload.requirement_type,
        requirement_value=payload.requirement_value,
        title_name=payload.title_name.strip() or payload.title.strip(),
    )
    db.add(ach)
    db.commit()
    db.refresh(ach)
    return ach


@router.patch("/{achievement_id}", response_model=AchievementOut)
def update_achievement(
    achievement_id: int,
    payload: AchievementUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(require_editor),
):
    ach = db.get(Achievement, achievement_id)
    if not ach:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Conquista nao encontrada.",
        )
    for field, value in payload.model_dump(exclude_none=True).items():
        setattr(ach, field, value)
    db.commit()
    db.refresh(ach)
    return ach


@router.delete("/{achievement_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_achievement(
    achievement_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(require_editor),
):
    ach = db.get(Achievement, achievement_id)
    if not ach:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Conquista nao encontrada.",
        )
    db.execute(
        delete(UserAchievement).where(UserAchievement.achievement_id == achievement_id)
    )
    db.delete(ach)
    db.commit()
    return None


@router.get("", response_model=list[AchievementOut])
def list_all_achievements(db: Session = Depends(get_db)):
    ensure_achievements_seeded(db)
    return db.scalars(select(Achievement).order_by(Achievement.id)).all()


@router.get("/me", response_model=list[UserAchievementOut])
def list_my_achievements(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    check_and_unlock(user.id, db)
    rows = db.scalars(
        select(UserAchievement)
        .options(joinedload(UserAchievement.achievement))
        .where(UserAchievement.user_id == user.id)
        .order_by(UserAchievement.unlocked_at.desc())
    ).all()
    return [
        UserAchievementOut(
            id=ua.id,
            achievement_id=ua.achievement_id,
            code=ua.achievement.code,
            title=ua.achievement.title,
            description=ua.achievement.description,
            icon=ua.achievement.icon,
            category=ua.achievement.category,
            title_name=ua.achievement.title_name,
            unlocked_at=ua.unlocked_at,
            is_equipped=ua.is_equipped,
        )
        for ua in rows
    ]


@router.get("/user/{user_id}", response_model=list[UserAchievementOut])
def list_user_achievements(user_id: int, db: Session = Depends(get_db)):
    rows = db.scalars(
        select(UserAchievement)
        .options(joinedload(UserAchievement.achievement))
        .where(UserAchievement.user_id == user_id)
        .order_by(UserAchievement.unlocked_at.desc())
    ).all()
    return [
        UserAchievementOut(
            id=ua.id,
            achievement_id=ua.achievement_id,
            code=ua.achievement.code,
            title=ua.achievement.title,
            description=ua.achievement.description,
            icon=ua.achievement.icon,
            category=ua.achievement.category,
            title_name=ua.achievement.title_name,
            unlocked_at=ua.unlocked_at,
            is_equipped=ua.is_equipped,
        )
        for ua in rows
    ]


@router.patch("/{achievement_id}/equip", response_model=EquipTitleOut)
def equip_title(
    achievement_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    target = db.scalar(
        select(UserAchievement).where(
            UserAchievement.user_id == user.id,
            UserAchievement.achievement_id == achievement_id,
        )
    )
    if not target:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Voce nao desbloqueou esta conquista.",
        )
    db.query(UserAchievement).filter(
        UserAchievement.user_id == user.id,
        UserAchievement.is_equipped == True,
    ).update({"is_equipped": False})
    target.is_equipped = True
    db.commit()
    db.refresh(target)
    ach = db.scalar(select(Achievement).where(Achievement.id == achievement_id))
    return EquipTitleOut(
        achievement_id=achievement_id,
        title_name=ach.title_name if ach else "",
        is_equipped=True,
    )


@router.delete("/unequip", status_code=status.HTTP_204_NO_CONTENT)
def unequip_title(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    db.query(UserAchievement).filter(
        UserAchievement.user_id == user.id,
        UserAchievement.is_equipped == True,
    ).update({"is_equipped": False})
    db.commit()
    return None
