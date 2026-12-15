"""HTTP route registration package."""

from flask import Flask, current_app, g, request
from itsdangerous import BadSignature, SignatureExpired, URLSafeTimedSerializer

from routes.auth import auth_blueprint
from routes.customers import customers_blueprint
from routes.dashboard import dashboard_blueprint
from routes.employees import employees_blueprint
from routes.fabrics import fabrics_blueprint
from routes.health import health_blueprint
from routes.measurements import measurements_blueprint
from routes.orders import orders_blueprint
from routes.store_profile import store_profile_blueprint
from utils.response import error_response

TOKEN_MAX_AGE_SECONDS = 7 * 24 * 60 * 60


def register_blueprints(app: Flask, api_prefix: str = "/api/v1") -> None:
    app.register_blueprint(health_blueprint)
    for bp in (
        auth_blueprint,
        store_profile_blueprint,
        customers_blueprint,
        measurements_blueprint,
        fabrics_blueprint,
        employees_blueprint,
        orders_blueprint,
        dashboard_blueprint,
    ):
        url_prefix = f"{api_prefix}{bp.url_prefix or ''}"
        app.register_blueprint(bp, url_prefix=url_prefix)

    login_path = f"{api_prefix}/auth/login"

    @app.before_request
    def enforce_api_auth():
        if request.method == "OPTIONS":
            return None
        if not request.path.startswith(f"{api_prefix}/"):
            return None
        if request.path == login_path and request.method == "POST":
            return None

        auth_header = request.headers.get("Authorization", "")
        if not auth_header.startswith("Bearer "):
            return error_response("Authentication required.", 401)

        token = auth_header[len("Bearer ") :].strip()
        if not token:
            return error_response("Authentication required.", 401)

        serializer = URLSafeTimedSerializer(current_app.config["SECRET_KEY"])
        try:
            payload = serializer.loads(token, max_age=TOKEN_MAX_AGE_SECONDS)
        except SignatureExpired:
            return error_response("Session expired. Please sign in again.", 401)
        except BadSignature:
            return error_response("Invalid authentication token.", 401)

        g.current_user = payload
        return None
