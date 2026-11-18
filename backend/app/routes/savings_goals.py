from flask import Blueprint, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.extensions import db
from app.models.savings_goal import SavingsGoal
from app.schemas.savings_goal import (
    savings_goal_schema,
    savings_goals_schema,
    contribute_schema,
)
from app.utils.responses import success_response, paginated_response, error_response

savings_goals_bp = Blueprint("savings_goals", __name__)


def get_owned_goal(goal_id, lock=False):
    """Find a goal by id, but only if it belongs to the logged-in user."""
    current_user_id = int(get_jwt_identity())
    query = SavingsGoal.query.filter_by(id=goal_id, user_id=current_user_id)
    if lock:
        # Lock the row so two contributions at the same time can't overwrite each other
        query = query.with_for_update()
    return query.first()


@savings_goals_bp.route("/savings-goals", methods=["POST"])
@jwt_required()
def create_savings_goal():
    json_data = request.get_json(silent=True)
    if not json_data:
        return error_response("No input data provided", 400)

    errors = savings_goal_schema.validate(json_data)
    if errors:
        return error_response("Validation failed.", 400, details=errors)

    data = savings_goal_schema.load(json_data)

    goal = SavingsGoal(
        user_id=int(get_jwt_identity()),
        name=data["name"].strip(),
        target_amount=data["target_amount"],
        current_amount=0,
        daily_amount=data.get("daily_amount"),
    )

    db.session.add(goal)
    db.session.commit()

    return success_response(savings_goal_schema.dump(goal), 201)


@savings_goals_bp.route("/savings-goals", methods=["GET"])
@jwt_required()
def get_savings_goals():
    current_user_id = int(get_jwt_identity())

    page = request.args.get("page", 1, type=int)
    per_page = min(request.args.get("per_page", 20, type=int), 100)

    # Always filter by the logged-in user's id
    query = SavingsGoal.query.filter_by(user_id=current_user_id)

    pagination = query.order_by(SavingsGoal.created_at.desc()).paginate(
        page=page, per_page=per_page, error_out=False
    )

    return paginated_response(
        items=savings_goals_schema.dump(pagination.items),
        page=pagination.page,
        per_page=pagination.per_page,
        total=pagination.total,
    )


@savings_goals_bp.route("/savings-goals/<int:goal_id>", methods=["GET"])
@jwt_required()
def get_savings_goal(goal_id):
    goal = get_owned_goal(goal_id)
    if not goal:
        return error_response("Savings goal not found", 404)
    return success_response(savings_goal_schema.dump(goal), 200)


@savings_goals_bp.route("/savings-goals/<int:goal_id>", methods=["PUT"])
@jwt_required()
def update_savings_goal(goal_id):
    goal = get_owned_goal(goal_id)
    if not goal:
        return error_response("Savings goal not found", 404)

    json_data = request.get_json(silent=True)
    if not json_data:
        return error_response("No input data provided", 400)

    errors = savings_goal_schema.validate(json_data, partial=True)
    if errors:
        return error_response("Validation failed.", 400, details=errors)

    data = savings_goal_schema.load(json_data, partial=True)
    if "name" in data:
        goal.name = data["name"].strip()
    if "target_amount" in data:
        goal.target_amount = data["target_amount"]
    if "daily_amount" in data:
        goal.daily_amount = data["daily_amount"]

    db.session.commit()
    return success_response(savings_goal_schema.dump(goal), 200)


@savings_goals_bp.route("/savings-goals/<int:goal_id>", methods=["DELETE"])
@jwt_required()
def delete_savings_goal(goal_id):
    goal = get_owned_goal(goal_id)
    if not goal:
        return error_response("Savings goal not found", 404)

    db.session.delete(goal)
    db.session.commit()
    return "", 204


@savings_goals_bp.route("/savings-goals/<int:goal_id>/contribute", methods=["PATCH"])
@jwt_required()
def contribute_to_savings_goal(goal_id):
    json_data = request.get_json(silent=True)
    if not json_data:
        return error_response("No input data provided", 400)

    errors = contribute_schema.validate(json_data)
    if errors:
        return error_response("Validation failed.", 400, details=errors)

    data = contribute_schema.load(json_data)

    goal = get_owned_goal(goal_id, lock=True)
    if not goal:
        return error_response("Savings goal not found", 404)

    goal.current_amount += data["amount"]
    db.session.commit()

    return success_response(savings_goal_schema.dump(goal), 200)
