from app import create_app
from models import (
    ActivityLog,
    Customer,
    Employee,
    Fabric,
    Measurement,
    Order,
    StoreProfile,
    User,
    db,
)


def seed_database() -> None:
    app = create_app()
    with app.app_context():
        db.create_all()

        if User.query.filter_by(username="admin").first():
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

        # 5. Fabrics (6 total, 2 low-stock: quantity_meters <= low_stock_threshold)
        fabrics = [
            Fabric(name="Raymond Super 120s Wool", color="Navy Blue", quantity_meters=28.0, unit_price=1450.0, low_stock_threshold=10.0),
            Fabric(name="Italian Linen", color="Ivory White", quantity_meters=22.5, unit_price=1100.0, low_stock_threshold=10.0),
            Fabric(name="Egyptian Cotton Giza", color="Sky Blue", quantity_meters=35.0, unit_price=750.0, low_stock_threshold=12.0),
            Fabric(name="Banarasi Silk Brocade", color="Royal Gold", quantity_meters=6.5, unit_price=2200.0, low_stock_threshold=10.0),  # Low stock
            Fabric(name="Cashmere Blend Tweed", color="Charcoal Grey", quantity_meters=4.0, unit_price=1950.0, low_stock_threshold=8.0),   # Low stock
            Fabric(name="Pure Khadi Cotton", color="Cream", quantity_meters=19.0, unit_price=620.0, low_stock_threshold=8.0),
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

        # 7. Orders (8 across all workflow stages, including 2 in Ready status)
        orders_spec = [
            ("ORD-101", customers[0].id, "Suit", "Shop Fabric", fabrics[0].id, 3.2, measurements[0].id, employees[0].id, "2026-12-18", 12500.0, 5000.0, "Ready"),
            ("ORD-102", customers[1].id, "Shirt", "Shop Fabric", fabrics[2].id, 2.2, measurements[1].id, employees[1].id, "2026-12-19", 2800.0, 1000.0, "Ready"),
            ("ORD-103", customers[2].id, "Kurta", "Customer Fabric", None, 0.0, measurements[2].id, employees[1].id, "2026-12-20", 2200.0, 1000.0, "New"),
            ("ORD-104", customers[3].id, "Blazer", "Shop Fabric", fabrics[4].id, 2.5, measurements[3].id, employees[0].id, "2026-12-21", 8500.0, 4000.0, "Measurements"),
            ("ORD-105", customers[4].id, "Sherwani", "Shop Fabric", fabrics[3].id, 4.0, measurements[4].id, employees[0].id, "2026-12-24", 18000.0, 8000.0, "Cutting"),
            ("ORD-106", customers[0].id, "Shirt", "Shop Fabric", fabrics[1].id, 2.1, measurements[1].id, employees[1].id, "2026-12-22", 3200.0, 1500.0, "Stitching"),
            ("ORD-107", customers[1].id, "Suit", "Customer Fabric", None, 0.0, measurements[0].id, employees[2].id, "2026-12-23", 9500.0, 4500.0, "Quality Check"),
            ("ORD-108", customers[2].id, "Kurta", "Shop Fabric", fabrics[5].id, 2.8, measurements[2].id, employees[2].id, "2026-12-12", 2600.0, 2600.0, "Delivered"),
        ]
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
            )
            db.session.add(order)

        # 8. Activity Logs
        activities = [
            ActivityLog(message="Order #ORD-101 marked Ready (notify Ahmed Khan at ahmed.khan@example.com)", type="notification"),
            ActivityLog(message="Order #ORD-102 marked Ready (notify Rohan Mehta at rohan.mehta@example.com)", type="notification"),
            ActivityLog(message="New Customer Added: Imran Qureshi", type="customer"),
            ActivityLog(message="Inventory Updated: Banarasi Silk Brocade (6.5m)", type="inventory"),
            ActivityLog(message="Employee Assigned: Master Salim to ORD-105", type="employee"),
        ]
        db.session.add_all(activities)

        db.session.commit()
        print("DarziDesk 2.0 seed data created successfully.")


if __name__ == "__main__":
    seed_database()
