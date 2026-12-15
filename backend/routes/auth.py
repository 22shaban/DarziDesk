from flask import Blueprint, current_app, g
from itsdangerous import URLSafeTimedSerializer

from models import User, db
from utils.response import error_response, get_json_data, log_activity


auth_blueprint = Blueprint("auth", __name__, url_prefix="/auth")


def _generate_token(user: User) -> str:
    serializer = URLSafeTimedSerializer(current_app.config["SECRET_KEY"])
    return serializer.dumps({"user_id": user.id, "username": user.username, "role": user.role})


@auth_blueprint.post("/login")
def login():
    data = get_json_data()
    username = (data.get("username") or "").strip()
    password = data.get("password") or ""

    if not username or not password:
        return error_response("Username and password are required.", 400)

    user = User.query.filter_by(username=username).first()
    if not user or not user.check_password(password):
        return error_response("Invalid username or password.", 401)

    return {
        "message": "Login successful",
        "token": _generate_token(user),
        "user": user.to_dict(),
    }, 200


@auth_blueprint.post("/change-password")
def change_password():
    data = get_json_data()
    current_password = data.get("current_password") or ""
    new_password = data.get("new_password") or ""

    if not current_password or not new_password:
        return error_response("Current password and new password are required.", 400)
    if len(new_password) < 6:
        return error_response("New password must be at least 6 characters.", 400)

    token_user = getattr(g, "current_user", None) or {}
    user_id = token_user.get("user_id")
    user = db.session.get(User, user_id) if user_id else None
    if not user or not user.check_password(current_password):
        return error_response("Current password is incorrect.", 401)

    user.set_password(new_password)
    log_activity(f"Password updated for user '{user.username}'", "auth")
    db.session.commit()

    return {"message": "Password updated successfully."}, 200
