"""create conquistas and usuario_conquistas tables

Revision ID: 0005
Revises: 0004
Create Date: 2026-11-01
"""
from alembic import op
import sqlalchemy as sa

revision = "0005"
down_revision = "0004"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "conquistas",
        sa.Column("id", sa.BigInteger(), primary_key=True, autoincrement=True),
        sa.Column("code", sa.String(length=50), nullable=False),
        sa.Column("title", sa.String(length=100), nullable=False),
        sa.Column("description", sa.Text(), nullable=False),
        sa.Column("icon", sa.String(length=50), nullable=False),
        sa.Column(
            "category",
            sa.Enum("exercises", "xp", "streak", "social", "special", name="achievement_category"),
            nullable=False,
        ),
        sa.Column("requirement_type", sa.String(length=50), nullable=False),
        sa.Column("requirement_value", sa.Integer(), nullable=False),
        sa.Column("title_name", sa.String(length=50), nullable=False),
    )
    op.create_index("ix_conquistas_code", "conquistas", ["code"], unique=True)

    op.create_table(
        "usuario_conquistas",
        sa.Column("id", sa.BigInteger(), primary_key=True, autoincrement=True),
        sa.Column("user_id", sa.BigInteger(), nullable=False),
        sa.Column("achievement_id", sa.BigInteger(), nullable=False),
        sa.Column("unlocked_at", sa.DateTime(), server_default=sa.func.now(), nullable=False),
        sa.Column("is_equipped", sa.Boolean(), server_default="0", nullable=False),
        sa.ForeignKeyConstraint(["user_id"], ["usuarios.id"]),
        sa.ForeignKeyConstraint(["achievement_id"], ["conquistas.id"]),
        sa.UniqueConstraint("user_id", "achievement_id", name="uq_usuario_conquistas_user_achievement"),
    )
    op.create_index("ix_usuario_conquistas_user_id", "usuario_conquistas", ["user_id"])
    op.create_index("ix_usuario_conquistas_achievement_id", "usuario_conquistas", ["achievement_id"])


def downgrade() -> None:
    op.drop_index("ix_usuario_conquistas_achievement_id", table_name="usuario_conquistas")
    op.drop_index("ix_usuario_conquistas_user_id", table_name="usuario_conquistas")
    op.drop_table("usuario_conquistas")
    op.drop_index("ix_conquistas_code", table_name="conquistas")
    op.drop_table("conquistas")
