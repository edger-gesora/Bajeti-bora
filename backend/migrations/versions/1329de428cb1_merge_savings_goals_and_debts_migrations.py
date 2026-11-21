"""merge savings goals and debts migrations

Revision ID: 1329de428cb1
Revises: 4d23594465aa, 87c71fb1d941
Create Date: 2026-11-18 23:12:28.386514

"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = '1329de428cb1'
down_revision = ('4d23594465aa', '87c71fb1d941')
branch_labels = None
depends_on = None


def upgrade():
    pass


def downgrade():
    pass
