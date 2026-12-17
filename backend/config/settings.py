import os
import secrets
import sys

from dotenv import load_dotenv


load_dotenv()

BACKEND_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if getattr(sys, "frozen", False):
    DATA_DIR = os.path.join(os.path.dirname(sys.executable), "data")
    os.makedirs(DATA_DIR, exist_ok=True)
else:
    DATA_DIR = BACKEND_DIR

DEFAULT_DB_PATH = os.path.join(DATA_DIR, "darzidesk.db").replace("\\", "/")
SECRET_KEY_FILE = os.path.join(DATA_DIR, ".secret_key")


def _load_or_create_secret_key() -> str:
    env_key = os.getenv("SECRET_KEY", "").strip()
    if env_key:
        return env_key
    if os.path.isfile(SECRET_KEY_FILE):
        with open(SECRET_KEY_FILE, "r", encoding="utf-8") as f:
            stored = f.read().strip()
            if stored:
                return stored
    generated = secrets.token_hex(32)
    with open(SECRET_KEY_FILE, "w", encoding="utf-8") as f:
        f.write(generated)
    return generated


class AppConfig:
    APP_NAME = os.getenv("APP_NAME", "DarziDesk API")
    APP_ENV = os.getenv("APP_ENV", "development")

    FLASK_HOST = os.getenv("FLASK_HOST", "127.0.0.1")
    FLASK_PORT = int(os.getenv("FLASK_PORT", "5000"))
    FLASK_DEBUG = os.getenv("FLASK_DEBUG", "false").lower() == "true"

    SECRET_KEY = _load_or_create_secret_key()
    SQLALCHEMY_DATABASE_URI = os.getenv(
        "SQLALCHEMY_DATABASE_URI", f"sqlite:///{DEFAULT_DB_PATH}"
    )
    SQLALCHEMY_TRACK_MODIFICATIONS = False

    API_PREFIX = os.getenv("API_PREFIX", "/api/v1")
    CORS_ALLOWED_ORIGINS = [
        origin.strip()
        for origin in os.getenv(
            "CORS_ALLOWED_ORIGINS",
            "http://localhost:5173,http://localhost:5000,http://127.0.0.1:5000",
        ).split(",")
        if origin.strip()
    ]
