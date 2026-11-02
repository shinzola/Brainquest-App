from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class UserRegister(BaseModel):
    username: str = Field(min_length=3, max_length=50, pattern=r"^[A-Za-z0-9_.-]+$")
    email: EmailStr
    password: str = Field(min_length=6, max_length=72)
    role: Literal["STUDENT", "TEACHER"] = "STUDENT"


class UserLogin(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=72)


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    username: str
    email: EmailStr
    role: str
    created_at: datetime
    xp: int
    level: int
    streak_days: int
    avatar_seed: str
    preferred_language: str | None
    onboarding_completed: bool
    title: str | None = None
    theme_preference: str = "dark"


class ProfileSetupIn(BaseModel):
    avatar_seed: str = Field(min_length=3, max_length=100)
    preferred_language: Literal["Python", "Java", "JavaScript", "C"]


class ThemeUpdateIn(BaseModel):
    theme_preference: Literal["dark", "light"]


class ProfileUpdateIn(BaseModel):
    username: str | None = Field(default=None, min_length=3, max_length=50, pattern=r"^[A-Za-z0-9_.-]+$")
    email: EmailStr | None = None
    password: str | None = Field(default=None, min_length=8, max_length=72)
    avatar_seed: str | None = Field(default=None, min_length=3, max_length=100)
    full_name: str | None = Field(default=None, max_length=150)
    preferred_language: Literal["Python", "Java", "JavaScript", "C"] | None = None
    theme_preference: Literal["dark", "light"] | None = None


class RankingEntry(BaseModel):
    position: int
    user_id: int
    username: str
    avatar_seed: str
    total_xp: int
    level: int
    preferred_language: str | None
    title: str | None = None


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: UserOut


class RefreshTokenIn(BaseModel):
    refresh_token: str | None = None


class UserCreate(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6, max_length=72)
    role: Literal["STUDENT", "TEACHER", "ADMIN", "CONTENT_MANAGER"] = "STUDENT"
    is_active: bool = True


class UserUpdate(BaseModel):
    email: EmailStr | None = None
    password: str | None = Field(default=None, min_length=6, max_length=72)
    role: Literal["STUDENT", "TEACHER", "ADMIN", "CONTENT_MANAGER"] | None = None
    is_active: bool | None = None


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    email: EmailStr
    role: str
    is_active: bool
    created_at: datetime
    updated_at: datetime


class ProfileCreate(BaseModel):
    user_id: int
    username: str = Field(min_length=3, max_length=50, pattern=r"^[A-Za-z0-9_.-]+$")
    full_name: str | None = None
    avatar_seed: str = Field(default="pixel_default", min_length=3, max_length=100)
    preferred_language: str | None = None
    theme_preference: str = Field(default="dark", min_length=3, max_length=10)
    level: int = Field(default=1, ge=1)
    current_xp: int = Field(default=0, ge=0)
    total_xp: int = Field(default=0, ge=0)
    current_streak: int = Field(default=0, ge=0)
    max_streak: int = Field(default=0, ge=0)
    last_activity_date: date | None = None


class ProfileUpdate(BaseModel):
    username: str | None = Field(default=None, min_length=3, max_length=50, pattern=r"^[A-Za-z0-9_.-]+$")
    full_name: str | None = None
    avatar_seed: str | None = Field(default=None, min_length=3, max_length=100)
    preferred_language: str | None = None
    theme_preference: str | None = Field(default=None, min_length=3, max_length=10)
    level: int | None = Field(default=None, ge=1)
    current_xp: int | None = Field(default=None, ge=0)
    total_xp: int | None = Field(default=None, ge=0)
    current_streak: int | None = Field(default=None, ge=0)
    max_streak: int | None = Field(default=None, ge=0)
    last_activity_date: date | None = None


class ProfileResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    username: str
    full_name: str | None
    avatar_seed: str
    preferred_language: str | None
    theme_preference: str
    level: int
    current_xp: int
    total_xp: int
    current_streak: int
    max_streak: int
    last_activity_date: date | None
    created_at: datetime
    updated_at: datetime


class PublicProfileOut(BaseModel):
    user_id: int
    username: str
    full_name: str | None
    avatar_seed: str
    preferred_language: str | None
    level: int
    total_xp: int
    current_streak: int
    max_streak: int
    last_activity_date: date | None
    member_since: datetime
    title: str | None = None
    unlocked_achievements: int = 0
