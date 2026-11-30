"""Enforce one mess per property and add the mess expense ledger.

Revision ID: 031_single_mess_monthly_expenses
Revises: 030_website_monitoring
"""

from alembic import op
import sqlalchemy as sa

revision = "031_single_mess_monthly_expenses"
down_revision = "030_website_monitoring"
branch_labels = None
depends_on = None


def upgrade() -> None:
    bind = op.get_bind()
    op.add_column(
        "mess_menu_schedules",
        sa.Column("meal_name_snapshot", sa.String(length=100), nullable=True),
    )
    op.add_column(
        "mess_menu_schedules",
        sa.Column("dietary_type_snapshot", sa.String(length=16), nullable=True),
    )
    op.add_column(
        "mess_menu_schedules",
        sa.Column("ingredients_snapshot", sa.Text(), nullable=True),
    )
    schedules = bind.execute(
        sa.text(
            "SELECT schedule.id, meal.name, meal.dietary_type, meal.ingredients "
            "FROM mess_menu_schedules AS schedule "
            "JOIN meal_items AS meal ON meal.id = schedule.meal_item_id"
        )
    ).all()
    for schedule_id, name, dietary_type, ingredients in schedules:
        bind.execute(
            sa.text(
                "UPDATE mess_menu_schedules SET meal_name_snapshot = :name, "
                "dietary_type_snapshot = :dietary_type, ingredients_snapshot = :ingredients "
                "WHERE id = :id"
            ),
            {
                "id": schedule_id,
                "name": name,
                "dietary_type": dietary_type,
                "ingredients": ingredients,
            },
        )
    facility_rows = bind.execute(
        sa.text(
            "SELECT id, property_id, is_default FROM mess_facilities "
            "ORDER BY property_id, is_default DESC, id"
        )
    ).mappings().all()
    canonical_by_property: dict[str, int] = {}
    for row in facility_rows:
        canonical_id = canonical_by_property.setdefault(row["property_id"], row["id"])
        if row["id"] == canonical_id:
            continue
        schedules = bind.execute(
            sa.text(
                "SELECT id, meal_item_id, scheduled_date, meal_category "
                "FROM mess_menu_schedules WHERE mess_id = :mess_id ORDER BY id"
            ),
            {"mess_id": row["id"]},
        ).mappings().all()
        for schedule in schedules:
            duplicate_id = bind.execute(
                sa.text(
                    "SELECT id FROM mess_menu_schedules WHERE mess_id = :mess_id "
                    "AND meal_item_id = :meal_item_id AND scheduled_date = :scheduled_date "
                    "AND meal_category = :meal_category LIMIT 1"
                ),
                {
                    "mess_id": canonical_id,
                    "meal_item_id": schedule["meal_item_id"],
                    "scheduled_date": schedule["scheduled_date"],
                    "meal_category": schedule["meal_category"],
                },
            ).scalar()
            if duplicate_id is None:
                bind.execute(
                    sa.text(
                        "UPDATE mess_menu_schedules SET mess_id = :mess_id WHERE id = :id"
                    ),
                    {"mess_id": canonical_id, "id": schedule["id"]},
                )
            else:
                bind.execute(
                    sa.text("DELETE FROM mess_menu_schedules WHERE id = :id"),
                    {"id": schedule["id"]},
                )
        bind.execute(
            sa.text("DELETE FROM mess_facilities WHERE id = :id"),
            {"id": row["id"]},
        )

    op.create_index(
        "uq_mess_facilities_one_per_property",
        "mess_facilities",
        ["property_id"],
        unique=True,
    )
    op.create_table(
        "mess_expenses",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("mess_id", sa.Integer(), nullable=False),
        sa.Column("expense_date", sa.Date(), nullable=False),
        sa.Column("description", sa.String(length=255), nullable=False),
        sa.Column("amount", sa.Numeric(12, 2), nullable=False),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            nullable=False,
            server_default=sa.func.now(),
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            nullable=False,
            server_default=sa.func.now(),
        ),
        sa.ForeignKeyConstraint(["mess_id"], ["mess_facilities.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
        sa.CheckConstraint("amount > 0", name="mess_expense_positive_amount"),
    )
    op.create_index("ix_mess_expenses_mess_id", "mess_expenses", ["mess_id"])
    op.create_index("ix_mess_expenses_expense_date", "mess_expenses", ["expense_date"])


def downgrade() -> None:
    op.drop_index("ix_mess_expenses_expense_date", table_name="mess_expenses")
    op.drop_index("ix_mess_expenses_mess_id", table_name="mess_expenses")
    op.drop_table("mess_expenses")
    op.drop_index("uq_mess_facilities_one_per_property", table_name="mess_facilities")
    op.drop_column("mess_menu_schedules", "ingredients_snapshot")
    op.drop_column("mess_menu_schedules", "dietary_type_snapshot")
    op.drop_column("mess_menu_schedules", "meal_name_snapshot")
