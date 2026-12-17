from collections import defaultdict
from datetime import datetime, timezone
import os
import shutil
import sqlite3
import tempfile

from flask import Blueprint, current_app, request, send_file
from sqlalchemy import or_

from models import (
    ActivityLog,
    Customer,
    Employee,
    Fabric,
    Measurement,
    ORDER_STATUSES,
    Order,
    StoreProfile,
    db,
)
from models.migrations import ensure_schema_migrations
from utils.response import error_response, log_activity


dashboard_blueprint = Blueprint("dashboard", __name__)


@dashboard_blueprint.get("/dashboard/summary")
def dashboard_summary():
    now = datetime.now(timezone.utc)
    current_month = now.strftime("%Y-%m")

    orders = Order.query.order_by(Order.created_at.desc()).all()
    fabrics = Fabric.query.all()
    activities = ActivityLog.query.order_by(ActivityLog.created_at.desc()).limit(10).all()

    active_orders = sum(1 for o in orders if o.status != "Delivered")
    monthly_revenue = round(
        sum(
            o.total_amount
            for o in orders
            if o.created_at and o.created_at.strftime("%Y-%m") == current_month
        ),
        2,
    )
    inventory_value = round(sum(f.quantity_meters * f.unit_price for f in fabrics), 2)
    low_stock_count = sum(1 for f in fabrics if f.quantity_meters <= f.low_stock_threshold)

    revenue_by_month = defaultdict(float)
    status_counts = {status: 0 for status in ORDER_STATUSES}
    for o in orders:
        if o.created_at:
            revenue_by_month[o.created_at.strftime("%Y-%m")] += o.total_amount
        if o.status in status_counts:
            status_counts[o.status] += 1

    revenue_overview = [
        {"month": month, "revenue": round(amount, 2)}
        for month, amount in sorted(revenue_by_month.items())
    ]

    ready_for_pickup = [
        {
            "id": o.id,
            "order_number": o.order_number,
            "customer_name": o.customer.name if o.customer else "Unknown",
            "customer_phone": o.customer.phone if o.customer else "",
            "garment_type": o.garment_type,
        }
        for o in orders
        if o.status == "Ready"
    ]

    return {
        "kpis": {
            "active_orders": active_orders,
            "monthly_revenue": monthly_revenue,
            "inventory_value": inventory_value,
            "low_stock_count": low_stock_count,
        },
        "revenue_overview": revenue_overview,
        "order_status_breakdown": status_counts,
        "recent_orders": [o.to_dict() for o in orders[:5]],
        "recent_activity": [a.to_dict() for a in activities],
        "ready_for_pickup": ready_for_pickup,
    }, 200


@dashboard_blueprint.get("/reports")
def get_reports():
    orders = Order.query.all()
    fabrics = Fabric.query.all()
    employees = Employee.query.all()

    total_revenue = round(sum(o.total_amount for o in orders), 2)
    total_advance = round(sum(o.advance_payment for o in orders), 2)
    total_remaining = round(sum(o.remaining_amount for o in orders), 2)

    revenue_by_garment = defaultdict(float)
    orders_by_status = {status: 0 for status in ORDER_STATUSES}
    for o in orders:
        revenue_by_garment[o.garment_type] += o.total_amount
        if o.status in orders_by_status:
            orders_by_status[o.status] += 1

    inventory_value = round(sum(f.quantity_meters * f.unit_price for f in fabrics), 2)
    low_stock_items = [f.to_dict() for f in fabrics if f.quantity_meters <= f.low_stock_threshold]

    employee_performance = [
        {
            "id": e.id,
            "name": e.name,
            "role": e.role,
            "status": e.status,
            "assigned_orders": len(e.orders),
            "completed_orders": sum(1 for o in e.orders if o.status in ("Ready", "Delivered")),
            "revenue_generated": round(sum(o.total_amount for o in e.orders), 2),
        }
        for e in employees
    ]

    return {
        "revenue": {
            "total_revenue": total_revenue,
            "total_advance": total_advance,
            "total_remaining": total_remaining,
            "by_garment": {k: round(v, 2) for k, v in revenue_by_garment.items()},
        },
        "inventory": {
            "total_fabrics": len(fabrics),
            "total_meters": round(sum(f.quantity_meters for f in fabrics), 2),
            "inventory_value": inventory_value,
            "low_stock_items": low_stock_items,
        },
        "orders": {
            "total_orders": len(orders),
            "by_status": orders_by_status,
        },
        "employee_performance": employee_performance,
    }, 200


