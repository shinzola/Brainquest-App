"""add preferred_language to perfis

Revision ID: 0002
Revises: 0001
Create Date: 2026-10-31
"""
from alembic import op
import sqlalchemy as sa

revision = "0002"
down_revision = "0001"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("perfis", sa.Column("preferred_language", sa.String(30), nullable=True))


def downgrade() -> None:
    op.drop_column("perfis", "preferred_language")
