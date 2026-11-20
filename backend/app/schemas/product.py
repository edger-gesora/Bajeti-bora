from marshmallow import Schema, fields, validate, validates_schema, ValidationError

ALLOWED_CATEGORIES = [
    "Food",
    "Drinks",
    "Household",
    "Personal Care",
    "Energy & Utilities",
]


class ProductSchema(Schema):
    id = fields.Int(dump_only=True)
    name = fields.Str(
        required=True,
        validate=validate.Length(min=1, max=120, error="Name must be 1 to 120 characters."),
    )
    unit = fields.Str(
        allow_none=True,
        load_default=None,
        validate=validate.Length(max=40, error="Unit must be at most 40 characters."),
    )
    category = fields.Str(
        required=True,
        validate=validate.OneOf(
            ALLOWED_CATEGORIES,
            error=f"Category must be one of: {', '.join(ALLOWED_CATEGORIES)}.",
        ),
    )
    price = fields.Float(
        required=True,
        validate=validate.Range(min=0, min_inclusive=False, error="Must be greater than 0."),
    )
    previous_price = fields.Float(
        allow_none=True,
        load_default=None,
        validate=validate.Range(min=0, min_inclusive=False, error="Must be greater than 0."),
    )
    store = fields.Str(
        required=True,
        validate=validate.Length(min=1, max=80, error="Store must be 1 to 80 characters."),
    )
    town = fields.Str(
        load_default="Nairobi",
        validate=validate.Length(min=1, max=80, error="Town must be 1 to 80 characters."),
    )
    is_essential = fields.Bool(load_default=False)
    reported_by = fields.Str(dump_only=True)
    created_at = fields.DateTime(format="iso", dump_only=True)

    @validates_schema
    def reject_client_user_id(self, data, **kwargs):
        if "user_id" in self.context.get("raw_input", {}):
            raise ValidationError({"user_id": ["Setting user_id in request body is not allowed."]})


product_schema = ProductSchema()
products_schema = ProductSchema(many=True)