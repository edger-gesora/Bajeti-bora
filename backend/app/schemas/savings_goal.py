from app.extensions import ma
from marshmallow import fields, validate, ValidationError


def not_blank(value):
    if not value.strip():
        raise ValidationError("Must not be blank.")


POSITIVE = validate.Range(min=0, min_inclusive=False, error="Must be greater than 0.")


class SavingsGoalSchema(ma.Schema):
    # Read only: the server sets these, the client can never send them
    id = fields.Integer(dump_only=True)
    saved_amount = fields.Float(dump_only=True)
    progress_percent = fields.Float(dump_only=True)
    last_withdrawal_at = fields.DateTime(dump_only=True)
    created_at = fields.DateTime(dump_only=True)

    title = fields.String(
        required=True, validate=[validate.Length(min=1, max=120), not_blank]
    )
    target_amount = fields.Float(required=True, validate=POSITIVE)
    goal_type = fields.String(
        load_default="general", validate=validate.OneOf(["emergency", "general"])
    )
    frequency = fields.String(
        load_default="monthly", validate=validate.OneOf(["weekly", "monthly"])
    )
    withdrawal_window_days = fields.Integer(
        allow_none=True, validate=validate.OneOf([3, 4, 7, 30])
    )
    deadline = fields.Date(allow_none=True)


class ContributeSchema(ma.Schema):
    amount = fields.Float(required=True, validate=POSITIVE)


class WithdrawSchema(ma.Schema):
    amount = fields.Float(required=True, validate=POSITIVE)
    reason = fields.String(allow_none=True, validate=validate.Length(max=255))


savings_goal_schema = SavingsGoalSchema()
savings_goals_schema = SavingsGoalSchema(many=True)
contribute_schema = ContributeSchema()
withdraw_schema = WithdrawSchema()