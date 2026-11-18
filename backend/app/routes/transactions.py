import datetime as dt
from flask import Blueprint, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.extensions import db
from app.models.transaction import Transaction
from app.schemas.transaction import transaction_schema, transactions_schema
from app.utils.responses import success_response, paginated_response, error_response

transactions_bp = Blueprint("transactions", __name__)


def get_owned_transaction(tx_id):
    """Find a transaction by id, but only if it belongs to the logged-in user."""
    current_user_id = int(get_jwt_identity())
    return Transaction.query.filter_by(id=tx_id, user_id=current_user_id).first()


def _parse_date(name):
    """Read a YYYY-MM-DD query parameter. Returns (date, error_response)."""
    raw = request.args.get(name)
    if not raw:
        return None, None
    try:
        return dt.date.fromisoformat(raw), None
    except ValueError:
        return None, error_response(
            "Validation failed.",
            400,
            details={name: ["Use the format YYYY-MM-DD."]},
        )


@transactions_bp.route("/transactions", methods=["POST"])
@jwt_required()
def create_transaction():
    json_data = request.get_json()
    if not json_data:
        return error_response("No input data provided", 400)

    errors = transaction_schema.validate(json_data)
    if errors:
        return error_response("Validation failed.", 400, details=errors)

    data = transaction_schema.load(json_data)
    current_user_id = int(get_jwt_identity())

    new_transaction = Transaction(
        user_id=current_user_id,
        type=data["type"],
        amount=data["amount"],
        category=data["category"],
        description=data.get("description"),
        trans_date=data.get("date"),
    )

    db.session.add(new_transaction)
    db.session.commit()

    return success_response(transaction_schema.dump(new_transaction), 201)


@transactions_bp.route("/transactions", methods=["GET"])
@jwt_required()
def get_transactions():
    current_user_id = int(get_jwt_identity())

    page = request.args.get("page", 1, type=int)
    per_page = min(request.args.get("per_page", 20, type=int), 100)

    # IDOR rule: always filter by the logged-in user's id
    query = Transaction.query.filter_by(user_id=current_user_id)

    if request.args.get("type"):
        query = query.filter_by(type=request.args.get("type"))
    if request.args.get("category"):
        query = query.filter(
            Transaction.category.ilike(request.args.get("category"))
        )

    start, err = _parse_date("from")
    if err:
        return err
    end, err = _parse_date("to")
    if err:
        return err
    if start:
        query = query.filter(Transaction.trans_date >= start)
    if end:
        query = query.filter(Transaction.trans_date <= end)

    pagination = query.order_by(Transaction.created_at.desc()).paginate(
        page=page, per_page=per_page, error_out=False
    )

    return paginated_response(
        items=transactions_schema.dump(pagination.items),
        page=pagination.page,
        per_page=pagination.per_page,
        total=pagination.total,
    )


@transactions_bp.route("/transactions/<int:tx_id>", methods=["GET"])
@jwt_required()
def get_transaction(tx_id):
    transaction = get_owned_transaction(tx_id)
    if not transaction:
        return error_response("Transaction not found", 404)
    return success_response(transaction_schema.dump(transaction), 200)


@transactions_bp.route("/transactions/<int:tx_id>", methods=["PUT"])
@jwt_required()
def update_transaction(tx_id):
    transaction = get_owned_transaction(tx_id)
    if not transaction:
        return error_response("Transaction not found", 404)

    json_data = request.get_json()
    if not json_data:
        return error_response("No input data provided", 400)

    errors = transaction_schema.validate(json_data, partial=True)
    if errors:
        return error_response("Validation failed.", 400, details=errors)

    data = transaction_schema.load(json_data, partial=True)
    if "type" in data:
        transaction.type = data["type"]
    if "amount" in data:
        transaction.amount = data["amount"]
    if "category" in data:
        transaction.category = data["category"]
    if "description" in data:
        transaction.description = data["description"]
    if "date" in data:
        transaction.trans_date = data["date"]

    db.session.commit()
    return success_response(transaction_schema.dump(transaction), 200)


@transactions_bp.route("/transactions/<int:tx_id>", methods=["DELETE"])
@jwt_required()
def delete_transaction(tx_id):
    transaction = get_owned_transaction(tx_id)
    if not transaction:
        return error_response("Transaction not found", 404)

    db.session.delete(transaction)
    db.session.commit()
    return "", 204

