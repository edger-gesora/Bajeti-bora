
from marshmallow import Schema, fields, validate


class BudgetCategoryInputSchema(Schema):
    category = fields.String(
        required=True,
        validate=validate.Length(min=1, max=80),
    )

    user_amount = fields.Float(
        required=True,
        validate=validate.Range(min=0),
    )


class BudgetInputSchema(Schema):
    month = fields.String(
        required=False,
        validate=validate.Regexp(
            r"^\d{4}-(0[1-9]|1[0-2])$",
            error="Month must use YYYY-MM format.",
        ),
    )

    income = fields.Float(
        required=True,
        validate=validate.Range(min=0, min_inclusive=False),
    )

    categories = fields.List(
        fields.Nested(BudgetCategoryInputSchema),
        required=True,
        validate=validate.Length(min=1),
    )


class BudgetOutputSchema(Schema):
    id = fields.Integer(dump_only=True)
    month = fields.String(dump_only=True)
    income = fields.Decimal(as_string=False, dump_only=True)
    categories = fields.List(fields.Dict(), dump_only=True)
    total_allocated = fields.Decimal(as_string=False, dump_only=True)
    estimated_savings = fields.Decimal(as_string=False, dump_only=True)
    surplus_recommendation = fields.Dict(dump_only=True)
    created_at = fields.DateTime(dump_only=True)
    updated_at = fields.DateTime(dump_only=True)


budget_input_schema = BudgetInputSchema()
budget_output_schema = BudgetOutputSchema()
