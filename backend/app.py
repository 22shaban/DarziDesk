import os
import sys

from flask import Flask, request, send_from_directory
from flask_cors import CORS

from config.settings import AppConfig
from models import db
from routes import register_blueprints


def _resolve_frontend_dist() -> str:
    base_dir = getattr(
        sys,
        "_MEIPASS",
        os.path.abspath(os.path.join(os.path.dirname(__file__), "..")),
    )
    return os.path.join(base_dir, "frontend", "dist")


def create_app(config_overrides: dict | None = None) -> Flask:
    frontend_dist = _resolve_frontend_dist()
    has_dist = os.path.isdir(frontend_dist)

    app = Flask(__name__, static_folder=None)
    app.config.from_object(AppConfig)
    if config_overrides:
        app.config.update(config_overrides)

    db.init_app(app)
    CORS(app, resources={r"/*": {"origins": app.config["CORS_ALLOWED_ORIGINS"]}})

    register_blueprints(app, api_prefix=app.config["API_PREFIX"])

    with app.app_context():
        db.create_all()
        # Safe lightweight migration for existing SQLite databases
        cols = [
            row[1]
            for row in db.session.execute(db.text("PRAGMA table_info(order_items)")).fetchall()
        ]
        if "style_specs_json" not in cols:
            db.session.execute(db.text("ALTER TABLE order_items ADD COLUMN style_specs_json TEXT"))
            db.session.commit()

        fab_cols = [
            row[1]
            for row in db.session.execute(db.text("PRAGMA table_info(fabrics)")).fetchall()
        ]
        if "swatch_hex" not in fab_cols:
            db.session.execute(db.text("ALTER TABLE fabrics ADD COLUMN swatch_hex VARCHAR(16) DEFAULT '#B5CBF9'"))
        if "weave_pattern" not in fab_cols:
            db.session.execute(db.text("ALTER TABLE fabrics ADD COLUMN weave_pattern VARCHAR(32) DEFAULT 'Plain'"))
        if "image_url" not in fab_cols:
            db.session.execute(db.text("ALTER TABLE fabrics ADD COLUMN image_url TEXT"))
        db.session.commit()

    @app.errorhandler(404)
    def handle_not_found(_err):
        return {"error": "Not found"}, 404

    @app.errorhandler(405)
    def handle_method_not_allowed(_err):
        if request.path.startswith("/api/"):
            try:
                rule, _ = app.url_map.bind("").match(request.path, method="GET", return_rule=True)
                if rule.endpoint == "serve_spa":
                    return {"error": "Not found"}, 404
            except Exception:
                return {"error": "Not found"}, 404
        return {"error": "Method not allowed"}, 405

    if has_dist:

        @app.get("/")
        def serve_index():
            return send_from_directory(frontend_dist, "index.html")

        @app.get("/<path:path>")
        def serve_spa(path: str):
            if path.startswith("api/") or path == "health":
                return {"error": "Not found"}, 404
            candidate = os.path.join(frontend_dist, path)
            if os.path.isfile(candidate):
                return send_from_directory(frontend_dist, path)
            return send_from_directory(frontend_dist, "index.html")

    else:

        @app.get("/")
        def index():
            return {
                "service": app.config["APP_NAME"],
                "status": "ok",
                "message": "DarziDesk 2.0 local API is running",
            }, 200

    return app


app = create_app()


if __name__ == "__main__":
    app.run(
        host=app.config["FLASK_HOST"],
        port=app.config["FLASK_PORT"],
        debug=app.config["FLASK_DEBUG"],
    )
