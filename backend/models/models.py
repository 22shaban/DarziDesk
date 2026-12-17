from datetime import datetime, timezone
import json

from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import check_password_hash, generate_password_hash


db = SQLAlchemy()

GARMENT_TYPES = (
    "Shirt",
    "Suit",
    "Blazer",
    "Kurta",
    "Sherwani",
    "Trouser",
    "Waistcoat",
)
FABRIC_SOURCES = ("Customer Fabric", "Shop Fabric")
ORDER_STATUSES = (
    "New",
    "Measurements",
    "Cutting",
    "Stitching",
    "Quality Check",
    "Ready",
    "Delivered",
)
EMPLOYEE_STATUSES = ("Active", "Inactive")


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


class User(db.Model):
    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(db.String(32), nullable=False, default="owner")

    def set_password(self, password: str) -> None:
        self.password_hash = generate_password_hash(password)

    def check_password(self, password: str) -> bool:
        return check_password_hash(self.password_hash, password)

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "username": self.username,
            "role": self.role,
        }


class StoreProfile(db.Model):
    __tablename__ = "store_profiles"

    id = db.Column(db.Integer, primary_key=True)
    shop_name = db.Column(db.String(120), nullable=False, default="Royal Men's Tailor")
    owner_name = db.Column(db.String(120), nullable=False, default="")
    phone = db.Column(db.String(40), nullable=False, default="")
    email = db.Column(db.String(120), nullable=True, default="")
    address = db.Column(db.String(255), nullable=False, default="")
    logo_url = db.Column(db.String(255), nullable=True, default="")

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "shop_name": self.shop_name,
            "owner_name": self.owner_name,
            "phone": self.phone,
            "email": self.email,
            "address": self.address,
            "logo_url": self.logo_url,
        }


class Customer(db.Model):
    __tablename__ = "customers"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    phone = db.Column(db.String(40), nullable=False)
    email = db.Column(db.String(120), nullable=True, default="")
    preferences = db.Column(db.Text, nullable=True, default="")
    created_at = db.Column(db.DateTime, nullable=False, default=utc_now)

    measurements = db.relationship(
        "Measurement", back_populates="customer", cascade="all, delete-orphan"
    )
    orders = db.relationship(
        "Order", back_populates="customer", cascade="all, delete-orphan"
    )

    def to_dict(self, include_details: bool = False) -> dict:
        payload = {
            "id": self.id,
            "name": self.name,
            "phone": self.phone,
            "email": self.email,
            "preferences": self.preferences,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }
        if include_details:
            payload["measurements"] = [m.to_dict() for m in self.measurements]
            payload["orders"] = [o.to_dict() for o in self.orders]
        return payload


class Measurement(db.Model):
    __tablename__ = "measurements"

    id = db.Column(db.Integer, primary_key=True)
    customer_id = db.Column(
        db.Integer, db.ForeignKey("customers.id", ondelete="CASCADE"), nullable=False
    )
    garment_type = db.Column(db.String(40), nullable=False)
    data_json = db.Column(db.JSON, nullable=False, default=dict)
    notes = db.Column(db.Text, nullable=True, default="")
    updated_at = db.Column(db.DateTime, nullable=False, default=utc_now, onupdate=utc_now)

    customer = db.relationship("Customer", back_populates="measurements")

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "customer_id": self.customer_id,
            "customer_name": self.customer.name if self.customer else None,
            "garment_type": self.garment_type,
            "data_json": self.data_json or {},
            "notes": self.notes,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }


class Fabric(db.Model):
    __tablename__ = "fabrics"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    color = db.Column(db.String(60), nullable=False)
    quantity_meters = db.Column(db.Float, nullable=False, default=0.0)
    unit_price = db.Column(db.Float, nullable=False, default=0.0)
    low_stock_threshold = db.Column(db.Float, nullable=False, default=10.0)
    swatch_hex = db.Column(db.String(16), nullable=True, default="#B5CBF9")
    weave_pattern = db.Column(db.String(32), nullable=True, default="Plain")
    image_url = db.Column(db.Text, nullable=True)
    updated_at = db.Column(db.DateTime, nullable=False, default=utc_now, onupdate=utc_now)

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "name": self.name,
            "color": self.color,
            "quantity_meters": self.quantity_meters,
            "unit_price": self.unit_price,
            "low_stock_threshold": self.low_stock_threshold,
            "inventory_value": round(self.quantity_meters * self.unit_price, 2),
            "is_low_stock": self.quantity_meters <= self.low_stock_threshold,
            "swatch_hex": self.swatch_hex or "#B5CBF9",
            "weave_pattern": self.weave_pattern or "Plain",
            "image_url": self.image_url,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }


class Employee(db.Model):
    __tablename__ = "employees"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    phone = db.Column(db.String(40), nullable=False)
    role = db.Column(db.String(80), nullable=False)
    salary = db.Column(db.Float, nullable=False, default=0.0)
    status = db.Column(db.String(20), nullable=False, default="Active")

    orders = db.relationship("Order", back_populates="employee")

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "name": self.name,
            "phone": self.phone,
            "role": self.role,
            "salary": self.salary,
            "status": self.status,
            "assigned_orders_count": len(self.orders) if self.orders else 0,
        }


