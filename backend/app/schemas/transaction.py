from app.extensions import ma
from marshmallow import fields, validate

class TransactionSchema(ma.Schema):
    # Read-only fields
    id = fields.Integer(dump_only=True)
    created_at = fields.DateTime(dump_only=True)
    
    type = fields.String(
        required=True, 
        validate=validate.OneOf(["income", "expense"], error="Must be 'income' or 'expense'.")
    )
    amount = fields.Float(
        required=True, 
        validate=validate.Range(min=0.01, error="Must be greater than 0.")
    )
    category = fields.String(
        required=True, 
        validate=validate.Length(min=1, max=80)
    )
    
    # Optional fields
    description = fields.String(allow_none=True, validate=validate.Length(max=255))
    date = fields.Date(allow_none=True) # The contract calls this 'date', but the DB column is 'trans_date'. We'll map it in the route.

transaction_schema = TransactionSchema()
transactions_schema = TransactionSchema(many=True)