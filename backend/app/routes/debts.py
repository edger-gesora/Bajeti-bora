from flask import Blueprint, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.extensions import db
from app.models.debt import Debt
from app.schemas.debt import debt_schema, debts_schema
from app.utils.responses import success_response, paginated_response, error_response

debts_bp = Blueprint("debts", __name__)

@debts_bp.route("/debts", methods=["POST"])
@jwt_required()
def create_debt():
    json_data = request.get_json()
    if not json_data: return error_response("No data", 400)
    errors = debt_schema.validate(json_data)
    if errors: return error_response("Validation failed.", 400, details=errors)
    
    data = debt_schema.load(json_data)
    new_debt = Debt(user_id=int(get_jwt_identity()), **data)
    db.session.add(new_debt)
    db.session.commit()
    return success_response(debt_schema.dump(new_debt), 201)

@debts_bp.route("/debts", methods=["GET"])
@jwt_required()
def get_debts():
    query = Debt.query.filter_by(user_id=int(get_jwt_identity()))
    pagination = query.paginate(page=request.args.get('page', 1, type=int), per_page=20, error_out=False)
    return paginated_response(debts_schema.dump(pagination.items), pagination.page, pagination.per_page, pagination.total)