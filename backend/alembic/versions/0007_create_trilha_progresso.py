"""create trilha_progresso

Revision ID: 0007
Revises: 0006
Create Date: 2026-11-02
"""
from alembic import op
import sqlalchemy as sa

revision = "0007"
down_revision = "0006"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "trilha_progresso",
        sa.Column("id", sa.BigInteger, primary_key=True, autoincrement=True),
        sa.Column("user_id", sa.BigInteger, sa.ForeignKey("usuarios.id"), nullable=False),
        sa.Column("track_slug", sa.String(50), nullable=False),
        sa.Column("lesson_id", sa.Integer, nullable=False),
        sa.Column(
            "completed_at",
            sa.DateTime,
            server_default=sa.func.now(),
            nullable=False,
        ),
        sa.UniqueConstraint(
            "user_id", "track_slug", "lesson_id", name="uq_trilha_user_track_lesson"
        ),
        sa.Index("ix_trilha_progresso_user_id", "user_id"),
        sa.Index("ix_trilha_progresso_track_slug", "track_slug"),
    )


def downgrade() -> None:
    op.drop_table("trilha_progresso")
