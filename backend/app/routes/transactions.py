from flask import Blueprint, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.extensions import db
from app.models.transaction import Transaction
from app.schemas.transaction import transaction_schema, transactions_schema
from app.utils.responses import success_response, paginated_response, error_response

transactions_bp = Blueprint("transactions", __name__)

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
    current_user_id = get_jwt_identity()


    new_transaction = Transaction(
        user_id=current_user_id,
        type=data["type"],
        amount=data["amount"],
        category=data["category"],
        description=data.get("description"),
        trans_date=data.get("date") 
    )

    # Save to DB
    db.session.add(new_transaction)
    db.session.commit()

    # Return success
    return success_response(transaction_schema.dump(new_transaction), 201)

@transactions_bp.route("/transactions", methods=["GET"])
@jwt_required()
def get_transactions():
    current_user_id = get_jwt_identity()
    
    # Pagination params
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 20, type=int)

    # CRITICAL: IDOR Rule - always filter by user_id
    query = Transaction.query.filter_by(user_id=current_user_id)

    # Optional filters
    if request.args.get('type'):
        query = query.filter_by(type=request.args.get('type'))
    if request.args.get('category'):
        query = query.filter(Transaction.category.ilike(request.args.get('category')))

    # Paginate
    pagination = query.order_by(Transaction.created_at.desc()).paginate(page=page, per_page=per_page, error_out=False)
    
    return paginated_response(
        items=transactions_schema.dump(pagination.items),
        page=pagination.page,
        per_page=pagination.per_page,
        total=pagination.total
    )
