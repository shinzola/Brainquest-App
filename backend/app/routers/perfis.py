from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.core.achievements import get_equipped_title
from app.core.xp import compute_level
from app.database import get_db
from app.models.achievement import UserAchievement
from app.models.user import Profile, User
from app.schemas.user import ProfileCreate, ProfileResponse, ProfileUpdate, PublicProfileOut

router = APIRouter(prefix="/perfis", tags=["Perfis"])


@router.get("", response_model=list[ProfileResponse])
def list_perfis(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return db.scalars(select(Profile).offset(skip).limit(limit)).all()


@router.get("/{perfil_id}", response_model=ProfileResponse)
def get_perfil(perfil_id: int, db: Session = Depends(get_db)):
    profile = db.scalar(select(Profile).where(Profile.id == perfil_id))
    if profile is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Perfil não encontrado.")
    return profile


@router.post("", response_model=ProfileResponse, status_code=status.HTTP_201_CREATED)
def create_perfil(data: ProfileCreate, db: Session = Depends(get_db)):
    if db.scalar(select(User.id).where(User.id == data.user_id)) is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Usuário não encontrado.")
    if db.scalar(select(Profile.id).where(Profile.user_id == data.user_id)) is not None:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Usuário já possui um perfil.")
    if db.scalar(select(Profile.id).where(Profile.username == data.username)) is not None:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Nome de usuário já está em uso.")
    profile = Profile(**data.model_dump())
    db.add(profile)
    db.commit()
    db.refresh(profile)
    return profile


@router.put("/{perfil_id}", response_model=ProfileResponse)
def update_perfil(perfil_id: int, data: ProfileUpdate, db: Session = Depends(get_db)):
    profile = db.scalar(select(Profile).where(Profile.id == perfil_id))
    if profile is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Perfil não encontrado.")
    update_data = data.model_dump(exclude_unset=True)
    if "username" in update_data:
        existing = db.scalar(
            select(Profile.id).where(Profile.username == update_data["username"], Profile.id != perfil_id)
        )
        if existing is not None:
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Nome de usuário já está em uso.")
    for field, value in update_data.items():
        setattr(profile, field, value)
    db.commit()
    db.refresh(profile)
    return profile


@router.get("/user/{user_id}/public", response_model=PublicProfileOut)
def get_public_profile(user_id: int, db: Session = Depends(get_db)):
    """Perfil publico de outro usuário (somente leitura)."""
    user = db.scalar(
        select(User).options(joinedload(User.profile)).where(User.id == user_id)
    )
    if user is None or user.profile is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Usuário não encontrado.")
    unlocked = len(
        db.scalars(
            select(UserAchievement.id).where(UserAchievement.user_id == user_id)
        ).all()
    )
    return PublicProfileOut(
        user_id=user.id,
        username=user.profile.username,
        full_name=user.profile.full_name,
        avatar_seed=user.profile.avatar_seed,
        preferred_language=user.profile.preferred_language,
        level=compute_level(user.profile.total_xp),
        total_xp=user.profile.total_xp,
        current_streak=user.profile.current_streak,
        max_streak=user.profile.max_streak,
        last_activity_date=user.profile.last_activity_date,
        member_since=user.created_at,
        title=get_equipped_title(user.id, db),
        unlocked_achievements=unlocked,
    )


@router.delete("/{perfil_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_perfil(perfil_id: int, db: Session = Depends(get_db)):
    profile = db.scalar(select(Profile).where(Profile.id == perfil_id))
    if profile is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Perfil não encontrado.")
    db.delete(profile)
    db.commit()
    return None
