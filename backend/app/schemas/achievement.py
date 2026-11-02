from datetime import datetime
from typing import Literal, Optional

from pydantic import BaseModel, ConfigDict


class AchievementOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    code: str
    title: str
    description: str
    icon: str
    category: str
    requirement_type: str
    requirement_value: int
    title_name: str


REQUIREMENT_TYPES = Literal[
    "exercises_solved", "total_xp", "max_streak", "total_submissions",
    "classrooms_joined", "classrooms_created", "quiz_solved", "code_solved",
    "first_try_correct", "tracks_completed",
]

CATEGORIES = Literal["exercises", "xp", "streak", "social", "special"]


class AchievementCreate(BaseModel):
    code: Optional[str] = None
    title: str
    description: str = ""
    icon: str = "trophy_bronze"
    category: CATEGORIES = "special"
    requirement_type: REQUIREMENT_TYPES = "exercises_solved"
    requirement_value: int = 1
    title_name: str = ""


class AchievementUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    icon: Optional[str] = None
    category: Optional[CATEGORIES] = None
    requirement_type: Optional[REQUIREMENT_TYPES] = None
    requirement_value: Optional[int] = None
    title_name: Optional[str] = None


class UserAchievementOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    achievement_id: int
    code: str
    title: str
    description: str
    icon: str
    category: str
    title_name: str
    unlocked_at: datetime
    is_equipped: bool


class EquipTitleOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    achievement_id: int
    title_name: str
    is_equipped: bool
