# API Contract

> **Purpose:** Exact HTTP contract between the React frontend (`frontend/src/api/client.js`) and Flask backend (`backend/routes/`).
> **Owner:** `backend-dev`

## 1. Base URL & Conventions

- **Base URL:** `http://127.0.0.1:5000/api/v1` (or `http://localhost:5000/api/v1` in Vite dev mode)
- **Health Endpoint:** `GET /health` → `200 OK` `{"service": "DarziDesk API", "status": "healthy"}`
- **Content Type:** `application/json`

## 2. Endpoints (`/api/v1/*`)

### Auth (`backend/routes/auth.py`)
- `POST /api/v1/auth/login` — Validates `username` + `password` against `User.password_hash`, returns `{"message", "token", "user"}` (`itsdangerous.URLSafeTimedSerializer`).
- `POST /api/v1/auth/change-password` — Validates `username`, `current_password`, `new_password` (min 6 chars), updates `User.password_hash`.

### Store Profile (`backend/routes/store_profile.py`)
- `GET /api/v1/store-profile` — Returns singleton `StoreProfile` (auto-creates `"Royal Men's Tailor"` if absent).
- `PUT /api/v1/store-profile` — Updates `shop_name`, `owner_name`, `phone`, `email`, `address`, `logo_url`.

### Customers (`backend/routes/customers.py`)
- `GET /api/v1/customers` (`?include_details=true`) — Lists customers.
- `GET /api/v1/customers/<id>` — Returns customer with nested `measurements` and `orders`.
- `POST /api/v1/customers`, `PUT /api/v1/customers/<id>`, `DELETE /api/v1/customers/<id>`.

### Measurements (`backend/routes/measurements.py`)
- `GET /api/v1/measurements` (`?customer_id=...&garment_type=...`), `GET /api/v1/measurements/<id>`.
- `POST /api/v1/measurements`, `PUT /api/v1/measurements/<id>`, `DELETE /api/v1/measurements/<id>`.
- Validates `garment_type` in `("Shirt", "Suit", "Blazer", "Kurta", "Sherwani")` and `data_json` is a JSON object.

### Fabrics & Inventory (`backend/routes/fabrics.py`)
- `GET /api/v1/fabrics`, `GET /api/v1/fabrics/<id>`, `POST /api/v1/fabrics`, `PUT /api/v1/fabrics/<id>`, `DELETE /api/v1/fabrics/<id>`.
- Supports `swatch_hex`, `weave_pattern` (`Plain`, `Twill`, `Herringbone`, `Brocade`, `Linen`, `Tweed`), and optional `image_url` (base64 data URL).

### Employees (`backend/routes/employees.py`)
- `GET /api/v1/employees`, `GET /api/v1/employees/<id>`, `POST /api/v1/employees`, `PUT /api/v1/employees/<id>`, `DELETE /api/v1/employees/<id>`.

### Orders (`backend/routes/orders.py`)
- `GET /api/v1/orders` (`?status=...`), `GET /api/v1/orders/<id>`, `POST /api/v1/orders`, `PUT /api/v1/orders/<id>`, `DELETE /api/v1/orders/<id>`.
- `PATCH /api/v1/orders/<id>/status` — Advances/updates workflow status (`New`, `Measurements`, `Cutting`, `Stitching`, `Quality Check`, `Ready`, `Delivered`).
- **Multi-Item Payload (`items`):** Accepts an `items` array of `{garment_type, fabric_source, fabric_id, fabric_meters_used, measurement_id, item_price, notes, style_specs}` (with legacy single-garment fallback). `style_specs` is stored as `OrderItem.style_specs_json`.
- **Business Rules:**
  1. `Shop Fabric` deducts `fabric_meters_used` from `Fabric.quantity_meters` per item; `Customer Fabric` leaves inventory unchanged.
  2. `total_amount` auto-sums `item_price` across items; `remaining_amount = round(total_amount - advance_payment, 2)`.
  3. Transitioning to `Ready` writes a notification entry to `ActivityLog`.

### Dashboard, Reports, Search, Backup & Restore (`backend/routes/dashboard.py`)
- `GET /api/v1/dashboard/summary` — Returns `kpis`, `revenue_overview`, `order_status_breakdown`, `recent_orders`, `recent_activity`, `ready_for_pickup` (includes `customer_phone` and `order_number`).
- `GET /api/v1/reports` — Returns `revenue`, `inventory`, `orders`, and `employee_performance`.
- `GET /api/v1/search?q=...` — Searches across `customers`, `orders`, and `fabrics`.
- `GET /api/v1/backup` — Returns JSON dump by default, or sends `darzidesk_backup.db` when `?format=db`.
- `POST /api/v1/restore` — Protected multipart `.db` upload; validates `SQLite format 3\x00` header and required tables (`users`, `orders`, `customers`), backs up live DB to `darzidesk.pre_restore.bak`, and swaps in the uploaded database.

## 3. Error Handling

| Status Code | Meaning | Standard Error Shape |
| :---: | --- | --- |
| `400` | Validation or stock check failed | `{"error": "<message>"}` |
| `401` | Invalid credentials | `{"error": "<message>"}` |
| `404` | Resource not found | `{"error": "<message>"}` |
