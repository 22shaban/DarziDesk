# Product Requirements Document (PRD)

> **Purpose:** Define what DarziDesk 2.0 is, who it is for, and what is excluded so the local-first desktop app stays focused and reliable.
> **Owner:** `product-analyst`

## 1. Problem & Target Users

- **Problem Statement:** Men's tailoring shops struggle with paper ledgers for tracking orders, garment measurements, shop fabric stock deductions, and ready-for-pickup notifications without paying for cloud SaaS or managing AWS infrastructure.
- **Target Users:** Solo tailoring shop owners and master tailors operating on a local Windows desktop.
- **Proposed Solution:** A 100% local-first desktop application powered by Flask + SQLite (`darzidesk.db`) and a React + Tailwind v4 frontend, packaged as a native PyWebView desktop window (`desktop.py`) with zero cloud or AWS dependencies.

## 2. MVP Scope (Must-Haves Only)

1. **9 Core Views**: Overview (`Dashboard`), `Orders` (multi-item 7-step workflow + Bespoke Style Pickers), `Customers` (Showroom Fitting Cards + 1-click `Repeat Last Fit →`), `Measurements` (Interactive Measurement Blueprints for Shirt, Suit, Blazer, Kurta, Sherwani, Trouser, Waistcoat), `Inventory` (Visual Fabric Swatch Gallery with weave textures & low-stock alerts), `Employees` (assigned orders), `Invoices` (`A4 Boutique`, `A5 Compact`, `80mm Thermal`, and price-free `Karigar Job Slip`), `Reports` (CSV export), and `Settings` (Store Profile, Password, SQLite Backup & Safe Restore).
2. **Zero-API WhatsApp Pickup Workflow**: One-click `wa.me` pre-filled pickup notifications for orders in `Ready` status.
3. **Native Desktop Packaging**: PyWebView launcher (`scripts/start-desktop.ps1`) and optional standalone `.exe` builder (`scripts/build-exe.ps1`).

## 3. User Stories & Acceptance Criteria

| ID | User Story | Acceptance Criteria (How to Test) |
| --- | --- | --- |
| US-1 | As a shop owner, I want Shop Fabric orders to automatically deduct meters from inventory so stock stays accurate. | Creating an order with `Shop Fabric` and `3.5m` reduces `Fabric.quantity_meters` by `3.5`; `Customer Fabric` leaves stock unchanged. |
| US-2 | As a shop owner, I want to advance orders through 7 stages and notify customers via WhatsApp when `Ready`. | Clicking `Advance` updates status via `PATCH /api/v1/orders/<id>/status`; `Ready` orders appear in Ready for Pickup with a valid `https://wa.me/...` link. |
| US-3 | As a shop owner, I want to run DarziDesk offline as a native Windows desktop window without managing servers. | Running `.\scripts\start-desktop.ps1` auto-seeds `darzidesk.db`, starts Flask on `127.0.0.1:5000`, and opens the `1440x900` PyWebView window. |

## 4. Non-Functional Constraints

- **Cost:** Zero-cost (100% local open-source stack: Python, Flask, SQLite, React, Vite, Tailwind CSS v4, PyWebView).
- **Environment:** Runs locally on Windows (and macOS/Linux in browser dev mode); works completely offline.

## 5. Out of Scope (Not Building Now)

- Cloud hosting, AWS DynamoDB, Amazon SES, or multi-tenant SaaS accounts (legacy v1.0 AWS foundation is preserved on branch `DarziDesk1.0`).
- Customer login portal, online payment gateways, GST tax invoicing, attendance/payroll modules, or delivery tracking.

## 6. Gate 1 Approval

- **Status:** `[x] Approved`
- **Approved By:** Shaban (DarziDesk 2.0)
