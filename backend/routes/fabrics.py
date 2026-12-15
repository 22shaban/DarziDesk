from flask import Blueprint

from models import Fabric, db
from utils.response import (
    error_response,
    get_json_data,
    log_activity,
    parse_non_negative_float,
)


fabrics_blueprint = Blueprint("fabrics", __name__, url_prefix="/fabrics")


@fabrics_blueprint.get("")
def list_fabrics():
    fabrics = Fabric.query.order_by(Fabric.name.asc()).all()
    return {"fabrics": [f.to_dict() for f in fabrics]}, 200


@fabrics_blueprint.get("/<int:fabric_id>")
def get_fabric(fabric_id: int):
    fabric = db.session.get(Fabric, fabric_id)
    if not fabric:
        return error_response("Fabric not found.", 404)
    return fabric.to_dict(), 200


@fabrics_blueprint.post("")
def create_fabric():
    data = get_json_data()
    name = (data.get("name") or "").strip()
    color = (data.get("color") or "").strip()

    if not name or not color:
        return error_response("Fabric name and color are required.", 400)

    try:
        quantity_meters = parse_non_negative_float(
            data.get("quantity_meters"), "quantity_meters", 0.0
        )
        unit_price = parse_non_negative_float(data.get("unit_price"), "unit_price", 0.0)
        low_stock_threshold = parse_non_negative_float(
            data.get("low_stock_threshold"), "low_stock_threshold", 10.0
        )
    except ValueError as exc:
        return error_response(str(exc), 400)

    fabric = Fabric(
        name=name,
        color=color,
        quantity_meters=quantity_meters,
        unit_price=unit_price,
        low_stock_threshold=low_stock_threshold,
    )
    db.session.add(fabric)
    log_activity(f"Inventory Added: {fabric.name} ({fabric.color})", "inventory")
    db.session.commit()
    return fabric.to_dict(), 201


@fabrics_blueprint.put("/<int:fabric_id>")
def update_fabric(fabric_id: int):
    fabric = db.session.get(Fabric, fabric_id)
    if not fabric:
        return error_response("Fabric not found.", 404)

    data = get_json_data()
    for field in ("name", "color"):
        if field in data:
            val = (data[field] or "").strip()
            if not val:
                return error_response(f"Fabric {field} cannot be empty.", 400)
            setattr(fabric, field, val)

    try:
        for num_field in ("quantity_meters", "unit_price", "low_stock_threshold"):
            if num_field in data:
                setattr(fabric, num_field, parse_non_negative_float(data[num_field], num_field))
    except ValueError as exc:
        db.session.rollback()
        return error_response(str(exc), 400)

    log_activity(f"Inventory Updated: {fabric.name} ({fabric.quantity_meters}m)", "inventory")
    db.session.commit()
    return fabric.to_dict(), 200


@fabrics_blueprint.delete("/<int:fabric_id>")
def delete_fabric(fabric_id: int):
    fabric = db.session.get(Fabric, fabric_id)
    if not fabric:
        return error_response("Fabric not found.", 404)

    name = fabric.name
    db.session.delete(fabric)
    log_activity(f"Inventory Deleted: {name}", "inventory")
    db.session.commit()
    return {"message": "Fabric deleted successfully."}, 200
