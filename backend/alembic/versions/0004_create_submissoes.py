"""create submissoes table

Revision ID: 0004
Revises: 0003
Create Date: 2026-11-01
"""
from alembic import op
import sqlalchemy as sa

revision = "0004"
down_revision = "0003"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "submissoes",
        sa.Column("id", sa.BigInteger(), primary_key=True, autoincrement=True),
        sa.Column("exercise_id", sa.BigInteger(), nullable=False),
        sa.Column("user_id", sa.BigInteger(), nullable=False),
        sa.Column("classroom_id", sa.BigInteger(), nullable=False),
        sa.Column(
            "status",
            sa.Enum("CORRECT", "INCORRECT", "PARTIAL", name="submission_status"),
            nullable=False,
        ),
        sa.Column("answer", sa.JSON(), nullable=False),
        sa.Column("output", sa.Text(), nullable=True),
        sa.Column("xp_earned", sa.Integer(), server_default="0", nullable=False),
        sa.Column("created_at", sa.DateTime(), server_default=sa.func.now(), nullable=False),
        sa.ForeignKeyConstraint(["exercise_id"], ["exercicios.id"]),
        sa.ForeignKeyConstraint(["user_id"], ["usuarios.id"]),
        sa.ForeignKeyConstraint(["classroom_id"], ["salas.id"]),
    )
    op.create_index("ix_submissoes_exercise_id", "submissoes", ["exercise_id"])
    op.create_index("ix_submissoes_user_id", "submissoes", ["user_id"])
    op.create_index("ix_submissoes_classroom_id", "submissoes", ["classroom_id"])


def downgrade() -> None:
    op.drop_index("ix_submissoes_classroom_id", table_name="submissoes")
    op.drop_index("ix_submissoes_user_id", table_name="submissoes")
    op.drop_index("ix_submissoes_exercise_id", table_name="submissoes")
    op.drop_table("submissoes")