class Order(db.Model):
    __tablename__ = "orders"

    id = db.Column(db.Integer, primary_key=True)
    order_number = db.Column(db.String(40), unique=True, nullable=False)
    customer_id = db.Column(
        db.Integer, db.ForeignKey("customers.id", ondelete="CASCADE"), nullable=False
    )
    garment_type = db.Column(db.String(40), nullable=False)
    fabric_source = db.Column(db.String(40), nullable=False, default="Customer Fabric")
    fabric_id = db.Column(
        db.Integer, db.ForeignKey("fabrics.id", ondelete="SET NULL"), nullable=True
    )
    fabric_meters_used = db.Column(db.Float, nullable=False, default=0.0)
    measurement_id = db.Column(
        db.Integer, db.ForeignKey("measurements.id", ondelete="SET NULL"), nullable=True
    )
    employee_id = db.Column(
        db.Integer, db.ForeignKey("employees.id", ondelete="SET NULL"), nullable=True
    )
    delivery_date = db.Column(db.String(32), nullable=True)
    total_amount = db.Column(db.Float, nullable=False, default=0.0)
    advance_payment = db.Column(db.Float, nullable=False, default=0.0)
    remaining_amount = db.Column(db.Float, nullable=False, default=0.0)
    status = db.Column(db.String(32), nullable=False, default="New")
    created_at = db.Column(db.DateTime, nullable=False, default=utc_now)

    customer = db.relationship("Customer", back_populates="orders")
    fabric = db.relationship("Fabric")
    measurement = db.relationship("Measurement")
    employee = db.relationship("Employee", back_populates="orders")
    items = db.relationship(
        "OrderItem", back_populates="order", cascade="all, delete-orphan"
    )

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "order_number": self.order_number,
            "customer_id": self.customer_id,
            "customer_name": self.customer.name if self.customer else None,
            "customer_phone": self.customer.phone if self.customer else None,
            "garment_type": self.garment_type,
            "fabric_source": self.fabric_source,
            "fabric_id": self.fabric_id,
            "fabric_name": self.fabric.name if self.fabric else None,
            "fabric_meters_used": self.fabric_meters_used,
            "measurement_id": self.measurement_id,
            "employee_id": self.employee_id,
            "employee_name": self.employee.name if self.employee else None,
            "delivery_date": self.delivery_date,
            "total_amount": self.total_amount,
            "advance_payment": self.advance_payment,
            "remaining_amount": self.remaining_amount,
            "status": self.status,
            "items": [item.to_dict() for item in self.items],
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class OrderItem(db.Model):
    __tablename__ = "order_items"

    id = db.Column(db.Integer, primary_key=True)
    order_id = db.Column(
        db.Integer, db.ForeignKey("orders.id", ondelete="CASCADE"), nullable=False
    )
    garment_type = db.Column(db.String(40), nullable=False)
    fabric_source = db.Column(db.String(40), nullable=False, default="Customer Fabric")
    fabric_id = db.Column(
        db.Integer, db.ForeignKey("fabrics.id", ondelete="SET NULL"), nullable=True
    )
    fabric_meters_used = db.Column(db.Float, nullable=False, default=0.0)
    measurement_id = db.Column(
        db.Integer, db.ForeignKey("measurements.id", ondelete="SET NULL"), nullable=True
    )
    item_price = db.Column(db.Float, nullable=False, default=0.0)
    notes = db.Column(db.Text, nullable=True, default="")
    style_specs_json = db.Column(db.Text, nullable=True)

    order = db.relationship("Order", back_populates="items")
    fabric = db.relationship("Fabric")
    measurement = db.relationship("Measurement")

    def to_dict(self) -> dict:
        try:
            style_specs = json.loads(self.style_specs_json) if self.style_specs_json else {}
            if not isinstance(style_specs, dict):
                style_specs = {}
        except (ValueError, TypeError):
            style_specs = {}
        return {
            "id": self.id,
            "order_id": self.order_id,
            "garment_type": self.garment_type,
            "fabric_source": self.fabric_source,
            "fabric_id": self.fabric_id,
            "fabric_name": self.fabric.name if self.fabric else None,
            "fabric_meters_used": self.fabric_meters_used,
            "measurement_id": self.measurement_id,
            "item_price": self.item_price,
            "notes": self.notes,
            "style_specs": style_specs,
        }


class ActivityLog(db.Model):
    __tablename__ = "activity_logs"

    id = db.Column(db.Integer, primary_key=True)
    message = db.Column(db.String(255), nullable=False)
    type = db.Column(db.String(40), nullable=False, default="info")
    created_at = db.Column(db.DateTime, nullable=False, default=utc_now)

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "message": self.message,
            "type": self.type,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }
