from datetime import datetime
from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field

from app.schemas.achievement import AchievementOut


class ClassroomCreate(BaseModel):
    name: str = Field(min_length=3, max_length=100)
    description: str | None = Field(default=None, max_length=500)


class ClassroomOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    teacher_id: int
    teacher_name: str
    name: str
    description: str | None
    invite_code: str
    member_count: int
    created_at: datetime


class ClassroomJoinIn(BaseModel):
    invite_code: str = Field(min_length=4, max_length=10)


class ClassroomMemberOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    user_id: int
    username: str
    avatar_seed: str
    preferred_language: str | None
    joined_at: datetime


class ExerciseCreate(BaseModel):
    type: Literal["block", "quiz", "code"]
    title: str = Field(min_length=3, max_length=200)
    description: str | None = Field(default=None, max_length=1000)
    content: dict[str, Any]
    language: str | None = Field(default=None, max_length=30)


class ExerciseOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    classroom_id: int
    teacher_id: int
    type: str
    title: str
    description: str | None
    content: dict[str, Any]
    language: str | None
    created_at: datetime


class ClassroomUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=3, max_length=100)
    description: str | None = Field(default=None, max_length=500)


class ExerciseUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=3, max_length=200)
    description: str | None = Field(default=None, max_length=1000)
    content: dict[str, Any] | None = None
    language: str | None = Field(default=None, max_length=30)


class SubmissionCreate(BaseModel):
    answer: dict[str, Any]
    language: str | None = Field(default=None, max_length=30)


class SubmissionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    exercise_id: int
    user_id: int
    classroom_id: int
    status: str
    answer: dict[str, Any]
    output: str | None
    xp_earned: int
    created_at: datetime


class SubmissionSummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    exercise_id: int
    exercise_title: str
    user_id: int
    username: str
    status: str
    xp_earned: int
    created_at: datetime


class ClassroomRankingEntry(BaseModel):
    position: int
    user_id: int
    username: str
    avatar_seed: str
    preferred_language: str | None
    total_xp: int
    classroom_xp: int = 0
    level: int
    title: str | None = None


class SubmissionResultOut(SubmissionOut):
    new_achievements: list[AchievementOut] = []


class ClassroomProgressExercise(BaseModel):
    exercise_id: int
    exercise_title: str
    best_status: str
    attempts: int
    xp_earned: int
    last_attempt_at: datetime | None


class ClassroomProgressOut(BaseModel):
    user_id: int
    username: str
    avatar_seed: str
    preferred_language: str | None
    exercises: list[ClassroomProgressExercise]
