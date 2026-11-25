"""add monthly budgets table

Revision ID: 6a5bae355982
Revises: 278cc825e9af
Create Date: 2026-11-24 10:57:16.502579
"""

from alembic import op
import sqlalchemy as sa


revision = '6a5bae355982'
down_revision = '278cc825e9af'
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        'budgets',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('user_id', sa.Integer(), nullable=False),
        sa.Column('month', sa.String(length=7), nullable=False),
        sa.Column('income', sa.Numeric(precision=12, scale=2), nullable=False),
        sa.Column('categories', sa.JSON(), nullable=False),
        sa.Column('total_allocated', sa.Numeric(precision=12, scale=2), nullable=False),
        sa.Column('estimated_savings', sa.Numeric(precision=12, scale=2), nullable=False),
        sa.Column('surplus_recommendation', sa.JSON(), nullable=False),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.Column('updated_at', sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(['user_id'], ['users.id']),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('user_id', 'month', name='uq_budget_user_month'),
    )

    op.create_index(
        'ix_budgets_user_id',
        'budgets',
        ['user_id'],
        unique=False,
    )


def downgrade():
    op.drop_index('ix_budgets_user_id', table_name='budgets')
    op.drop_table('budgets')
