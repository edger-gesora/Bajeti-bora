from datetime import datetime
from decimal import Decimal, InvalidOperation
from flask import Blueprint, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.extensions import db
from app.models.debt import Debt
from app.schemas.debt import debt_schema
from app.utils.responses import (
    success_response,
    paginated_response,
    error_response,
)


debts_bp = Blueprint("debts", __name__)


CREDITOR_TYPES = {
    "mobile_money",
    "bank",
    "sacco",
    "microfinance",
    "personal",
    "other",
}

INTEREST_PERIODS = {
    "daily",
    "monthly",
    "annually",
    "one_time",
}


CREDITORS = [
    {"name": "M-Pesa / Fuliza", "type": "mobile_money"},
    {"name": "M-Shwari", "type": "mobile_money"},
    {"name": "KCB M-Pesa", "type": "mobile_money"},
    {"name": "KCB Bank", "type": "bank"},
    {"name": "Equity Bank", "type": "bank"},
    {"name": "Co-operative Bank", "type": "bank"},
    {"name": "NCBA Bank", "type": "bank"},
    {"name": "HELB", "type": "other"},
    {"name": "Local SACCO / Chama", "type": "sacco"},
]


def current_user_id():
    return int(get_jwt_identity())


def get_owned_debt(debt_id):
    return Debt.query.filter_by(
        id=debt_id,
        user_id=current_user_id(),
    ).first()


def parse_money(value, field_name):
    try:
        amount = Decimal(str(value))

        if not amount.is_finite():
            raise InvalidOperation

        return amount.quantize(Decimal("0.01"))

    except (InvalidOperation, TypeError, ValueError):
        raise ValueError(
            f"{field_name} must be a valid number."
        )


def parse_interest_rate(value):
    if value in (None, ""):
        return None

    try:
        rate = Decimal(str(value))

        if not rate.is_finite():
            raise InvalidOperation

        rate = rate.quantize(Decimal("0.01"))

        if rate < 0:
            raise ValueError(
                "interest_rate cannot be negative."
            )

        return rate

    except (InvalidOperation, TypeError, ValueError):
        raise ValueError(
            "interest_rate must be a valid non-negative number."
        )


def parse_due_date(value):
    if value in (None, ""):
        return None

    try:
        return datetime.strptime(
            value,
            "%Y-%m-%d",
        ).date()

    except (TypeError, ValueError):
        raise ValueError(
            "due_date must use YYYY-MM-DD format."
        )


def validate_creditor_type(value):
    if value not in CREDITOR_TYPES:
        raise ValueError(
            "creditor_type must be one of: "
            + ", ".join(sorted(CREDITOR_TYPES))
        )


def validate_interest_period(value):
    if value not in INTEREST_PERIODS:
        raise ValueError(
            "interest_period must be one of: "
            + ", ".join(sorted(INTEREST_PERIODS))
        )


def serialize_debt(debt):
    return debt_schema.dump(debt)


def create_or_update_values(data, existing_debt=None):
    title = data.get(
        "title",
        existing_debt.title if existing_debt else None,
    )

    creditor = data.get(
        "creditor",
        existing_debt.creditor if existing_debt else None,
    )

    creditor_type = data.get(
        "creditor_type",
        existing_debt.creditor_type if existing_debt else "other",
    )

    amount_value = data.get(
        "amount",
        existing_debt.amount if existing_debt else None,
    )

    interest_rate_value = data.get(
        "interest_rate",
        existing_debt.interest_rate if existing_debt else None,
    )

    interest_period = data.get(
        "interest_period",
        existing_debt.interest_period if existing_debt else "monthly",
    )

    interest_amount_value = data.get(
        "interest_amount",
        existing_debt.interest_amount if existing_debt else 0,
    )

    amount_paid_value = data.get(
        "amount_paid",
        existing_debt.amount_paid if existing_debt else 0,
    )

    due_date_value = data.get(
        "due_date",
        existing_debt.due_date.isoformat()
        if existing_debt and existing_debt.due_date
        else None,
    )

    if not isinstance(title, str) or not title.strip():
        raise ValueError("title is required.")

    if len(title.strip()) > 120:
        raise ValueError("title cannot exceed 120 characters.")

    if not isinstance(creditor, str) or not creditor.strip():
        raise ValueError("creditor is required.")

    if len(creditor.strip()) > 100:
        raise ValueError("creditor cannot exceed 100 characters.")

    validate_creditor_type(creditor_type)
    validate_interest_period(interest_period)

    amount = parse_money(amount_value, "amount")
    interest_amount = parse_money(
        interest_amount_value,
        "interest_amount",
    )
    amount_paid = parse_money(
        amount_paid_value,
        "amount_paid",
    )

    interest_rate = parse_interest_rate(
        interest_rate_value
    )

    if amount <= 0:
        raise ValueError("amount must be greater than zero.")

    if interest_amount < 0:
        raise ValueError(
            "interest_amount cannot be negative."
        )

    if amount_paid < 0:
        raise ValueError(
            "amount_paid cannot be negative."
        )

    total_payable = amount + interest_amount

    if amount_paid > total_payable:
        raise ValueError(
            "amount_paid cannot exceed total_payable."
        )

    due_date = parse_due_date(due_date_value)

    return {
        "title": title.strip(),
        "creditor": creditor.strip(),
        "creditor_type": creditor_type,
        "amount": float(amount),
        "interest_rate": (
            float(interest_rate)
            if interest_rate is not None
            else None
        ),
        "interest_period": interest_period,
        "interest_amount": float(interest_amount),
        "amount_paid": float(amount_paid),
        "due_date": due_date,
        "status": (
            "paid"
            if amount_paid >= total_payable
            else "active"
        ),
    }


