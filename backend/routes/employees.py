from flask import Blueprint

from models import EMPLOYEE_STATUSES, Employee, db
from utils.response import (
    error_response,
    get_json_data,
    log_activity,
    parse_non_negative_float,
)


employees_blueprint = Blueprint("employees", __name__, url_prefix="/employees")


@employees_blueprint.get("")
def list_employees():
    employees = Employee.query.order_by(Employee.name.asc()).all()
    return {"employees": [e.to_dict() for e in employees]}, 200


@employees_blueprint.get("/<int:employee_id>")
def get_employee(employee_id: int):
    employee = db.session.get(Employee, employee_id)
    if not employee:
        return error_response("Employee not found.", 404)
    return employee.to_dict(), 200


@employees_blueprint.post("")
def create_employee():
    data = get_json_data()
    name = (data.get("name") or "").strip()
    phone = (data.get("phone") or "").strip()
    role = (data.get("role") or "").strip()
    status = (data.get("status") or "Active").strip()

    if not name or not phone or not role:
        return error_response("Employee name, phone, and role are required.", 400)
    if status not in EMPLOYEE_STATUSES:
        return error_response(f"status must be one of: {', '.join(EMPLOYEE_STATUSES)}.", 400)

    try:
        salary = parse_non_negative_float(data.get("salary"), "salary", 0.0)
    except ValueError as exc:
        return error_response(str(exc), 400)

    employee = Employee(
        name=name,
        phone=phone,
        role=role,
        salary=salary,
        status=status,
    )
    db.session.add(employee)
    log_activity(f"Employee Added: {employee.name} ({employee.role})", "employee")
    db.session.commit()
    return employee.to_dict(), 201


@employees_blueprint.put("/<int:employee_id>")
def update_employee(employee_id: int):
    employee = db.session.get(Employee, employee_id)
    if not employee:
        return error_response("Employee not found.", 404)

    data = get_json_data()
    for field in ("name", "phone", "role"):
        if field in data:
            val = (data[field] or "").strip()
            if not val:
                return error_response(f"Employee {field} cannot be empty.", 400)
            setattr(employee, field, val)

    if "salary" in data:
        try:
            employee.salary = parse_non_negative_float(data["salary"], "salary", 0.0)
        except ValueError as exc:
            db.session.rollback()
            return error_response(str(exc), 400)

    if "status" in data:
        status = (data["status"] or "").strip()
        if status not in EMPLOYEE_STATUSES:
            return error_response(f"status must be one of: {', '.join(EMPLOYEE_STATUSES)}.", 400)
        employee.status = status

    log_activity(f"Employee Updated: {employee.name}", "employee")
    db.session.commit()
    return employee.to_dict(), 200


@employees_blueprint.delete("/<int:employee_id>")
def delete_employee(employee_id: int):
    employee = db.session.get(Employee, employee_id)
    if not employee:
        return error_response("Employee not found.", 404)

    name = employee.name
    db.session.delete(employee)
    log_activity(f"Employee Deleted: {name}", "employee")
    db.session.commit()
    return {"message": "Employee deleted successfully."}, 200
