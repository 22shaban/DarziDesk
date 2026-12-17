from datetime import datetime, timezone
import json
import sys

from app import create_app
from models import (
    ActivityLog,
    Customer,
    Employee,
    Fabric,
    Measurement,
    Order,
    OrderItem,
    StoreProfile,
    User,
    db,
)


def seed_database(reset: bool = False) -> None:
    app = create_app()
    with app.app_context():
        if reset:
            db.drop_all()
        db.create_all()

        if not reset and User.query.filter_by(username="admin").first():
            print("Database already seeded. Skipping.")
            return

        # 1. Default Owner User
        owner = User(username="admin", role="owner")
        owner.set_password("admin123")
        db.session.add(owner)

        # 2. Store Profile
        profile = StoreProfile(
            shop_name="Royal Men's Tailor",
            owner_name="Shaban",
            phone="+91 98765 43210",
            email="contact@royalmenstailor.local",
            address="12 MG Road, Commercial Complex",
            logo_url="",
        )
        db.session.add(profile)

        # 3. Customers (5)
        customers_data = [
            ("Ahmed Khan", "+91 98111 10001", "ahmed.khan@example.com", "Slim fit, Italian collar"),
            ("Rohan Mehta", "+91 98111 10002", "rohan.mehta@example.com", "Classic cut, double vent"),
            ("Vikram Singh", "+91 98111 10003", "vikram.singh@example.com", "Mandarin collar for kurtas"),
            ("Arjun Kapoor", "+91 98111 10004", "arjun.kapoor@example.com", "Peak lapel on blazers"),
            ("Imran Qureshi", "+91 98111 10005", "imran.q@example.com", "Regular fit, hidden placket"),
        ]
        customers = [
            Customer(name=n, phone=p, email=e, preferences=pref)
            for n, p, e, pref in customers_data
        ]
        db.session.add_all(customers)
        db.session.flush()

        # 4. Measurements (sample measurements across garment types)
        measurements = [
            Measurement(
                customer_id=customers[0].id,
                garment_type="Suit",
                data_json={"chest": 40, "waist": 34, "shoulder": 18, "sleeve": 24.5, "length": 29.5, "neck": 15.5},
                notes="2-button notch lapel",
            ),
            Measurement(
                customer_id=customers[1].id,
                garment_type="Shirt",
                data_json={"chest": 42, "waist": 36, "shoulder": 18.5, "sleeve": 25, "length": 30, "neck": 16},
                notes="French cuffs",
            ),
            Measurement(
                customer_id=customers[2].id,
                garment_type="Kurta",
                data_json={"chest": 41, "waist": 37, "shoulder": 18, "sleeve": 24, "length": 41, "neck": 16},
                notes="Side pockets",
            ),
            Measurement(
                customer_id=customers[3].id,
                garment_type="Blazer",
                data_json={"chest": 39, "waist": 33, "shoulder": 17.5, "sleeve": 24, "length": 28.5, "neck": 15},
                notes="Gold buttons",
            ),
            Measurement(
                customer_id=customers[4].id,
                garment_type="Sherwani",
                data_json={"chest": 43, "waist": 38, "shoulder": 19, "sleeve": 25.5, "length": 43, "neck": 16.5},
                notes="Wedding embroidery",
            ),
        ]
        db.session.add_all(measurements)
        db.session.flush()

        # 5. Fabrics (6 total, 2 low-stock)
        fabrics = [
            Fabric(name="Raymond Super 120s Wool", color="Navy Blue", quantity_meters=28.0, unit_price=1450.0, low_stock_threshold=10.0, swatch_hex="#1B263B", weave_pattern="Twill"),
            Fabric(name="Italian Linen", color="Ivory White", quantity_meters=22.5, unit_price=1100.0, low_stock_threshold=10.0, swatch_hex="#EAE0CC", weave_pattern="Linen"),
            Fabric(name="Egyptian Cotton Giza", color="Sky Blue", quantity_meters=35.0, unit_price=750.0, low_stock_threshold=12.0, swatch_hex="#8ECAE6", weave_pattern="Plain"),
            Fabric(name="Banarasi Silk Brocade", color="Royal Gold", quantity_meters=6.5, unit_price=2200.0, low_stock_threshold=10.0, swatch_hex="#C8A24D", weave_pattern="Brocade"),
            Fabric(name="Cashmere Blend Tweed", color="Charcoal Grey", quantity_meters=4.0, unit_price=1950.0, low_stock_threshold=8.0, swatch_hex="#4A4E69", weave_pattern="Tweed"),
            Fabric(name="Pure Khadi Cotton", color="Cream", quantity_meters=19.0, unit_price=620.0, low_stock_threshold=8.0, swatch_hex="#E6CCB2", weave_pattern="Plain"),
        ]
        db.session.add_all(fabrics)
        db.session.flush()

        # 6. Employees (3)
        employees = [
            Employee(name="Master Salim", phone="+91 98222 20001", role="Master Cutter", salary=32000.0, status="Active"),
            Employee(name="Tariq Ansari", phone="+91 98222 20002", role="Senior Tailor", salary=24000.0, status="Active"),
            Employee(name="Ramesh Verma", phone="+91 98222 20003", role="Finishing & QC", salary=18000.0, status="Active"),
        ]
        db.session.add_all(employees)
        db.session.flush()

        # 7. Historical Orders (5 months: Jul-Nov 2026) for organic 6-month Revenue Sparkline
        historical_orders = [
            ("ORD-091", customers[0].id, "Suit", "Shop Fabric", fabrics[0].id, 3.0, measurements[0].id, employees[0].id, "2026-07-22", 16400.0, 16400.0, "Delivered", datetime(2026, 7, 14, 10, 0, tzinfo=timezone.utc)),
            ("ORD-092", customers[1].id, "Blazer", "Shop Fabric", fabrics[4].id, 2.4, measurements[3].id, employees[0].id, "2026-07-29", 12000.0, 12000.0, "Delivered", datetime(2026, 7, 21, 11, 30, tzinfo=timezone.utc)),
            ("ORD-093", customers[4].id, "Sherwani", "Shop Fabric", fabrics[3].id, 4.0, measurements[4].id, employees[0].id, "2026-08-25", 22500.0, 22500.0, "Delivered", datetime(2026, 8, 12, 9, 15, tzinfo=timezone.utc)),
            ("ORD-094", customers[2].id, "Suit", "Customer Fabric", None, 0.0, measurements[0].id, employees[1].id, "2026-08-30", 12400.0, 12400.0, "Delivered", datetime(2026, 8, 19, 14, 0, tzinfo=timezone.utc)),
            ("ORD-095", customers[3].id, "Blazer", "Shop Fabric", fabrics[1].id, 2.5, measurements[3].id, employees[1].id, "2026-09-21", 19200.0, 19200.0, "Delivered", datetime(2026, 9, 10, 12, 0, tzinfo=timezone.utc)),
            ("ORD-096", customers[0].id, "Suit", "Customer Fabric", None, 0.0, measurements[0].id, employees[2].id, "2026-09-28", 12000.0, 12000.0, "Delivered", datetime(2026, 9, 18, 16, 0, tzinfo=timezone.utc)),
            ("ORD-097", customers[4].id, "Sherwani", "Shop Fabric", fabrics[3].id, 4.2, measurements[4].id, employees[0].id, "2026-10-20", 26800.0, 26800.0, "Delivered", datetime(2026, 10, 9, 10, 45, tzinfo=timezone.utc)),
            ("ORD-098", customers[1].id, "Suit", "Shop Fabric", fabrics[0].id, 3.2, measurements[0].id, employees[1].id, "2026-10-29", 15800.0, 15800.0, "Delivered", datetime(2026, 10, 20, 15, 20, tzinfo=timezone.utc)),
            ("ORD-099", customers[3].id, "Sherwani", "Shop Fabric", fabrics[3].id, 4.0, measurements[4].id, employees[0].id, "2026-11-19", 29500.0, 29500.0, "Delivered", datetime(2026, 11, 7, 11, 0, tzinfo=timezone.utc)),
            ("ORD-100", customers[2].id, "Suit", "Shop Fabric", fabrics[0].id, 3.1, measurements[0].id, employees[2].id, "2026-11-27", 19300.0, 19300.0, "Delivered", datetime(2026, 11, 18, 13, 30, tzinfo=timezone.utc)),
        ]
        seed_style_specs = {
            "Suit": json.dumps({"lapel": "Peak", "vent": "Double", "cuff": "French"}),
            "Shirt": json.dumps({"collar": "Spread", "cuff": "French"}),
            "Blazer": json.dumps({"lapel": "Notch", "vent": "Double"}),
            "Kurta": json.dumps({"collar": "Mandarin"}),
            "Sherwani": json.dumps({"collar": "Mandarin", "vent": "Single"}),
        }
        for (
            order_number,
            customer_id,
            garment_type,
            fabric_source,
            fabric_id,
            fabric_meters_used,
            measurement_id,
            employee_id,
            delivery_date,
            total_amount,
            advance_payment,
            status,
            created_at,
        ) in historical_orders:
            db.session.add(
                Order(
                    order_number=order_number,
                    customer_id=customer_id,
                    garment_type=garment_type,
                    fabric_source=fabric_source,
                    fabric_id=fabric_id,
                    fabric_meters_used=fabric_meters_used,
                    measurement_id=measurement_id,
                    employee_id=employee_id,
                    delivery_date=delivery_date,
                    total_amount=total_amount,
                    advance_payment=advance_payment,
                    remaining_amount=0.0,
                    status=status,
                    created_at=created_at,
                )
            )

        # 8. Current Month Orders (Dec 2026, 8 orders across all workflow stages, 2 Ready, 1 Overdue/Due Today)
        orders_spec = [
            ("ORD-101", customers[0].id, "Suit", "Shop Fabric", fabrics[0].id, 3.2, measurements[0].id, employees[0].id, "2026-12-16", 12500.0, 5000.0, "Ready"),
            ("ORD-102", customers[1].id, "Shirt", "Shop Fabric", fabrics[2].id, 2.2, measurements[1].id, employees[1].id, "2026-12-18", 2800.0, 1000.0, "Ready"),
            ("ORD-103", customers[2].id, "Kurta", "Customer Fabric", None, 0.0, measurements[2].id, employees[1].id, "2026-12-15", 2200.0, 1000.0, "New"),
            ("ORD-104", customers[3].id, "Blazer", "Shop Fabric", fabrics[4].id, 2.5, measurements[3].id, employees[0].id, "2026-12-21", 8500.0, 4000.0, "Measurements"),
            ("ORD-105", customers[4].id, "Sherwani", "Shop Fabric", fabrics[3].id, 4.0, measurements[4].id, employees[0].id, "2026-12-24", 18000.0, 8000.0, "Cutting"),
            ("ORD-106", customers[0].id, "Shirt", "Shop Fabric", fabrics[1].id, 2.1, measurements[1].id, employees[1].id, "2026-12-22", 3200.0, 1500.0, "Stitching"),
            ("ORD-107", customers[1].id, "Suit", "Customer Fabric", None, 0.0, measurements[0].id, employees[2].id, "2026-12-23", 9500.0, 4500.0, "Quality Check"),
            ("ORD-108", customers[2].id, "Kurta", "Shop Fabric", fabrics[5].id, 2.8, measurements[2].id, employees[2].id, "2026-12-12", 2600.0, 2600.0, "Delivered"),
        ]
        seed_style_specs = {
            "Suit": json.dumps({"lapel": "Peak", "vent": "Double", "cuff": "French"}),
            "Shirt": json.dumps({"collar": "Spread", "cuff": "French"}),
            "Blazer": json.dumps({"lapel": "Notch", "vent": "Double"}),
            "Kurta": json.dumps({"collar": "Mandarin"}),
            "Sherwani": json.dumps({"collar": "Mandarin", "vent": "Single"}),
        }
        for (
            order_number,
            customer_id,
            garment_type,
            fabric_source,
            fabric_id,
            fabric_meters_used,
            measurement_id,
            employee_id,
            delivery_date,
            total_amount,
            advance_payment,
            status,
        ) in orders_spec:
            order = Order(
                order_number=order_number,
                customer_id=customer_id,
                garment_type=garment_type,
                fabric_source=fabric_source,
                fabric_id=fabric_id,
                fabric_meters_used=fabric_meters_used,
                measurement_id=measurement_id,
                employee_id=employee_id,
                delivery_date=delivery_date,
                total_amount=total_amount,
                advance_payment=advance_payment,
                remaining_amount=round(total_amount - advance_payment, 2),
                status=status,
                items=[
                    OrderItem(
                        garment_type=garment_type,
                        fabric_source=fabric_source,
                        fabric_id=fabric_id,
                        fabric_meters_used=fabric_meters_used,
                        measurement_id=measurement_id,
                        item_price=total_amount,
                        style_specs_json=seed_style_specs.get(garment_type),
                    )
                ],
            )
            db.session.add(order)

        # 8b. Multi-Item Wedding Set Order (ORD-109)
        wedding_order = Order(
            order_number="ORD-109",
            customer_id=customers[4].id,
            garment_type="Sherwani + 2 more",
            fabric_source="Shop Fabric",
            fabric_id=fabrics[3].id,
            fabric_meters_used=4.0,
            measurement_id=measurements[4].id,
            employee_id=employees[0].id,
            delivery_date="2026-12-26",
            total_amount=24000.0,
            advance_payment=10000.0,
            remaining_amount=14000.0,
            status="Stitching",
            items=[
                OrderItem(
                    garment_type="Sherwani",
                    fabric_source="Shop Fabric",
                    fabric_id=fabrics[3].id,
                    fabric_meters_used=4.0,
                    measurement_id=measurements[4].id,
                    item_price=16500.0,
                    notes="Embroidered collar & cuffs",
                    style_specs_json=json.dumps({"collar": "Mandarin", "vent": "Single"}),
                ),
                OrderItem(
                    garment_type="Kurta",
                    fabric_source="Shop Fabric",
                    fabric_id=fabrics[5].id,
                    fabric_meters_used=2.5,
                    measurement_id=measurements[2].id,
                    item_price=4500.0,
                    style_specs_json=json.dumps({"collar": "Cutaway"}),
                ),
                OrderItem(
                    garment_type="Trouser",
                    fabric_source="Customer Fabric",
                    fabric_id=None,
                    fabric_meters_used=0.0,
                    measurement_id=None,
                    item_price=3000.0,
                ),
            ],
        )
        db.session.add(wedding_order)

        # 9. Clean Activity Logs (no legacy email text)
        activities = [
            ActivityLog(message="ORD-101 marked Ready · Ahmed Khan", type="notification"),
            ActivityLog(message="ORD-102 marked Ready · Rohan Mehta", type="notification"),
            ActivityLog(message="New Customer Added · Imran Qureshi", type="customer"),
            ActivityLog(message="Inventory Updated · Banarasi Silk Brocade (6.5m)", type="inventory"),
            ActivityLog(message="Employee Assigned · Master Salim → ORD-105", type="employee"),
        ]
        db.session.add_all(activities)

        db.session.commit()
        print("DarziDesk 2.0 seed data created successfully.")


if __name__ == "__main__":
    seed_database(reset="--reset" in sys.argv)
