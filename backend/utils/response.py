from flask import jsonify, request

from models import ActivityLog, db


def api_response(message: str, data=None, status_code: int = 200):
    return jsonify({"message": message, "data": data}), status_code


def error_response(message: str, status_code: int = 400):
    return jsonify({"error": message}), status_code


def get_json_data() -> dict:
    return request.get_json(silent=True) or {}


def log_activity(message: str, activity_type: str = "info") -> ActivityLog:
    entry = ActivityLog(message=message, type=activity_type)
    db.session.add(entry)
    return entry