@dashboard_blueprint.get("/search")
def global_search():
    q = (request.args.get("q") or "").strip()
    if not q:
        return {"customers": [], "orders": [], "fabrics": []}, 200

    pattern = f"%{q}%"
    customers = Customer.query.filter(
        or_(Customer.name.ilike(pattern), Customer.phone.ilike(pattern), Customer.email.ilike(pattern))
    ).limit(10).all()

    orders = (
        Order.query.join(Customer)
        .filter(
            or_(
                Order.order_number.ilike(pattern),
                Order.garment_type.ilike(pattern),
                Order.status.ilike(pattern),
                Customer.name.ilike(pattern),
            )
        )
        .limit(10)
        .all()
    )

    fabrics = Fabric.query.filter(
        or_(Fabric.name.ilike(pattern), Fabric.color.ilike(pattern))
    ).limit(10).all()

    return {
        "customers": [c.to_dict() for c in customers],
        "orders": [o.to_dict() for o in orders],
        "fabrics": [f.to_dict() for f in fabrics],
    }, 200


def _resolve_sqlite_path() -> str | None:
    db_uri = current_app.config["SQLALCHEMY_DATABASE_URI"]
    if not db_uri.startswith("sqlite:///"):
        return None
    db_rel = db_uri.replace("sqlite:///", "", 1)
    if db_rel == ":memory:":
        return None
    return (
        db_rel
        if os.path.isabs(db_rel)
        else os.path.join(current_app.instance_path, db_rel)
    )


@dashboard_blueprint.get("/backup")
def download_backup():
    fmt = (request.args.get("format") or "json").lower()
    if fmt == "db":
        db_path = _resolve_sqlite_path()
        if db_path and os.path.exists(db_path):
            return send_file(db_path, as_attachment=True, download_name="darzidesk_backup.db")

    profile = StoreProfile.query.first()
    return {
        "exported_at": datetime.now(timezone.utc).isoformat(),
        "store_profile": profile.to_dict() if profile else None,
        "customers": [c.to_dict() for c in Customer.query.all()],
        "measurements": [m.to_dict() for m in Measurement.query.all()],
        "fabrics": [f.to_dict() for f in Fabric.query.all()],
        "employees": [e.to_dict() for e in Employee.query.all()],
        "orders": [o.to_dict() for o in Order.query.all()],
        "activity_logs": [a.to_dict() for a in ActivityLog.query.all()],
    }, 200


@dashboard_blueprint.post("/restore")
def restore_database():
    uploaded = request.files.get("file")
    if not uploaded or not uploaded.filename:
        return error_response("A .db backup file is required.", 400)

    db_path = _resolve_sqlite_path()
    if not db_path:
        return error_response("Database restore is only supported for file-backed SQLite.", 400)

    header = uploaded.stream.read(16)
    uploaded.stream.seek(0)
    if header != b"SQLite format 3\x00":
        return error_response("Invalid file: uploaded file is not a valid SQLite database.", 400)

    tmp_fd, tmp_path = tempfile.mkstemp(suffix=".db")
    os.close(tmp_fd)
    try:
        uploaded.save(tmp_path)

        # Verify required tables exist before replacing the live DB
        conn = sqlite3.connect(tmp_path)
        try:
            tables = {
                row[0]
                for row in conn.execute(
                    "SELECT name FROM sqlite_master WHERE type='table'"
                ).fetchall()
            }
        finally:
            conn.close()

        required_tables = {"users", "orders", "customers"}
        missing = required_tables - tables
        if missing:
            return error_response(
                f"Invalid DarziDesk backup: missing tables ({', '.join(sorted(missing))}).",
                400,
            )

        # Create safety backup of current live database
        if os.path.exists(db_path):
            backup_path = os.path.join(os.path.dirname(db_path), "darzidesk.pre_restore.bak")
            shutil.copy2(db_path, backup_path)

        db.session.remove()
        db.engine.dispose()
        shutil.copyfile(tmp_path, db_path)
        ensure_schema_migrations(db)

        log_activity("Database restored from backup", "settings")
        db.session.commit()

        return {
            "message": "Database restored successfully. A safety backup was created at darzidesk.pre_restore.bak."
        }, 200
    except sqlite3.DatabaseError:
        return error_response("Corrupted or unreadable SQLite database file.", 400)
    finally:
        if os.path.exists(tmp_path):
            os.remove(tmp_path)
