from datetime import date, datetime

from sqlalchemy import BigInteger, Boolean, Date, DateTime, Enum, ForeignKey, Integer, String, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class User(Base):
    __tablename__ = "usuarios"

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=True)
    email: Mapped[str] = mapped_column(String(255), unique=True, nullable=False)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    role: Mapped[str] = mapped_column(
        Enum("STUDENT", "TEACHER", "ADMIN", "CONTENT_MANAGER", name="user_role"),
        default="STUDENT",
        server_default="STUDENT",
        nullable=False,
    )
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, server_default=func.now(), onupdate=func.now(), nullable=False
    )

    profile: Mapped["Profile"] = relationship("Profile", back_populates="user", uselist=False)
    classrooms: Mapped[list["Classroom"]] = relationship("Classroom", back_populates="teacher")
    classroom_memberships: Mapped[list["ClassroomMember"]] = relationship(
        "ClassroomMember", back_populates="user"
    )
    exercises_taught: Mapped[list["Exercise"]] = relationship("Exercise", back_populates="teacher")
    submissions: Mapped[list["Submission"]] = relationship("Submission", back_populates="user")
    achievement_links: Mapped[list["UserAchievement"]] = relationship(
        "UserAchievement", back_populates="user", cascade="all, delete-orphan"
    )
    track_progress: Mapped[list["TrackProgress"]] = relationship(
        "TrackProgress", back_populates="user", cascade="all, delete-orphan"
    )


class Profile(Base):
    __tablename__ = "perfis"

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=True)
    user_id: Mapped[int] = mapped_column(
        ForeignKey("usuarios.id"), unique=True, nullable=False
    )
    username: Mapped[str] = mapped_column(String(50), unique=True, nullable=False)
    full_name: Mapped[str | None] = mapped_column(String(150), nullable=True)
    avatar_seed: Mapped[str] = mapped_column(
        String(100), default="pixel_default", server_default="pixel_default", nullable=False
    )
    preferred_language: Mapped[str | None] = mapped_column(String(30), nullable=True)
    theme_preference: Mapped[str] = mapped_column(
        String(10), default="dark", server_default="dark", nullable=False
    )
    level: Mapped[int] = mapped_column(Integer, default=1, server_default="1", nullable=False)
    current_xp: Mapped[int] = mapped_column(Integer, default=0, server_default="0", nullable=False)
    total_xp: Mapped[int] = mapped_column(Integer, default=0, server_default="0", nullable=False)
    current_streak: Mapped[int] = mapped_column(Integer, default=0, server_default="0", nullable=False)
    max_streak: Mapped[int] = mapped_column(Integer, default=0, server_default="0", nullable=False)
    last_activity_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, server_default=func.now(), onupdate=func.now(), nullable=False
    )

    user: Mapped[User] = relationship("User", back_populates="profile")
