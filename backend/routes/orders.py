import json
from flask import Blueprint, request

from models import (
    Customer,
    Employee,
    FABRIC_SOURCES,
    Fabric,
    GARMENT_TYPES,
    Measurement,
    ORDER_STATUSES,
    Order,
    OrderItem,
    db,
)
from utils.response import (
    error_response,
    get_json_data,
    log_activity,
    parse_non_negative_float,
)


orders_blueprint = Blueprint("orders", __name__, url_prefix="/orders")


def _generate_order_number() -> str:
    last_order = Order.query.order_by(Order.id.desc()).first()
    next_num = (last_order.id + 101) if last_order else 101
    while Order.query.filter_by(order_number=f"ORD-{next_num}").first():
        next_num += 1
    return f"ORD-{next_num}"


def _log_ready_notification(order: Order) -> None:
    customer_name = order.customer.name if order.customer else "Customer"
    log_activity(f"{order.order_number} marked Ready · {customer_name}", "notification")


def _summarize_garments(items: list[OrderItem]) -> str:
    if not items:
        return "Garment"
    if len(items) == 1:
        return items[0].garment_type
    return f"{items[0].garment_type} + {len(items) - 1} more"


def _restore_order_stock(order: Order) -> None:
    """Restore Shop Fabric meters for an order's items (or legacy single-fabric fields)."""
    if order.items:
        for item in order.items:
            if item.fabric_source == "Shop Fabric" and item.fabric_id and item.fabric_meters_used:
                fabric = db.session.get(Fabric, item.fabric_id)
                if fabric:
                    fabric.quantity_meters = round(
                        fabric.quantity_meters + item.fabric_meters_used, 2
                    )
    elif order.fabric_source == "Shop Fabric" and order.fabric_id and order.fabric_meters_used:
        fabric = db.session.get(Fabric, order.fabric_id)
        if fabric:
            fabric.quantity_meters = round(fabric.quantity_meters + order.fabric_meters_used, 2)


def _build_and_deduct_items(raw_items: list[dict]) -> tuple[list[OrderItem], str | None]:
    """Validate an items payload, deduct Shop Fabric stock per item, and return OrderItem objects."""
    if not isinstance(raw_items, list) or len(raw_items) == 0:
        return [], "At least one garment item is required."

    built_items: list[OrderItem] = []
    for idx, raw in enumerate(raw_items, start=1):
        if not isinstance(raw, dict):
            return [], f"Item #{idx} must be a JSON object."

        garment_type = (raw.get("garment_type") or "").strip()
        fabric_source = (raw.get("fabric_source") or "Customer Fabric").strip()
        if garment_type not in GARMENT_TYPES:
            return [], f"Item #{idx} garment_type must be one of: {', '.join(GARMENT_TYPES)}."
        if fabric_source not in FABRIC_SOURCES:
            return [], f"Item #{idx} fabric_source must be one of: {', '.join(FABRIC_SOURCES)}."

        try:
            meters = parse_non_negative_float(
                raw.get("fabric_meters_used"), f"Item #{idx} fabric_meters_used", 0.0
            )
            item_price = parse_non_negative_float(
                raw.get("item_price"), f"Item #{idx} item_price", 0.0
            )
        except ValueError as exc:
            return [], str(exc)

        fabric_id = raw.get("fabric_id")
        if fabric_source == "Shop Fabric":
            fabric = db.session.get(Fabric, fabric_id) if fabric_id else None
            if not fabric:
                return [], f"Item #{idx}: valid fabric_id is required for Shop Fabric."
            if fabric.quantity_meters < meters:
                return (
                    [],
                    f"Item #{idx}: insufficient stock for {fabric.name} ({fabric.quantity_meters}m available).",
                )
            fabric.quantity_meters = round(fabric.quantity_meters - meters, 2)
        else:
            fabric_id = None
            meters = 0.0

        measurement_id = raw.get("measurement_id")
        if measurement_id and not db.session.get(Measurement, measurement_id):
            return [], f"Item #{idx}: invalid measurement_id."

        raw_specs = raw.get("style_specs")
        style_specs_json = (
            json.dumps(raw_specs)
            if isinstance(raw_specs, dict) and len(raw_specs) > 0
            else None
        )

        built_items.append(
            OrderItem(
                garment_type=garment_type,
                fabric_source=fabric_source,
                fabric_id=fabric_id,
                fabric_meters_used=meters,
                measurement_id=measurement_id,
                item_price=item_price,
                notes=(raw.get("notes") or "").strip(),
                style_specs_json=style_specs_json,
            )
        )

    return built_items, None


@orders_blueprint.get("")
def list_orders():
    status = request.args.get("status")
    query = Order.query
    if status:
        query = query.filter_by(status=status)
    orders = query.order_by(Order.created_at.desc()).all()
    return {"orders": [o.to_dict() for o in orders]}, 200


