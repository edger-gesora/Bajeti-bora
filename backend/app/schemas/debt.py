from app.extensions import ma
from marshmallow import fields, validate


CREDITOR_TYPES = [
    "mobile_money",
    "bank",
    "sacco",
    "microfinance",
    "personal",
    "other",
]

INTEREST_PERIODS = [
    "daily",
    "monthly",
    "annually",
    "one_time",
]


class DebtSchema(ma.Schema):
    # Server-generated fields.
    id = fields.Integer(dump_only=True)
    user_id = fields.Integer(dump_only=True)
    created_at = fields.DateTime(dump_only=True)

    # Debt information.
    title = fields.String(
        required=True,
        validate=validate.Length(min=1, max=120),
    )

    creditor = fields.String(
        required=True,
        validate=validate.Length(min=1, max=100),
    )

    creditor_type = fields.String(
        load_default="other",
        validate=validate.OneOf(CREDITOR_TYPES),
    )

    # Principal.
    amount = fields.Float(
        required=True,
        validate=validate.Range(min=0.01),
    )

    # Interest information.
    interest_rate = fields.Float(
        allow_none=True,
        load_default=None,
        validate=validate.Range(min=0),
    )

    interest_period = fields.String(
        load_default="monthly",
        validate=validate.OneOf(INTEREST_PERIODS),
    )

    interest_amount = fields.Float(
        load_default=0.0,
        validate=validate.Range(min=0),
    )

    # Repayment information.
    amount_paid = fields.Float(
        load_default=0.0,
        validate=validate.Range(min=0),
    )

    # Calculated fields.
    total_payable = fields.Float(dump_only=True)
    remaining_amount = fields.Float(dump_only=True)

    # Dates and status.
    due_date = fields.String(
        allow_none=True,
        load_default=None,
        validate=validate.Regexp(
            r"^\d{4}-\d{2}-\d{2}$",
            error="Date must use YYYY-MM-DD format.",
        ),
    )

    status = fields.String(dump_only=True)


debt_schema = DebtSchema()
debts_schema = DebtSchema(many=True)