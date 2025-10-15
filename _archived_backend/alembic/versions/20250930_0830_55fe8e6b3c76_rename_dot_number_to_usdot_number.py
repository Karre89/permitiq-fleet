"""rename dot_number to usdot_number

Revision ID: 55fe8e6b3c76
Revises: f13343b9ca41
Create Date: 2025-09-30 08:30:28.406947

"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = '55fe8e6b3c76'
down_revision = 'f13343b9ca41'
branch_labels = None
depends_on = None


def upgrade() -> None:
    # SQLite doesn't support RENAME COLUMN directly, so we need to recreate the table
    op.alter_column('companies', 'dot_number', new_column_name='usdot_number')


def downgrade() -> None:
    op.alter_column('companies', 'usdot_number', new_column_name='dot_number')