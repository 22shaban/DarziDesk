from flask import Blueprint, request

from models import Customer, GARMENT_TYPES, Measurement, db
from utils.response import error_response, get_json_data, log_activity


measurements_blueprint = Blueprint("measurements", __name__, url_prefix="/measurements")


@measurements_blueprint.get("")
def list_measurements():
    query = Measurement.query
    customer_id = request.args.get("customer_id", type=int)
    garment_type = request.args.get("garment_type")

    if customer_id:
        query = query.filter_by(customer_id=customer_id)
    if garment_type:
        query = query.filter_by(garment_type=garment_type)

    measurements = query.order_by(Measurement.updated_at.desc()).all()
    return {"measurements": [m.to_dict() for m in measurements]}, 200


@measurements_blueprint.get("/<int:measurement_id>")
def get_measurement(measurement_id: int):
    measurement = db.session.get(Measurement, measurement_id)
    if not measurement:
        return error_response("Measurement not found.", 404)
    return measurement.to_dict(), 200


@measurements_blueprint.post("")
def create_measurement():
    data = get_json_data()
    customer_id = data.get("customer_id")
    garment_type = (data.get("garment_type") or "").strip()

    if not customer_id or not db.session.get(Customer, customer_id):
        return error_response("Valid customer_id is required.", 400)
    if garment_type not in GARMENT_TYPES:
        return error_response(f"garment_type must be one of: {', '.join(GARMENT_TYPES)}.", 400)

    data_json = data.get("data_json") or {}
    if not isinstance(data_json, dict):
        return error_response("data_json must be a JSON object.", 400)

    measurement = Measurement(
        customer_id=customer_id,
        garment_type=garment_type,
        data_json=data_json,
        notes=(data.get("notes") or "").strip(),
    )
    db.session.add(measurement)
    log_activity(f"Measurements Saved ({garment_type})", "measurement")
    db.session.commit()
    return measurement.to_dict(), 201


@measurements_blueprint.put("/<int:measurement_id>")
def update_measurement(measurement_id: int):
    measurement = db.session.get(Measurement, measurement_id)
    if not measurement:
        return error_response("Measurement not found.", 404)

    data = get_json_data()
    if "garment_type" in data:
        garment_type = (data["garment_type"] or "").strip()
        if garment_type not in GARMENT_TYPES:
            return error_response(f"garment_type must be one of: {', '.join(GARMENT_TYPES)}.", 400)
        measurement.garment_type = garment_type
    if "data_json" in data:
        if not isinstance(data["data_json"], dict):
            return error_response("data_json must be a JSON object.", 400)
        measurement.data_json = data["data_json"]
    if "notes" in data:
        measurement.notes = (data["notes"] or "").strip()

    log_activity(f"Measurements Updated ({measurement.garment_type})", "measurement")
    db.session.commit()
    return measurement.to_dict(), 200


@measurements_blueprint.delete("/<int:measurement_id>")
def delete_measurement(measurement_id: int):
    measurement = db.session.get(Measurement, measurement_id)
    if not measurement:
        return error_response("Measurement not found.", 404)

    db.session.delete(measurement)
    log_activity("Measurement Deleted", "measurement")
    db.session.commit()
    return {"message": "Measurement deleted successfully."}, 200
