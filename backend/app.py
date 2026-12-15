from flask import Flask
from flask_cors import CORS

from config.settings import AppConfig
from models import db
from routes import register_blueprints


def create_app() -> Flask:
    app = Flask(__name__)
    app.config.from_object(AppConfig)

    db.init_app(app)
    CORS(app, resources={r"/*": {"origins": app.config["CORS_ALLOWED_ORIGINS"]}})

    register_blueprints(app, api_prefix=app.config["API_PREFIX"])

    with app.app_context():
        db.create_all()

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
