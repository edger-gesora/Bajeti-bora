from app.extensions import ma
from marshmallow import fields, validate, ValidationError


def not_blank(value):
    if not value.strip():
        raise ValidationError("Must not be blank.")


class SavingsGoalSchema(ma.Schema):
    # Read-only fields: the API sends these back but never accepts them
    id = fields.Integer(dump_only=True)
    current_amount = fields.Integer(dump_only=True)
    progress_percent = fields.Integer(dump_only=True)
    is_complete = fields.Boolean(dump_only=True)
    created_at = fields.DateTime(dump_only=True)
    updated_at = fields.DateTime(dump_only=True)

    name = fields.String(
        required=True,
        validate=[validate.Length(min=1, max=100), not_blank],
    )
    target_amount = fields.Integer(
        required=True,
        strict=True,
        validate=validate.Range(min=1, error="Must be greater than 0."),
    )

    # Optional: the small amount the user plans to save each day
    daily_amount = fields.Integer(
        allow_none=True,
        strict=True,
        validate=validate.Range(min=1, error="Must be greater than 0."),
    )


class ContributeSchema(ma.Schema):
    amount = fields.Integer(
        required=True,
        strict=True,
        validate=validate.Range(min=1, error="Must be greater than 0."),
    )


savings_goal_schema = SavingsGoalSchema()
savings_goals_schema = SavingsGoalSchema(many=True)
contribute_schema = ContributeSchema()