@debts_bp.route("/debts/creditors", methods=["GET"])
@jwt_required()
def get_creditors():
    return success_response({
        "creditors": CREDITORS,
    })


@debts_bp.route("/debts", methods=["POST"])
@jwt_required()
def create_debt():
    json_data = request.get_json(silent=True)

    if not isinstance(json_data, dict) or not json_data:
        return error_response(
            "No input data provided.",
            400,
        )

    errors = debt_schema.validate(json_data)

    if errors:
        return error_response(
            "Validation failed.",
            400,
            details=errors,
        )

    try:
        values = create_or_update_values(json_data)

    except ValueError as error:
        return error_response(str(error), 400)

    debt = Debt(
        user_id=current_user_id(),
        **values,
    )

    try:
        db.session.add(debt)
        db.session.commit()

    except Exception:
        db.session.rollback()
        return error_response(
            "Unable to create debt.",
            500,
        )

    return success_response(
        serialize_debt(debt),
        201,
    )


@debts_bp.route("/debts", methods=["GET"])
@jwt_required()
def get_debts():
    page = max(
        request.args.get("page", 1, type=int),
        1,
    )

    per_page = min(
        max(request.args.get("per_page", 20, type=int), 1),
        100,
    )

    status = request.args.get("status")

    query = Debt.query.filter_by(
        user_id=current_user_id()
    )

    if status:
        if status not in {"active", "paid"}:
            return error_response(
                "status must be active or paid.",
                400,
            )

        query = query.filter_by(status=status)

    pagination = query.order_by(
        Debt.created_at.desc(),
        Debt.id.desc(),
    ).paginate(
        page=page,
        per_page=per_page,
        error_out=False,
    )

    items = [
        serialize_debt(debt)
        for debt in pagination.items
    ]

    return paginated_response(
        items=items,
        page=pagination.page,
        per_page=pagination.per_page,
        total=pagination.total,
    )


@debts_bp.route("/debts/<int:debt_id>", methods=["GET"])
@jwt_required()
def get_debt(debt_id):
    debt = get_owned_debt(debt_id)

    if not debt:
        return error_response(
            "Debt not found.",
            404,
        )

    return success_response(
        serialize_debt(debt)
    )


@debts_bp.route("/debts/<int:debt_id>", methods=["PUT"])
@jwt_required()
def update_debt(debt_id):
    debt = get_owned_debt(debt_id)

    if not debt:
        return error_response(
            "Debt not found.",
            404,
        )

    json_data = request.get_json(silent=True)

    if not isinstance(json_data, dict) or not json_data:
        return error_response(
            "No input data provided.",
            400,
        )

    allowed_fields = {
        "title",
        "creditor",
        "creditor_type",
        "amount",
        "interest_rate",
        "interest_period",
        "interest_amount",
        "amount_paid",
        "due_date",
    }

    if not set(json_data).issubset(allowed_fields):
        return error_response(
            "Request contains unsupported fields.",
            400,
        )

    try:
        values = create_or_update_values(
            json_data,
            existing_debt=debt,
        )

    except ValueError as error:
        return error_response(str(error), 400)

    for field, value in values.items():
        setattr(debt, field, value)

    try:
        db.session.commit()

    except Exception:
        db.session.rollback()
        return error_response(
            "Unable to update debt.",
            500,
        )

    return success_response(
        serialize_debt(debt)
    )


