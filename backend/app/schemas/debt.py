from app.extensions import ma
from marshmallow import fields, validate

class DebtSchema(ma.Schema):
    id = fields.Integer(dump_only=True)
    user_id = fields.Integer(dump_only=True)
    created_at = fields.DateTime(dump_only=True)

    title = fields.String(required=True, validate=validate.Length(min=1, max=120))
    creditor = fields.String(required=True, validate=validate.Length(min=1, max=100))
    amount = fields.Float(required=True, validate=validate.Range(min=0.01))
    amount_paid = fields.Float(load_default=0.0)
    due_date = fields.String(allow_none=True)
    status = fields.String(load_default="active")

debt_schema = DebtSchema()
debts_schema = DebtSchema(many=True)