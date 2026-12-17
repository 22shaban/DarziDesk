from flask import Blueprint, request

from models import Customer, Order, db
from utils.response import error_response, get_json_data, log_activity


customers_blueprint = Blueprint("customers", __name__, url_prefix="/customers")


@customers_blueprint.get("")
def list_customers():
    include_details = request.args.get("include_details", "false").lower() == "true"
    customers = Customer.query.order_by(Customer.created_at.desc()).all()
    return {
        "customers": [c.to_dict(include_details=include_details) for c in customers]
    }, 200


@customers_blueprint.get("/<int:customer_id>")
def get_customer(customer_id: int):
    customer = db.session.get(Customer, customer_id)
    if not customer:
        return error_response("Customer not found.", 404)
    return customer.to_dict(include_details=True), 200


@customers_blueprint.post("")
def create_customer():
    data = get_json_data()
    name = (data.get("name") or "").strip()
    phone = (data.get("phone") or "").strip()

    if not name or not phone:
        return error_response("Customer name and phone are required.", 400)

    customer = Customer(
        name=name,
        phone=phone,
        email=(data.get("email") or "").strip(),
        preferences=(data.get("preferences") or "").strip(),
    )
    db.session.add(customer)
    log_activity(f"New Customer Added: {customer.name}", "customer")
    db.session.commit()

    return customer.to_dict(include_details=True), 201


@customers_blueprint.put("/<int:customer_id>")
def update_customer(customer_id: int):
    customer = db.session.get(Customer, customer_id)
    if not customer:
        return error_response("Customer not found.", 404)

    data = get_json_data()
    if "name" in data:
        name = (data["name"] or "").strip()
        if not name:
            return error_response("Customer name cannot be empty.", 400)
        customer.name = name
    if "phone" in data:
        phone = (data["phone"] or "").strip()
        if not phone:
            return error_response("Customer phone cannot be empty.", 400)
        customer.phone = phone
    if "email" in data:
        customer.email = (data["email"] or "").strip()
    if "preferences" in data:
        customer.preferences = (data["preferences"] or "").strip()

    log_activity(f"Customer Updated: {customer.name}", "customer")
    db.session.commit()
    return customer.to_dict(include_details=True), 200


@customers_blueprint.delete("/<int:customer_id>")
def delete_customer(customer_id: int):
    customer = db.session.get(Customer, customer_id)
    if not customer:
        return error_response("Customer not found.", 404)

    if Order.query.filter_by(customer_id=customer_id).first():
        return error_response("Cannot delete customer with existing orders.", 409)

    name = customer.name
    db.session.delete(customer)
    log_activity(f"Customer Deleted: {name}", "customer")
    db.session.commit()
    return {"message": "Customer deleted successfully."}, 200
