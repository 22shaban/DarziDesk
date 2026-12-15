# Quality & Security Review Report

> **Review Mode:** `Standalone Self-Review (No Tool Isolation)` *(per `core/workflow.md` Section 6 — the same agent performed implementation and re-verification without separate tool-isolated reviewer execution)*
> **Scope:** `backend/`, `desktop.py`, `scripts/build-exe.ps1`, and `frontend/src/api/client.js`
> **Date:** 2026-12-16
> **Verdict:** **PASS** — All 8 findings from the initial audit have been remediated and verified post-edit.

---

## 1. Remediation Summary (All 8 Findings Resolved)

1. **Enforced Auth on `/api/v1/*` (`backend/routes/__init__.py`):** Added `@app.before_request` Bearer token verification (`URLSafeTimedSerializer` with 7-day `max_age`) for all `/api/v1/*` routes except `POST /api/v1/auth/login` and `OPTIONS`. Added `401` auto-redirect in `frontend/src/api/client.js`.
2. **Safe Localhost Defaults (`backend/config/settings.py`, `backend/.env.example`):** Defaulted `FLASK_HOST` to `127.0.0.1` and `FLASK_DEBUG` to `false`.
3. **Clean `build-exe.ps1` (`scripts/build-exe.ps1`):** Replaced `--add-data "backend;backend"` with explicit source-only `--add-data` flags (`app.py`, `seed.py`, `config`, `models`, `routes`, `utils`), excluding `.venv/`, `__pycache__/`, and `*.db`.
4. **Numeric Input Validation (`backend/utils/response.py`, `orders.py`, `fabrics.py`, `employees.py`):** Added `parse_non_negative_float` (`try/except (TypeError, ValueError)`, finite check, `>= 0` check, and `advance_payment <= total_amount` check) returning HTTP `400`.
5. **Token-Derived Identity in `change-password` (`backend/routes/auth.py`):** Reads `user_id` from `g.current_user` instead of trusting `username` in the request body.
6. **Auto-Generated Local Secret Key & Backend Tests (`backend/config/settings.py`, `.gitignore`, `backend/tests/test_api.py`):** Generates and persists `backend/.secret_key` (gitignored) when `SECRET_KEY` env var is unset; added 6-test `unittest` suite using in-memory SQLite.
7. **Startup Failure Diagnostic (`desktop.py`):** `_wait_for_server()` returns `bool`; `main()` logs an explicit error to `stderr` and exits with code `1` on 10s timeout.
8. **JSON 404 for Unknown `/api/*` Routes (`backend/app.py`):** Added `@app.errorhandler(404)` and `@app.errorhandler(405)` fallback returning JSON `{"error": "Not found"}, 404` for unmatched `/api/*` paths.

---

## 2. Post-Edit Execution Verification

- **Backend `unittest` Suite:**
  - Command: `.\backend\.venv\Scripts\python.exe -m unittest discover -s backend/tests -v`
  - Result: **PASS** — `Ran 6 tests in 2.684s — OK` (`test_unauthenticated_api_requests_return_401_and_health_is_public`, `test_authenticated_crud_and_backup`, `test_change_password_uses_token_identity`, `test_shop_fabric_deducts_stock_and_customer_fabric_does_not`, `test_invalid_and_negative_numeric_inputs_return_400`, `test_unknown_api_route_returns_json_404`).
- **Frontend Lint & Build:**
  - Command: `cd frontend; npm run lint; npm run build`
  - Result: **PASS** — `oxlint` exited `0`; `vite build` succeeded (`dist/index.html` + assets).
- **Playwright MCP Smoke Test (`http://127.0.0.1:5000`):**
  - Verified stale-token `401` redirect to `/login`, login with `admin`/`admin123`, Dashboard Order Quick-View Drawer (`ORD-101`), and authenticated `Download darzidesk.db` in Settings → Backup & Restore (`darzidesk_backup.db` downloaded, `0` console errors, `0` warnings).