@debts_bp.route("/debts/<int:debt_id>", methods=["DELETE"])
@jwt_required()
def delete_debt(debt_id):
    debt = get_owned_debt(debt_id)

    if not debt:
        return error_response(
            "Debt not found.",
            404,
        )

    try:
        db.session.delete(debt)
        db.session.commit()

    except Exception:
        db.session.rollback()
        return error_response(
            "Unable to delete debt.",
            500,
        )

    return "", 204


@debts_bp.route("/debts/strategy", methods=["POST"])
@jwt_required()
def debt_strategy():
    json_data = request.get_json(silent=True)

    if not isinstance(json_data, dict) or not json_data:
        return error_response(
            "No input data provided.",
            400,
        )

    if "available_amount" not in json_data:
        return error_response(
            "available_amount is required.",
            400,
        )

    try:
        available_amount = parse_money(
            json_data["available_amount"],
            "available_amount",
        )

    except ValueError as error:
        return error_response(str(error), 400)

    if available_amount <= 0:
        return error_response(
            "available_amount must be greater than zero.",
            400,
        )

    query = Debt.query.filter_by(
        user_id=current_user_id(),
        status="active",
    )

    debt_ids = json_data.get("debt_ids")

    if debt_ids is not None:
        if not isinstance(debt_ids, list):
            return error_response(
                "debt_ids must be a list.",
                400,
            )

        if not all(
            isinstance(debt_id, int)
            and not isinstance(debt_id, bool)
            for debt_id in debt_ids
        ):
            return error_response(
                "Every debt_id must be an integer.",
                400,
            )

        query = query.filter(
            Debt.id.in_(debt_ids)
        )

    debts = query.order_by(
        Debt.due_date.asc(),
        Debt.created_at.asc(),
        Debt.id.asc(),
    ).all()

    total_remaining = sum(
        (
            Decimal(str(debt.remaining_amount))
            for debt in debts
        ),
        Decimal("0.00"),
    )

    remaining_budget = available_amount
    allocations = []

    for debt in debts:
        balance = Decimal(
            str(debt.remaining_amount)
        )

        suggested_payment = min(
            balance,
            max(remaining_budget, Decimal("0.00")),
        )

        remaining_budget -= suggested_payment

        if debt.due_date:
            priority_reason = (
                f"Due date: {debt.due_date.isoformat()}. "
                "Earlier due dates are prioritised."
            )
        else:
            priority_reason = (
                "No due date provided; prioritised by "
                "creation date after debts with due dates."
            )

        allocations.append({
            "debt_id": debt.id,
            "creditor": debt.creditor,
            "interest_rate": debt.interest_rate,
            "interest_period": debt.interest_period,
            "interest_amount": debt.interest_amount,
            "total_payable": debt.total_payable,
            "remaining_amount": float(balance),
            "suggested_payment": float(suggested_payment),
            "priority_reason": priority_reason,
        })

    allocated_amount = (
        available_amount - remaining_budget
    )

    recommended_plan = [
        {
            "debt_id": allocation["debt_id"],
            "creditor": allocation["creditor"],
            "suggested_payment": allocation["suggested_payment"],
        }
        for allocation in allocations
        if allocation["suggested_payment"] > 0
    ]

    if not debts:
        summary = (
            "You have no active debts in the selected records."
        )

    elif allocated_amount == 0:
        summary = (
            "No payment was allocated. Check the available "
            "amount and selected debts."
        )

    elif remaining_budget > 0:
        summary = (
            "Your available amount can clear all selected "
            "active debt balances."
        )

    else:
        summary = (
            "The available amount has been allocated in due-date "
            "priority order. Some debt balances may remain."
        )

    return success_response({
        "total_remaining_debt": float(total_remaining),
        "available_amount": float(available_amount),
        "allocated_amount": float(allocated_amount),
        "unallocated_amount": float(remaining_budget),
        "recommended_plan": recommended_plan,
        "summary": summary,
        "allocations": allocations,
        "strategy_note": (
            "Interest rates are shown for reference only. "
            "Interest is entered manually and is not automatically "
            "accrued. This plan prioritises due dates, not the "
            "mathematically lowest-interest repayment method."
        ),
    })