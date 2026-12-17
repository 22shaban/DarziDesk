import math

from flask import jsonify, request

from models import ActivityLog, db


def api_response(message: str, data=None, status_code: int = 200):
    return jsonify({"message": message, "data": data}), status_code


def error_response(message: str, status_code: int = 400):
    return jsonify({"error": message}), status_code


def get_json_data() -> dict:
    data = request.get_json(silent=True)
    return data if isinstance(data, dict) else {}


def log_activity(message: str, activity_type: str = "info") -> ActivityLog:
    entry = ActivityLog(message=message, type=activity_type)
    db.session.add(entry)
    return entry


def parse_non_negative_float(value, field_name: str, default: float = 0.0) -> float:
    if value is None or value == "":
        return default
    try:
        parsed = float(value)
    except (TypeError, ValueError) as exc:
        raise ValueError(f"{field_name} must be a valid number.") from exc
    if math.isnan(parsed) or math.isinf(parsed):
        raise ValueError(f"{field_name} must be a finite number.")
    if parsed < 0:
        raise ValueError(f"{field_name} cannot be negative.")
    return parsed
