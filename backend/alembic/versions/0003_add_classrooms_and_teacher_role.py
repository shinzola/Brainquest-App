"""add teacher role, salas, sala_membros, exercicios tables

Revision ID: 0003
Revises: 0002
Create Date: 2026-11-01
"""
from alembic import op
import sqlalchemy as sa

revision = "0003"
down_revision = "0002"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.execute(
        "ALTER TABLE usuarios MODIFY COLUMN role "
        "ENUM('STUDENT', 'TEACHER', 'ADMIN', 'CONTENT_MANAGER') NOT NULL DEFAULT 'STUDENT'"
    )

    op.create_table(
        "salas",
        sa.Column("id", sa.BigInteger(), primary_key=True, autoincrement=True),
        sa.Column("teacher_id", sa.BigInteger(), nullable=False),
        sa.Column("name", sa.String(length=100), nullable=False),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("invite_code", sa.String(length=8), nullable=False),
        sa.Column("created_at", sa.DateTime(), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(), server_default=sa.func.now(), nullable=False),
        sa.ForeignKeyConstraint(["teacher_id"], ["usuarios.id"]),
    )
    op.create_index("ix_salas_invite_code", "salas", ["invite_code"], unique=True)
    op.create_index("ix_salas_teacher_id", "salas", ["teacher_id"])

    op.create_table(
        "sala_membros",
        sa.Column("id", sa.BigInteger(), primary_key=True, autoincrement=True),
        sa.Column("classroom_id", sa.BigInteger(), nullable=False),
        sa.Column("user_id", sa.BigInteger(), nullable=False),
        sa.Column("joined_at", sa.DateTime(), server_default=sa.func.now(), nullable=False),
        sa.ForeignKeyConstraint(["classroom_id"], ["salas.id"]),
        sa.ForeignKeyConstraint(["user_id"], ["usuarios.id"]),
        sa.UniqueConstraint("classroom_id", "user_id", name="uq_sala_membros_classroom_user"),
    )

    op.create_table(
        "exercicios",
        sa.Column("id", sa.BigInteger(), primary_key=True, autoincrement=True),
        sa.Column("classroom_id", sa.BigInteger(), nullable=False),
        sa.Column("teacher_id", sa.BigInteger(), nullable=False),
        sa.Column(
            "type",
            sa.Enum("block", "quiz", "code", name="exercise_type"),
            nullable=False,
        ),
        sa.Column("title", sa.String(length=200), nullable=False),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("content", sa.JSON(), nullable=False),
        sa.Column("language", sa.String(length=30), nullable=True),
        sa.Column("created_at", sa.DateTime(), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(), server_default=sa.func.now(), nullable=False),
        sa.ForeignKeyConstraint(["classroom_id"], ["salas.id"]),
        sa.ForeignKeyConstraint(["teacher_id"], ["usuarios.id"]),
    )
    op.create_index("ix_exercicios_classroom_id", "exercicios", ["classroom_id"])


def downgrade() -> None:
    op.drop_index("ix_exercicios_classroom_id", table_name="exercicios")
    op.drop_table("exercicios")
    op.drop_table("sala_membros")
    op.drop_index("ix_salas_teacher_id", table_name="salas")
    op.drop_index("ix_salas_invite_code", table_name="salas")
    op.drop_table("salas")
    op.execute(
        "ALTER TABLE usuarios MODIFY COLUMN role "
        "ENUM('STUDENT', 'ADMIN', 'CONTENT_MANAGER') NOT NULL DEFAULT 'STUDENT'"
    )
