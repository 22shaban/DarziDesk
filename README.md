# DarziDesk 2.0

DarziDesk is a desktop-first Tailor Shop Management System built for men's tailoring businesses, following a Luxury Boutique / Modern SaaS aesthetic (`DESIGN_GUIDELINES.md`).

## Branches

- **`main` (DarziDesk 2.0 — Local SQLite Edition)**: 100% local, zero-cloud-dependency edition powered by Flask + SQLAlchemy + SQLite (`backend/darzidesk.db`) and React + Vite + Bootstrap + Recharts. Includes full CRUD workflows for Orders (7-step status pipeline & automatic Shop Fabric inventory deduction), Customers, Measurements (Shirt, Suit, Blazer, Kurta, Sherwani), Fabric & Inventory, Employees, Printable Invoices, Reports with CSV export, and Settings (Store Profile, Password, SQLite Backup).
- **`DarziDesk1.0` (AWS Foundation Branch)**: Preserves the original v1.0 AWS/DynamoDB architectural foundation (`boto3`, DynamoDB placeholders).

## Launching DarziDesk 2.0

### Desktop App Mode (Recommended — Native Windows Window)

Launches DarziDesk 2.0 as a standalone `1440x900` native desktop window via **PyWebView** (no browser address bar, no Node server needed at runtime):

```powershell
.\scripts\start-desktop.ps1
```

Optional standalone Windows `.exe` build (outputs `dist\DarziDesk.exe`):

```powershell
.\scripts\build-exe.ps1
```

### Dev Mode (Browser + Hot Reload)

```powershell
.\scripts\start-local.ps1
```

This script automatically creates `backend/.venv` (if missing), seeds `backend/darzidesk.db` (if missing), installs frontend packages (if needed), launches Flask (`http://localhost:5000`) and Vite (`http://localhost:5173`), and opens the app in your default browser.

**Default Local Owner Login:**
- **Username**: `admin`
- **Password**: `admin123`

### Manual 2-Command Startup

1. **Backend (`:5000`)**:
   ```powershell
   python -m venv .venv; .\.venv\Scripts\pip install -r backend\requirements.txt; .\.venv\Scripts\python backend\seed.py; .\.venv\Scripts\python backend\app.py
   ```
2. **Frontend (`:5173`)**:
   ```powershell
   cd frontend; npm install; npm run dev
   ```

## Visual Preview

### Dashboard
![DarziDesk Dashboard](docs/screenshots/dashboard.png)

### Orders & 7-Step Workflow
![DarziDesk Orders](docs/screenshots/orders.png)

### Printable Invoices & Karigar Job Slip
![DarziDesk Invoices](docs/screenshots/invoices.png)

### Interactive Measurement Blueprints
![DarziDesk Measurements](docs/screenshots/measurements.png)

### Visual Fabric Swatch Gallery
![DarziDesk Inventory](docs/screenshots/inventory.png)

## Features

- **Dashboard**: 4 KPIs (Active Orders, Monthly Revenue, Inventory Value, Low Stock Items), Revenue Overview & Order Status charts, Recent Orders, Recent Activity, and Ready for Pickup.
- **Orders**: Filterable order list, New Order modal with Shop Fabric vs. Customer Fabric stock rule, auto-calculated remaining balance, and 7-step status workflow (`New` → `Measurements` → `Cutting` → `Stitching` → `Quality Check` → `Ready` → `Delivered`).
- **Customers & Measurements**: Client directory with preferences/history drawer and garment-specific measurement templates.
- **Fabric & Inventory**: Stock tracking with low-stock alerts and one-click restock.
- **Employees, Invoices, Reports & Settings**: Staff management with assigned orders, `@media print` printable invoices, CSV-exportable reports, store profile customization, password updates, and one-click `darzidesk.db` backup.
