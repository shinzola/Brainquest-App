"""create trilhas dynamic

Revision ID: 0008
Revises: 0007
Create Date: 2026-11-02
"""
from alembic import op
import sqlalchemy as sa

revision = "0008"
down_revision = "0007"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "trilhas",
        sa.Column("id", sa.BigInteger, primary_key=True, autoincrement=True),
        sa.Column("slug", sa.String(50), nullable=False, unique=True),
        sa.Column("title", sa.String(150), nullable=False),
        sa.Column(
            "difficulty",
            sa.Enum("INICIANTE", "INTERMEDIARIO", "AVANCADO", name="track_difficulty"),
            nullable=False,
        ),
        sa.Column("xp_total", sa.Integer, nullable=False, server_default="400"),
        sa.Column("order", sa.Integer, nullable=False),
        sa.Column("is_default", sa.Boolean, nullable=False, server_default=sa.text("0")),
        sa.Column(
            "teacher_id",
            sa.BigInteger,
            sa.ForeignKey("usuarios.id"),
            nullable=True,
        ),
        sa.Column("content", sa.JSON, nullable=True),
        sa.Column("created_at", sa.DateTime, server_default=sa.func.now(), nullable=False),
        sa.Column(
            "updated_at",
            sa.DateTime,
            server_default=sa.func.now(),
            onupdate=sa.func.now(),
            nullable=False,
        ),
        sa.Index("ix_trilhas_order", "order"),
        sa.Index("ix_trilhas_teacher_id", "teacher_id"),
    )


def downgrade() -> None:
    op.drop_table("trilhas")