@orders_blueprint.get("/<int:order_id>")
def get_order(order_id: int):
    order = db.session.get(Order, order_id)
    if not order:
        return error_response("Order not found.", 404)
    return order.to_dict(), 200


@orders_blueprint.post("")
def create_order():
    data = get_json_data()
    customer_id = data.get("customer_id")
    status = (data.get("status") or "New").strip()

    customer = db.session.get(Customer, customer_id) if customer_id else None
    if not customer:
        return error_response("Valid customer_id is required.", 400)
    if status not in ORDER_STATUSES:
        return error_response(f"status must be one of: {', '.join(ORDER_STATUSES)}.", 400)

    employee_id = data.get("employee_id")
    if employee_id and not db.session.get(Employee, employee_id):
        return error_response("Invalid employee_id.", 400)

    try:
        advance_payment = parse_non_negative_float(
            data.get("advance_payment"), "advance_payment", 0.0
        )
    except ValueError as exc:
        return error_response(str(exc), 400)

    raw_items = data.get("items")
    if raw_items is not None:
        built_items, err = _build_and_deduct_items(raw_items)
        if err:
            db.session.rollback()
            return error_response(err, 400)
        total_amount = round(sum(item.item_price for item in built_items), 2)
        first = built_items[0]
        garment_summary = _summarize_garments(built_items)
        fabric_source = first.fabric_source
        fabric_id = first.fabric_id
        fabric_meters_used = first.fabric_meters_used
        measurement_id = first.measurement_id
    else:
        # Legacy single-garment payload compatibility
        try:
            total_amount = parse_non_negative_float(
                data.get("total_amount"), "total_amount", 0.0
            )
        except ValueError as exc:
            return error_response(str(exc), 400)
        legacy_item = {
            "garment_type": data.get("garment_type"),
            "fabric_source": data.get("fabric_source") or "Customer Fabric",
            "fabric_id": data.get("fabric_id"),
            "fabric_meters_used": data.get("fabric_meters_used"),
            "measurement_id": data.get("measurement_id"),
            "item_price": total_amount,
        }
        built_items, err = _build_and_deduct_items([legacy_item])
        if err:
            db.session.rollback()
            return error_response(err, 400)
        first = built_items[0]
        garment_summary = first.garment_type
        fabric_source = first.fabric_source
        fabric_id = first.fabric_id
        fabric_meters_used = first.fabric_meters_used
        measurement_id = first.measurement_id

    if advance_payment > total_amount:
        db.session.rollback()
        return error_response("advance_payment cannot exceed total_amount.", 400)

    remaining_amount = round(total_amount - advance_payment, 2)
    order_number = (data.get("order_number") or "").strip() or _generate_order_number()

    order = Order(
        order_number=order_number,
        customer_id=customer_id,
        garment_type=garment_summary,
        fabric_source=fabric_source,
        fabric_id=fabric_id,
        fabric_meters_used=fabric_meters_used,
        measurement_id=measurement_id,
        employee_id=employee_id,
        delivery_date=data.get("delivery_date"),
        total_amount=total_amount,
        advance_payment=advance_payment,
        remaining_amount=remaining_amount,
        status=status,
        items=built_items,
    )
    db.session.add(order)
    db.session.flush()

    log_activity(f"New Order #{order.order_number} created for {customer.name}", "order")
    if status == "Ready":
        _log_ready_notification(order)

    db.session.commit()
    return order.to_dict(), 201


