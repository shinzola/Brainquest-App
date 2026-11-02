from fastapi import APIRouter, Depends, Query
from sqlalchemy import desc, select
from sqlalchemy.orm import Session

from app.core.achievements import get_equipped_title
from app.core.xp import compute_level
from app.database import get_db
from app.models.user import Profile
from app.schemas.user import RankingEntry

router = APIRouter(prefix="/ranking", tags=["Ranking"])


@router.get("", response_model=list[RankingEntry])
def get_ranking(limit: int = Query(default=20, ge=1, le=100), db: Session = Depends(get_db)):
    profiles = db.scalars(
        select(Profile).order_by(desc(Profile.total_xp)).limit(limit)
    ).all()

    return [
        RankingEntry(
            position=idx + 1,
            user_id=p.user_id,
            username=p.username,
            avatar_seed=p.avatar_seed,
            total_xp=p.total_xp,
            level=compute_level(p.total_xp),
            preferred_language=p.preferred_language,
            title=get_equipped_title(p.user_id, db),
        )
        for idx, p in enumerate(profiles)
    ]
