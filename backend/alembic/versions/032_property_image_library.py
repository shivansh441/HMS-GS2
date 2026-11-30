"""Add property and room image library.

Revision ID: 032_property_image_library
Revises: 031_single_mess_monthly_expenses
"""

from alembic import op
import sqlalchemy as sa

revision = "032_property_image_library"
down_revision = "031_single_mess_monthly_expenses"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "property_images",
        sa.Column("id", sa.String(length=36), nullable=False),
        sa.Column("property_id", sa.String(length=36), nullable=False),
        sa.Column("image_scope", sa.String(length=16), nullable=False),
        sa.Column("scope_value", sa.String(length=32), nullable=True),
        sa.Column("storage_key", sa.String(length=64), nullable=False),
        sa.Column("content_type", sa.String(length=32), nullable=False),
        sa.Column("file_name", sa.String(length=255), nullable=False),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            nullable=False,
            server_default=sa.func.now(),
        ),
        sa.CheckConstraint(
            "image_scope IN ('PROPERTY', 'ROOM_TYPE', 'ROOM_CATEGORY')",
            name="property_image_scope",
        ),
        sa.CheckConstraint(
            "(image_scope = 'PROPERTY' AND scope_value IS NULL) OR "
            "(image_scope IN ('ROOM_TYPE', 'ROOM_CATEGORY') AND scope_value IS NOT NULL)",
            name="property_image_scope_value",
        ),
        sa.ForeignKeyConstraint(["property_id"], ["properties.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("storage_key"),
    )
    op.create_index("ix_property_images_property_id", "property_images", ["property_id"])
    op.create_index(
        "ix_property_images_scope",
        "property_images",
        ["property_id", "image_scope", "scope_value"],
    )


def downgrade() -> None:
    op.drop_index("ix_property_images_scope", table_name="property_images")
    op.drop_index("ix_property_images_property_id", table_name="property_images")
    op.drop_table("property_images")
