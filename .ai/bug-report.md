# Bug Hunt & Hardening Report

> **Sprint:** Principal Full-Stack Audit & Hardening Pass
> **Owner:** `quality-security-reviewer`

## Confirmed Bugs & Resolution Status

| ID | Severity | Location | Root Cause & Fix | Status |
| --- | --- | --- | --- | --- |
| BUG-01 | **HIGH** | `backend/config/settings.py:10-20`, `desktop.py:15-22` | Frozen `.exe` resolved `BACKEND_DIR` inside `sys._MEIPASS`; moved `DATA_DIR` to `Path(sys.executable).parent / "data"` for `.secret_key` and `darzidesk.db`. | `FIXED` |
| BUG-02 | **HIGH** | `backend/models/migrations.py`, `backend/app.py`, `backend/routes/dashboard.py` | Extracted `ensure_schema_migrations(db)` and called it on startup and immediately after `POST /api/v1/restore`. | `FIXED` |
| BUG-03 | **HIGH** | `backend/routes/customers.py`, `backend/routes/fabrics.py` | Added `409 Conflict` guards preventing deletion of customers with existing orders or fabrics referenced by active orders. | `FIXED` |
| BUG-04 | **HIGH** | `backend/routes/orders.py` | Guarded `_restore_order_stock(order)` in `DELETE /api/v1/orders/<id>` so `Delivered` orders never refund fabric stock. | `FIXED` |
| BUG-05 | **MEDIUM** | `backend/routes/orders.py` | Added uniqueness loop in `_generate_order_number()` to prevent `UNIQUE` constraint collisions after order deletions. | `FIXED` |
| BUG-06 | **MEDIUM** | `backend/utils/response.py` | Hardened `get_json_data()` to return `{}` when JSON body is non-dict (e.g., list/string/null). | `FIXED` |
| BUG-07 | **MEDIUM** | `frontend/src/layouts/AppLayout.jsx`, `frontend/src/pages/OrdersPage.jsx` | Blocked `1`–`9`, `N`, `?`, and `↑`/`↓` hotkeys whenever `[role="dialog"]` or `ShortcutsModal` is open. | `FIXED` |
| BUG-08 | **LOW** | `frontend/src/components/TopNavbar.jsx`, `frontend/src/context/ThemeContext.jsx`, `useTheme.js` | Deleted orphaned `TopNavbar.jsx` and split `useTheme.js` so `npm run lint` outputs 0 errors and 0 warnings. | `FIXED` |
