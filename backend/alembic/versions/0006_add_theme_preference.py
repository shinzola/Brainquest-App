"""add theme_preference to perfis

Revision ID: 0006
Revises: 0005
Create Date: 2026-11-02
"""
from alembic import op
import sqlalchemy as sa

revision = "0006"
down_revision = "0005"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column(
        "perfis",
        sa.Column(
            "theme_preference",
            sa.String(length=10),
            server_default="dark",
            nullable=False,
        ),
    )


def downgrade() -> None:
    op.drop_column("perfis", "theme_preference")
