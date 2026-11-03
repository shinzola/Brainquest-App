from datetime import date, timedelta

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.classroom import Submission
from app.models.track import TrackProgress
from app.models.user import User
from app.routers.auth import get_current_user
from app.routers.tracks import list_track_meta
from app.schemas.stats import CategoryStat, DailyStat, StatsOut, StatusStat, TrackStat

router = APIRouter(prefix="/stats", tags=["Estatisticas"])

WEEKDAYS = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sab", "Dom"]


@router.get("/me", response_model=StatsOut)
def my_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    user_id = current_user.id

    submissions = db.scalars(
        select(Submission).where(Submission.user_id == user_id)
    ).all()

    today = date.today()
    daily = []
    for offset in range(6, -1, -1):
        day = today - timedelta(days=offset)
        day_subs = [s for s in submissions if s.created_at.date() == day]
        daily.append(
            DailyStat(
                day=WEEKDAYS[day.weekday()],
                desafios=len(day_subs),
                xp=sum(s.xp_earned for s in day_subs),
            )
        )

    by_type = {"block": 0, "quiz": 0, "code": 0}
    status_counts = {"CORRECT": 0, "PARTIAL": 0, "INCORRECT": 0}
    for s in submissions:
        if s.status in status_counts:
            status_counts[s.status] += 1
        if s.status == "CORRECT" and s.exercise and s.exercise.type in by_type:
            by_type[s.exercise.type] += 1

    categories = [
        CategoryStat(name="Blocos", value=by_type["block"]),
        CategoryStat(name="Quiz", value=by_type["quiz"]),
        CategoryStat(name="Código", value=by_type["code"]),
    ]
    statuses = [
        StatusStat(name="Corretos", value=status_counts["CORRECT"]),
        StatusStat(name="Parciais", value=status_counts["PARTIAL"]),
        StatusStat(name="Incorretos", value=status_counts["INCORRECT"]),
    ]

    tracks = []
    for meta in list_track_meta(db):
        completed = db.scalars(
            select(TrackProgress.lesson_id).where(
                TrackProgress.user_id == user_id,
                TrackProgress.track_slug == meta["slug"],
            )
        ).all()
        tracks.append(
            TrackStat(
                slug=meta["slug"],
                title=meta["title"][:18],
                completed=len(completed),
                total=meta["lessons_count"],
            )
        )

    return StatsOut(
        total_submissions=len(submissions),
        total_solved=status_counts["CORRECT"],
        total_correct=status_counts["CORRECT"],
        total_partial=status_counts["PARTIAL"],
        total_incorrect=status_counts["INCORRECT"],
        daily=daily,
        categories=categories,
        statuses=statuses,
        tracks=tracks,
    )
