from marshmallow import Schema, ValidationError, fields, validate

FREQUENCIES = ["daily", "weekly", "monthly"]


def _not_blank(value):
    if not value.strip():
        raise ValidationError("Must not be blank.")


class RegisterSchema(Schema):
    """POST /api/auth/register (API_CONTRACT.md, section 1)."""

    name = fields.Str(required=True, validate=[validate.Length(min=1, max=100), _not_blank])
    email = fields.Email(required=True)
    # Contract minimum is 6. bcrypt only reads 72 bytes, so longer is refused.
    password = fields.Str(
        required=True, load_only=True, validate=validate.Length(min=6, max=72)
    )
    occupation = fields.Str(
        load_default=None, allow_none=True, validate=validate.Length(max=100)
    )
    income_frequency = fields.Str(
        load_default="monthly", validate=validate.OneOf(FREQUENCIES)
    )
    income_amount = fields.Float(
        load_default=None,
        allow_none=True,
        validate=validate.Range(min=0, min_inclusive=False),
    )


class LoginSchema(Schema):
    email = fields.Email(required=True)
    password = fields.Str(required=True, load_only=True)


class UpdateProfileSchema(Schema):
    """PUT /api/auth/me: partial update. Fields that are not sent stay unchanged.

    Any other field (email, password, user_id...) is rejected as unknown.
    """

    name = fields.Str(validate=[validate.Length(min=1, max=100), _not_blank])
    occupation = fields.Str(allow_none=True, validate=validate.Length(max=100))
    income_frequency = fields.Str(validate=validate.OneOf(FREQUENCIES))
    income_amount = fields.Float(
        allow_none=True, validate=validate.Range(min=0, min_inclusive=False)
    )


class UserSchema(Schema):
    """The User object from the contract. It never includes the password or hash."""

    id = fields.Int(dump_only=True)
    name = fields.Str()
    email = fields.Email()
    occupation = fields.Str(allow_none=True)
    income_frequency = fields.Str()
    income_amount = fields.Method("get_income_amount")
    created_at = fields.DateTime(format="%Y-%m-%dT%H:%M:%S")

    def get_income_amount(self, user):
        amount = user.income_amount
        if amount is None:
            return None
        amount = float(amount)
        return int(amount) if amount.is_integer() else amount