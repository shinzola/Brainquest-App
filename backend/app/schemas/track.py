from datetime import datetime
from typing import Any, Literal

from pydantic import BaseModel, Field

from app.schemas.achievement import AchievementOut


class TrackMeta(BaseModel):
    slug: str
    title: str
    difficulty: str
    lessons_count: int
    xp_total: int
    order: int


class TrackSummaryOut(BaseModel):
    slug: str
    title: str
    difficulty: str
    lessons_count: int
    completed_count: int
    xp_total: int
    xp_earned: int
    progress_pct: int
    is_unlocked: bool
    is_completed: bool
    order: int


class TrackProgressOut(BaseModel):
    track_slug: str
    completed_lessons: list[int]
    current_lesson: int
    is_completed: bool
    progress_pct: int


class LessonCompleteOut(BaseModel):
    track_slug: str
    lesson_id: int
    completed: bool
    xp_earned: int
    track_completed: bool
    new_achievements: list[AchievementOut] = []


class TrackCreate(BaseModel):
    title: str = Field(min_length=3, max_length=150)
    difficulty: Literal["INICIANTE", "INTERMEDIARIO", "AVANCADO"] = "INICIANTE"
    xp_total: int = Field(default=400, ge=50, le=10000)
    lessons: list[dict[str, Any]] = Field(default_factory=list)


class TrackUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=3, max_length=150)
    difficulty: Literal["INICIANTE", "INTERMEDIARIO", "AVANCADO"] | None = None
    xp_total: int | None = Field(default=None, ge=50, le=10000)
    lessons: list[dict[str, Any]] | None = None


class TrackContentOut(BaseModel):
    slug: str
    title: str
    difficulty: str
    is_default: bool
    content: list[dict[str, Any]]
