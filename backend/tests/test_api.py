import io
import os
import sys
import tempfile
import unittest

BACKEND_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)

from app import create_app  # noqa: E402
from models import Customer, Fabric, User, db  # noqa: E402


class DarziDeskApiTestCase(unittest.TestCase):
    def setUp(self) -> None:
        self.app = create_app(
            {
                "TESTING": True,
                "SQLALCHEMY_DATABASE_URI": "sqlite:///:memory:",
                "SECRET_KEY": "test-secret-key",
            }
        )
        self.client = self.app.test_client()

        with self.app.app_context():
            db.create_all()
            admin = User(username="admin", role="owner")
            admin.set_password("admin123")
            other = User(username="staff", role="staff")
            other.set_password("staff123")
            customer = Customer(name="Test Customer", phone="+91 98111 10001")
            fabric = Fabric(
                name="Test Wool",
                color="Navy",
                quantity_meters=20.0,
                unit_price=1000.0,
                low_stock_threshold=5.0,
            )
            db.session.add_all([admin, other, customer, fabric])
            db.session.commit()
            self.customer_id = customer.id
            self.fabric_id = fabric.id

    def tearDown(self) -> None:
        with self.app.app_context():
            db.session.remove()
            db.drop_all()

    def _auth_headers(self, username: str = "admin", password: str = "admin123") -> dict:
        resp = self.client.post(
            "/api/v1/auth/login",
            json={"username": username, "password": password},
        )
        self.assertEqual(resp.status_code, 200)
        token = resp.get_json()["token"]
        return {"Authorization": f"Bearer {token}"}

    def test_unauthenticated_api_requests_return_401_and_health_is_public(self) -> None:
        health = self.client.get("/health")
        self.assertEqual(health.status_code, 200)

        for method, path in (
            ("GET", "/api/v1/dashboard/summary"),
            ("GET", "/api/v1/orders"),
            ("GET", "/api/v1/customers"),
            ("GET", "/api/v1/backup"),
            ("POST", "/api/v1/auth/change-password"),
        ):
            resp = self.client.open(path, method=method)
            self.assertEqual(resp.status_code, 401, f"Expected 401 for {method} {path}")

    def test_authenticated_crud_and_backup(self) -> None:
        headers = self._auth_headers()
        cust_resp = self.client.post(
            "/api/v1/customers",
            headers=headers,
            json={"name": "Aarav Patel", "phone": "9811122233"},
        )
        self.assertEqual(cust_resp.status_code, 201)
        self.assertEqual(cust_resp.get_json()["name"], "Aarav Patel")

        summary = self.client.get("/api/v1/dashboard/summary", headers=headers)
        self.assertEqual(summary.status_code, 200)
        self.assertIn("kpis", summary.get_json())

        backup = self.client.get("/api/v1/backup", headers=headers)
        self.assertEqual(backup.status_code, 200)
        self.assertIn("customers", backup.get_json())

    def test_change_password_uses_token_identity(self) -> None:
        headers = self._auth_headers("admin", "admin123")
        # Attempt to spoof username="staff" in body while authenticated as "admin"
        resp = self.client.post(
            "/api/v1/auth/change-password",
            headers=headers,
            json={
                "username": "staff",
                "current_password": "admin123",
                "new_password": "newpass123",
            },
        )
        self.assertEqual(resp.status_code, 200)

        # Admin password should now be updated, while staff password remains unchanged
        self.assertEqual(
            self.client.post(
                "/api/v1/auth/login", json={"username": "admin", "password": "newpass123"}
            ).status_code,
            200,
        )
        self.assertEqual(
            self.client.post(
                "/api/v1/auth/login", json={"username": "staff", "password": "staff123"}
            ).status_code,
            200,
        )

    def test_shop_fabric_deducts_stock_and_customer_fabric_does_not(self) -> None:
        headers = self._auth_headers()

        # Customer Fabric order -> stock remains 20.0
        cust_order = self.client.post(
            "/api/v1/orders",
            headers=headers,
            json={
                "customer_id": self.customer_id,
                "garment_type": "Shirt",
                "fabric_source": "Customer Fabric",
                "total_amount": 2500,
                "advance_payment": 1000,
            },
        )
        self.assertEqual(cust_order.status_code, 201)
        self.assertEqual(cust_order.get_json()["remaining_amount"], 1500.0)
        fab_after_cust = self.client.get(f"/api/v1/fabrics/{self.fabric_id}", headers=headers)
        self.assertEqual(fab_after_cust.get_json()["quantity_meters"], 20.0)

        # Shop Fabric order (3.5m) -> stock drops to 16.5
        shop_order = self.client.post(
            "/api/v1/orders",
            headers=headers,
            json={
                "customer_id": self.customer_id,
                "garment_type": "Suit",
                "fabric_source": "Shop Fabric",
                "fabric_id": self.fabric_id,
                "fabric_meters_used": 3.5,
                "total_amount": 10000,
                "advance_payment": 4000,
            },
        )
        self.assertEqual(shop_order.status_code, 201)
        self.assertEqual(shop_order.get_json()["remaining_amount"], 6000.0)
        fab_after_shop = self.client.get(f"/api/v1/fabrics/{self.fabric_id}", headers=headers)
        self.assertEqual(fab_after_shop.get_json()["quantity_meters"], 16.5)

    def test_invalid_and_negative_numeric_inputs_return_400(self) -> None:
        headers = self._auth_headers()

        bad_fabric = self.client.post(
            "/api/v1/fabrics",
            headers=headers,
            json={"name": "Silk", "color": "Gold", "quantity_meters": -5, "unit_price": "abc"},
        )
        self.assertEqual(bad_fabric.status_code, 400)

        bad_emp = self.client.post(
            "/api/v1/employees",
            headers=headers,
            json={"name": "Salim", "phone": "9999999999", "role": "Cutter", "salary": -100},
        )
        self.assertEqual(bad_emp.status_code, 400)

        bad_order = self.client.post(
            "/api/v1/orders",
            headers=headers,
            json={
                "customer_id": self.customer_id,
                "garment_type": "Suit",
                "fabric_source": "Customer Fabric",
                "total_amount": "not-a-number",
            },
        )
        self.assertEqual(bad_order.status_code, 400)

    def test_unknown_api_route_returns_json_404(self) -> None:
        headers = self._auth_headers()
        for method in ("GET", "POST"):
            resp = self.client.open("/api/v1/does-not-exist", method=method, headers=headers)
            self.assertEqual(resp.status_code, 404)
            self.assertEqual(resp.get_json(), {"error": "Not found"})

    def test_multi_item_order_calculates_total_and_deducts_multiple_fabrics(self) -> None:
        headers = self._auth_headers()
        fab2_resp = self.client.post(
            "/api/v1/fabrics",
            headers=headers,
            json={"name": "Silk Brocade", "color": "Gold", "quantity_meters": 15.0, "unit_price": 2000},
        )
        self.assertEqual(fab2_resp.status_code, 201)
        fab2_id = fab2_resp.get_json()["id"]

        order_resp = self.client.post(
            "/api/v1/orders",
            headers=headers,
            json={
                "customer_id": self.customer_id,
                "advance_payment": 5000,
                "items": [
                    {
                        "garment_type": "Sherwani",
                        "fabric_source": "Shop Fabric",
                        "fabric_id": fab2_id,
                        "fabric_meters_used": 4.0,
                        "item_price": 15000,
                    },
                    {
                        "garment_type": "Kurta",
                        "fabric_source": "Shop Fabric",
                        "fabric_id": self.fabric_id,
                        "fabric_meters_used": 2.5,
                        "item_price": 4000,
                    },
                    {
                        "garment_type": "Trouser",
                        "fabric_source": "Customer Fabric",
                        "item_price": 2000,
                    },
                ],
            },
        )
        self.assertEqual(order_resp.status_code, 201)
        data = order_resp.get_json()
        self.assertEqual(data["garment_type"], "Sherwani + 2 more")
        self.assertEqual(data["total_amount"], 21000.0)
        self.assertEqual(data["remaining_amount"], 16000.0)
        self.assertEqual(len(data["items"]), 3)

        fab1 = self.client.get(f"/api/v1/fabrics/{self.fabric_id}", headers=headers).get_json()
        fab2 = self.client.get(f"/api/v1/fabrics/{fab2_id}", headers=headers).get_json()
        self.assertEqual(fab1["quantity_meters"], 17.5)
        self.assertEqual(fab2["quantity_meters"], 11.0)

    def test_restore_rejects_non_sqlite_file_with_400(self) -> None:
        tmp_fd, tmp_db = tempfile.mkstemp(suffix=".db")
        os.close(tmp_fd)
        try:
            file_app = create_app(
                {
                    "TESTING": True,
                    "SQLALCHEMY_DATABASE_URI": f"sqlite:///{tmp_db.replace(os.sep, '/')}",
                    "SECRET_KEY": "test-secret-key",
                }
            )
            with file_app.app_context():
                db.create_all()
                u = User(username="admin", role="owner")
                u.set_password("admin123")
                db.session.add(u)
                db.session.commit()

            client = file_app.test_client()
            login = client.post(
                "/api/v1/auth/login", json={"username": "admin", "password": "admin123"}
            )
            headers = {"Authorization": f"Bearer {login.get_json()['token']}"}

            resp = client.post(
                "/api/v1/restore",
                headers=headers,
                data={"file": (io.BytesIO(b"not-a-sqlite-file"), "bad.db")},
                content_type="multipart/form-data",
            )
            self.assertEqual(resp.status_code, 400)
            self.assertIn("not a valid SQLite database", resp.get_json()["error"])
        finally:
            with file_app.app_context():
                db.session.remove()
                db.engine.dispose()
            if os.path.exists(tmp_db):
                os.remove(tmp_db)

    def test_order_item_persists_style_specs(self):
        headers = self._auth_headers()
        cust = self.client.post(
            "/api/v1/customers",
            headers=headers,
            json={"name": "Style Client", "phone": "+919800001111"},
        ).get_json()

        order_resp = self.client.post(
            "/api/v1/orders",
            headers=headers,
            json={
                "customer_id": cust["id"],
                "items": [
                    {
                        "garment_type": "Suit",
                        "fabric_source": "Customer Fabric",
                        "item_price": 14000,
                        "style_specs": {"lapel": "Peak", "vent": "Double", "cuff": "French"},
                    }
                ],
            },
        )
        self.assertEqual(order_resp.status_code, 201)
        created = order_resp.get_json()
        self.assertEqual(
            created["items"][0]["style_specs"],
            {"lapel": "Peak", "vent": "Double", "cuff": "French"},
        )

        fetched = self.client.get(f"/api/v1/orders/{created['id']}", headers=headers).get_json()
        self.assertEqual(
            fetched["items"][0]["style_specs"],
            {"lapel": "Peak", "vent": "Double", "cuff": "French"},
        )

    def test_partial_order_put_preserves_items_and_stock(self):
        headers = self._auth_headers()
        cust = self.client.post(
            "/api/v1/customers",
            headers=headers,
            json={"name": "Quick Edit Client", "phone": "+919800002222"},
        ).get_json()
        fab = self.client.post(
            "/api/v1/fabrics",
            headers=headers,
            json={"name": "Merino Twill", "color": "Charcoal", "quantity_meters": 20.0, "unit_price": 1200},
        ).get_json()

        order = self.client.post(
            "/api/v1/orders",
            headers=headers,
            json={
                "customer_id": cust["id"],
                "advance_payment": 2000,
                "items": [
                    {
                        "garment_type": "Suit",
                        "fabric_source": "Shop Fabric",
                        "fabric_id": fab["id"],
                        "fabric_meters_used": 3.5,
                        "item_price": 10000,
                    }
                ],
            },
        ).get_json()
        self.assertEqual(
            self.client.get(f"/api/v1/fabrics/{fab['id']}", headers=headers).get_json()["quantity_meters"],
            16.5,
        )

        # Partial PUT: delivery_date + advance_payment only
        updated = self.client.put(
            f"/api/v1/orders/{order['id']}",
            headers=headers,
            json={"delivery_date": "2026-12-30", "advance_payment": 4500},
        )
        self.assertEqual(updated.status_code, 200)
        up_data = updated.get_json()
        self.assertEqual(up_data["delivery_date"], "2026-12-30")
        self.assertEqual(up_data["advance_payment"], 4500)
        self.assertEqual(up_data["remaining_amount"], 5500)
        self.assertEqual(len(up_data["items"]), 1)
        # Stock must NOT be double-deducted
        self.assertEqual(
            self.client.get(f"/api/v1/fabrics/{fab['id']}", headers=headers).get_json()["quantity_meters"],
            16.5,
        )

    def test_edit_order_shop_fabric_meters_adjusts_delta(self):
        headers = self._auth_headers()
        cust = self.client.post(
            "/api/v1/customers",
            headers=headers,
            json={"name": "Delta Client", "phone": "+919800003333"},
        ).get_json()
        fab = self.client.post(
            "/api/v1/fabrics",
            headers=headers,
            json={"name": "Linen Roll", "color": "Ivory", "quantity_meters": 15.0, "unit_price": 900},
        ).get_json()

        order = self.client.post(
            "/api/v1/orders",
            headers=headers,
            json={
                "customer_id": cust["id"],
                "items": [
                    {
                        "garment_type": "Shirt",
                        "fabric_source": "Shop Fabric",
                        "fabric_id": fab["id"],
                        "fabric_meters_used": 2.0,
                        "item_price": 2500,
                    }
                ],
            },
        ).get_json()

        # Update items to use 3.5m instead of 2.0m -> net stock should be 15.0 - 3.5 = 11.5
        resp = self.client.put(
            f"/api/v1/orders/{order['id']}",
            headers=headers,
            json={
                "items": [
                    {
                        "garment_type": "Shirt",
                        "fabric_source": "Shop Fabric",
                        "fabric_id": fab["id"],
                        "fabric_meters_used": 3.5,
                        "item_price": 2500,
                    }
                ]
            },
        )
        self.assertEqual(resp.status_code, 200)
        self.assertEqual(
            self.client.get(f"/api/v1/fabrics/{fab['id']}", headers=headers).get_json()["quantity_meters"],
            11.5,
        )

    def test_delete_linked_customer_or_fabric_returns_409(self):
        headers = self._auth_headers()
        cust = self.client.post(
            "/api/v1/customers",
            headers=headers,
            json={"name": "Linked Client", "phone": "+919800004444"},
        ).get_json()
        fab = self.client.post(
            "/api/v1/fabrics",
            headers=headers,
            json={"name": "Linked Wool", "color": "Black", "quantity_meters": 10.0, "unit_price": 1500},
        ).get_json()
        self.client.post(
            "/api/v1/orders",
            headers=headers,
            json={
                "customer_id": cust["id"],
                "items": [
                    {
                        "garment_type": "Suit",
                        "fabric_source": "Shop Fabric",
                        "fabric_id": fab["id"],
                        "fabric_meters_used": 3.0,
                        "item_price": 11000,
                    }
                ],
            },
        )

        del_cust = self.client.delete(f"/api/v1/customers/{cust['id']}", headers=headers)
        self.assertEqual(del_cust.status_code, 409)
        self.assertIn("existing orders", del_cust.get_json()["error"])

        del_fab = self.client.delete(f"/api/v1/fabrics/{fab['id']}", headers=headers)
        self.assertEqual(del_fab.status_code, 409)
        self.assertIn("active orders", del_fab.get_json()["error"])

    def test_login_with_malformed_or_non_dict_body_returns_400(self):
        resp_list = self.client.post("/api/v1/auth/login", json=["not", "a", "dict"])
        self.assertEqual(resp_list.status_code, 400)
        resp_empty = self.client.post("/api/v1/auth/login", data="not-json", content_type="application/json")
        self.assertEqual(resp_empty.status_code, 400)

    def test_restore_valid_sqlite_backup_succeeds_and_runs_migrations(self):
        import sqlite3
        from app import create_app
        from models import User, db

        fd_live, live_db = tempfile.mkstemp(suffix=".db")
        os.close(fd_live)
        fd_bak, bak_db = tempfile.mkstemp(suffix=".db")
        os.close(fd_bak)

        try:
            # Create minimal legacy backup DB missing new columns
            conn = sqlite3.connect(bak_db)
            conn.execute("CREATE TABLE users (id INTEGER PRIMARY KEY, username TEXT, password_hash TEXT, role TEXT)")
            conn.execute("CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT, phone TEXT)")
            conn.execute("CREATE TABLE orders (id INTEGER PRIMARY KEY, order_number TEXT, customer_id INTEGER)")
            conn.execute("CREATE TABLE order_items (id INTEGER PRIMARY KEY, order_id INTEGER, garment_type TEXT)")
            conn.execute("CREATE TABLE fabrics (id INTEGER PRIMARY KEY, name TEXT, color TEXT)")
            conn.execute("CREATE TABLE activity_logs (id INTEGER PRIMARY KEY, message TEXT, type TEXT, created_at TEXT)")
            conn.commit()
            conn.close()

            file_app = create_app(
                {
                    "TESTING": True,
                    "SQLALCHEMY_DATABASE_URI": f"sqlite:///{live_db.replace(os.sep, '/')}",
                    "SECRET_KEY": "test-secret-key",
                }
            )
            with file_app.app_context():
                db.create_all()
                u = User(username="admin", role="owner")
                u.set_password("admin123")
                db.session.add(u)
                db.session.commit()

            client = file_app.test_client()
            login = client.post("/api/v1/auth/login", json={"username": "admin", "password": "admin123"})
            headers = {"Authorization": f"Bearer {login.get_json()['token']}"}

            with open(bak_db, "rb") as f:
                resp = client.post(
                    "/api/v1/restore",
                    headers=headers,
                    data={"file": (io.BytesIO(f.read()), "legacy_backup.db")},
                    content_type="multipart/form-data",
                )
            self.assertEqual(resp.status_code, 200)

            # Verify migrations added new columns to restored DB
            conn2 = sqlite3.connect(live_db)
            oi_cols = [r[1] for r in conn2.execute("PRAGMA table_info(order_items)").fetchall()]
            fab_cols = [r[1] for r in conn2.execute("PRAGMA table_info(fabrics)").fetchall()]
            conn2.close()
            self.assertIn("style_specs_json", oi_cols)
            self.assertIn("swatch_hex", fab_cols)
            self.assertIn("weave_pattern", fab_cols)
        finally:
            with file_app.app_context():
                db.session.remove()
                db.engine.dispose()
            for p in (live_db, bak_db, live_db.replace(os.path.basename(live_db), "darzidesk.pre_restore.bak")):
                if os.path.exists(p):
                    os.remove(p)


if __name__ == "__main__":
    unittest.main()
