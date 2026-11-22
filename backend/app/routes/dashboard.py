from flask import Blueprint

from app.services.dashboard_service import get_dashboard
from app.utils.responses import error_response, success_response
from app.utils.security import auth_required, current_user_id

# No url_prefix here: the app factory adds "/api" when it registers this blueprint.
dashboard_bp = Blueprint("dashboard", __name__)


@dashboard_bp.get("/dashboard")
@auth_required
def dashboard():
    data = get_dashboard(current_user_id())
    if data is None:
        return error_response("User not found.", 404)
    return success_response(data)