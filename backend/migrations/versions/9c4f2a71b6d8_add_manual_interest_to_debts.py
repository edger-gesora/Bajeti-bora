"""add manual interest fields to debts

Revision ID: 9c4f2a71b6d8
Revises: 6a5bae355982
Create Date: 2026-11-24
"""

from alembic import op
import sqlalchemy as sa


revision = "9c4f2a71b6d8"
down_revision = "6a5bae355982"
branch_labels = None
depends_on = None


def upgrade():
    # Nullable rate: existing debts have no known interest rate.
    op.add_column(
        "debts",
        sa.Column(
            "interest_rate",
            sa.Float(),
            nullable=True,
        ),
    )

    # Existing debts default to monthly interest period.
    op.add_column(
        "debts",
        sa.Column(
            "interest_period",
            sa.String(length=20),
            nullable=False,
            server_default="monthly",
        ),
    )

    # Existing debts receive zero manually entered interest.
    # This preserves their previous balances.
    op.add_column(
        "debts",
        sa.Column(
            "interest_amount",
            sa.Float(),
            nullable=False,
            server_default="0.0",
        ),
    )


def downgrade():
    with op.batch_alter_table("debts") as batch_op:
        batch_op.drop_column("interest_amount")
        batch_op.drop_column("interest_period")
        batch_op.drop_column("interest_rate")