@orders_blueprint.put("/<int:order_id>")
def update_order(order_id: int):
    order = db.session.get(Order, order_id)
    if not order:
        return error_response("Order not found.", 404)

    data = get_json_data()
    previous_status = order.status

    if "customer_id" in data:
        if not db.session.get(Customer, data["customer_id"]):
            return error_response("Invalid customer_id.", 400)
        order.customer_id = data["customer_id"]

    if "employee_id" in data:
        e_id = data["employee_id"]
        if e_id is not None and not db.session.get(Employee, e_id):
            return error_response("Invalid employee_id.", 400)
        order.employee_id = e_id

    if "delivery_date" in data:
        order.delivery_date = data["delivery_date"]

    if "items" in data:
        _restore_order_stock(order)
        built_items, err = _build_and_deduct_items(data["items"])
        if err:
            db.session.rollback()
            return error_response(err, 400)
        order.items = built_items
        order.garment_type = _summarize_garments(built_items)
        order.total_amount = round(sum(item.item_price for item in built_items), 2)
        first = built_items[0]
        order.fabric_source = first.fabric_source
        order.fabric_id = first.fabric_id
        order.fabric_meters_used = first.fabric_meters_used
        order.measurement_id = first.measurement_id
    else:
        if "garment_type" in data:
            garment_type = (data["garment_type"] or "").strip()
            if garment_type not in GARMENT_TYPES:
                return error_response(
                    f"garment_type must be one of: {', '.join(GARMENT_TYPES)}.", 400
                )
            order.garment_type = garment_type

        if "measurement_id" in data:
            m_id = data["measurement_id"]
            if m_id is not None and not db.session.get(Measurement, m_id):
                return error_response("Invalid measurement_id.", 400)
            order.measurement_id = m_id

        if any(k in data for k in ("fabric_source", "fabric_id", "fabric_meters_used")):
            if order.fabric_source == "Shop Fabric" and order.fabric_id:
                old_fabric = db.session.get(Fabric, order.fabric_id)
                if old_fabric:
                    old_fabric.quantity_meters = round(
                        old_fabric.quantity_meters + (order.fabric_meters_used or 0.0), 2
                    )

            new_source = (data.get("fabric_source") or order.fabric_source).strip()
            if new_source not in FABRIC_SOURCES:
                db.session.rollback()
                return error_response(
                    f"fabric_source must be one of: {', '.join(FABRIC_SOURCES)}.", 400
                )

            order.fabric_source = new_source
            if new_source == "Shop Fabric":
                new_fabric_id = data.get("fabric_id", order.fabric_id)
                try:
                    new_meters = parse_non_negative_float(
                        data.get("fabric_meters_used", order.fabric_meters_used or 0.0),
                        "fabric_meters_used",
                        0.0,
                    )
                except ValueError as exc:
                    db.session.rollback()
                    return error_response(str(exc), 400)
                new_fabric = db.session.get(Fabric, new_fabric_id) if new_fabric_id else None
                if not new_fabric:
                    db.session.rollback()
                    return error_response(
                        "Valid fabric_id is required for Shop Fabric orders.", 400
                    )
                if new_fabric.quantity_meters < new_meters:
                    db.session.rollback()
                    return error_response(
                        f"Insufficient stock for {new_fabric.name}: {new_fabric.quantity_meters}m available.",
                        400,
                    )
                new_fabric.quantity_meters = round(new_fabric.quantity_meters - new_meters, 2)
                order.fabric_id = new_fabric_id
                order.fabric_meters_used = new_meters
            else:
                order.fabric_id = None
                order.fabric_meters_used = 0.0

        try:
            if "total_amount" in data:
                order.total_amount = parse_non_negative_float(
                    data["total_amount"], "total_amount", 0.0
                )
        except ValueError as exc:
            db.session.rollback()
            return error_response(str(exc), 400)

    try:
        if "advance_payment" in data:
            order.advance_payment = parse_non_negative_float(
                data["advance_payment"], "advance_payment", 0.0
            )
    except ValueError as exc:
        db.session.rollback()
        return error_response(str(exc), 400)

    if order.advance_payment > order.total_amount:
        db.session.rollback()
        return error_response("advance_payment cannot exceed total_amount.", 400)
    order.remaining_amount = round(order.total_amount - order.advance_payment, 2)

    if "status" in data:
        status = (data["status"] or "").strip()
        if status not in ORDER_STATUSES:
            db.session.rollback()
            return error_response(f"status must be one of: {', '.join(ORDER_STATUSES)}.", 400)
        order.status = status

    if order.status == "Ready" and previous_status != "Ready":
        _log_ready_notification(order)
    else:
        log_activity(f"Order #{order.order_number} updated", "order")

    db.session.commit()
    return order.to_dict(), 200


@orders_blueprint.patch("/<int:order_id>/status")
def update_order_status(order_id: int):
    order = db.session.get(Order, order_id)
    if not order:
        return error_response("Order not found.", 404)

    data = get_json_data()
    new_status = (data.get("status") or "").strip()
    if new_status not in ORDER_STATUSES:
        return error_response(f"status must be one of: {', '.join(ORDER_STATUSES)}.", 400)

    previous_status = order.status
    order.status = new_status

    if new_status == "Ready" and previous_status != "Ready":
        _log_ready_notification(order)
    else:
        log_activity(f"Order #{order.order_number} status changed to {new_status}", "order")

    db.session.commit()
    return order.to_dict(), 200


@orders_blueprint.delete("/<int:order_id>")
def delete_order(order_id: int):
    order = db.session.get(Order, order_id)
    if not order:
        return error_response("Order not found.", 404)

    if order.status != "Delivered":
        _restore_order_stock(order)

    order_number = order.order_number
    db.session.delete(order)
    log_activity(f"Order #{order_number} deleted", "order")
    db.session.commit()
    return {"message": "Order deleted successfully."}, 200
