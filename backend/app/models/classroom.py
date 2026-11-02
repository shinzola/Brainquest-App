from datetime import datetime

from sqlalchemy import BigInteger, DateTime, Enum, ForeignKey, Integer, JSON, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class Classroom(Base):
    __tablename__ = "salas"

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=True)
    teacher_id: Mapped[int] = mapped_column(ForeignKey("usuarios.id"), nullable=False)
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    invite_code: Mapped[str] = mapped_column(String(8), unique=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, server_default=func.now(), onupdate=func.now(), nullable=False
    )

    teacher: Mapped["User"] = relationship("User", back_populates="classrooms")
    members: Mapped[list["ClassroomMember"]] = relationship(
        "ClassroomMember", back_populates="classroom", cascade="all, delete-orphan"
    )
    exercises: Mapped[list["Exercise"]] = relationship(
        "Exercise", back_populates="classroom", cascade="all, delete-orphan"
    )
    submissions: Mapped[list["Submission"]] = relationship(
        "Submission", back_populates="classroom", cascade="all, delete-orphan"
    )


class ClassroomMember(Base):
    __tablename__ = "sala_membros"

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=True)
    classroom_id: Mapped[int] = mapped_column(ForeignKey("salas.id"), nullable=False)
    user_id: Mapped[int] = mapped_column(ForeignKey("usuarios.id"), nullable=False)
    joined_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), nullable=False)

    classroom: Mapped["Classroom"] = relationship("Classroom", back_populates="members")
    user: Mapped["User"] = relationship("User", back_populates="classroom_memberships")


class Exercise(Base):
    __tablename__ = "exercicios"

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=True)
    classroom_id: Mapped[int] = mapped_column(ForeignKey("salas.id"), nullable=False)
    teacher_id: Mapped[int] = mapped_column(ForeignKey("usuarios.id"), nullable=False)
    type: Mapped[str] = mapped_column(
        Enum("block", "quiz", "code", name="exercise_type"), nullable=False
    )
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    content: Mapped[dict] = mapped_column(JSON, nullable=False)
    language: Mapped[str | None] = mapped_column(String(30), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, server_default=func.now(), onupdate=func.now(), nullable=False
    )

    classroom: Mapped["Classroom"] = relationship("Classroom", back_populates="exercises")
    teacher: Mapped["User"] = relationship("User", back_populates="exercises_taught")
    submissions: Mapped[list["Submission"]] = relationship(
        "Submission", back_populates="exercise", cascade="all, delete-orphan"
    )


class Submission(Base):
    __tablename__ = "submissoes"

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=True)
    exercise_id: Mapped[int] = mapped_column(ForeignKey("exercicios.id"), nullable=False)
    user_id: Mapped[int] = mapped_column(ForeignKey("usuarios.id"), nullable=False)
    classroom_id: Mapped[int] = mapped_column(ForeignKey("salas.id"), nullable=False)
    status: Mapped[str] = mapped_column(
        Enum("CORRECT", "INCORRECT", "PARTIAL", name="submission_status"),
        nullable=False,
    )
    answer: Mapped[dict] = mapped_column(JSON, nullable=False)
    output: Mapped[str | None] = mapped_column(Text, nullable=True)
    xp_earned: Mapped[int] = mapped_column(Integer, default=0, server_default="0", nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), nullable=False)

    exercise: Mapped["Exercise"] = relationship("Exercise", back_populates="submissions")
    user: Mapped["User"] = relationship("User", back_populates="submissions")
    classroom: Mapped["Classroom"] = relationship("Classroom", back_populates="submissions")
