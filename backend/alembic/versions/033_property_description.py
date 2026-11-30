"""Add public property descriptions.

Revision ID: 033_property_description
Revises: 032_property_image_library
"""

from alembic import op
import sqlalchemy as sa

revision = "033_property_description"
down_revision = "032_property_image_library"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column(
        "properties",
        sa.Column("description", sa.Text(), nullable=False, server_default=""),
    )
    op.alter_column("properties", "description", server_default=None)


def downgrade() -> None:
    op.drop_column("properties", "description")
