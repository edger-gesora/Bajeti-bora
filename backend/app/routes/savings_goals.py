import datetime as dt
from decimal import Decimal

from flask import Blueprint, request
from flask_jwt_extended import jwt_required, get_jwt_identity

from app.extensions import db
from app.models.savings_goal import SavingsGoal
from app.schemas.savings_goal import (
    savings_goal_schema,
    savings_goals_schema,
    contribute_schema,
    withdraw_schema,
)
from app.utils.responses import success_response, paginated_response, error_response

savings_goals_bp = Blueprint("savings_goals", __name__)


def to_money(value):
    """Turn a JSON number into an exact 2-decimal Decimal."""
    return Decimal(str(value)).quantize(Decimal("0.01"))


def utc_now():
    return dt.datetime.now(dt.timezone.utc).replace(tzinfo=None)


def get_owned_goal(goal_id, lock=False):
    current_user_id = int(get_jwt_identity())
    query = SavingsGoal.query.filter_by(id=goal_id, user_id=current_user_id)
    if lock:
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

    window = data.get("withdrawal_window_days")
    if data["goal_type"] == "emergency" and window is None:
        window = 3  # contract default for emergency goals

    goal = SavingsGoal(
        user_id=int(get_jwt_identity()),
        title=data["title"].strip(),
        goal_type=data["goal_type"],
        frequency=data["frequency"],
        withdrawal_window_days=window,
        target_amount=to_money(data["target_amount"]),
        saved_amount=Decimal("0.00"),
        deadline=data.get("deadline"),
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

    if "title" in data:
        goal.title = data["title"].strip()
    if "target_amount" in data:
        goal.target_amount = to_money(data["target_amount"])
    if "goal_type" in data:
        goal.goal_type = data["goal_type"]
    if "frequency" in data:
        goal.frequency = data["frequency"]
    if "withdrawal_window_days" in data:
        goal.withdrawal_window_days = data["withdrawal_window_days"]
    if "deadline" in data:
        goal.deadline = data["deadline"]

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


@savings_goals_bp.route("/savings-goals/<int:goal_id>/contribute", methods=["POST"])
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

    goal.saved_amount = goal.saved_amount + to_money(data["amount"])
    db.session.commit()

    return success_response(savings_goal_schema.dump(goal), 200)


@savings_goals_bp.route("/savings-goals/<int:goal_id>/withdraw", methods=["POST"])
@jwt_required()
def withdraw_from_savings_goal(goal_id):
    json_data = request.get_json(silent=True)
    if not json_data:
        return error_response("No input data provided", 400)

    errors = withdraw_schema.validate(json_data)
    if errors:
        return error_response("Validation failed.", 400, details=errors)

    data = withdraw_schema.load(json_data)
    goal = get_owned_goal(goal_id, lock=True)
    if not goal:
        return error_response("Savings goal not found", 404)

    amount = to_money(data["amount"])
    if amount > goal.saved_amount:
        return error_response("Insufficient saved funds.", 400)

    # Cooldown: only applies when the goal has a withdrawal window set
    window = goal.withdrawal_window_days
    if window and goal.last_withdrawal_at:
        next_allowed = goal.last_withdrawal_at + dt.timedelta(days=window)
        if utc_now() < next_allowed:
            return error_response(
                "Withdrawal window has not elapsed yet.",
                400,
                details={"next_allowed_at": [next_allowed.isoformat()]},
            )

    goal.saved_amount = goal.saved_amount - amount
    goal.last_withdrawal_at = utc_now()
    db.session.commit()

    return success_response(savings_goal_schema.dump(goal), 200)