# Technical Decisions Log

> **Purpose:** Record important technical choices, why they were made, and what alternatives were rejected so future work stays consistent.
> **Exclusive Owner:** `software-architect`

## Decision Log

| ID | Date | Context | Decision | Alternatives Considered | Consequences | Approval Status |
| --- | --- | --- | --- | --- | --- | --- |
| DEC-001 | 2026-12-15 | Preserve v1.0 AWS foundation before local rewrite | Created and pushed branch `DarziDesk1.0` from initial `main` | Overwrite `main` directly | Original AWS/DynamoDB skeleton remains safely preserved | `[x] Approved` |
| DEC-002 | 2026-12-15 | Zero-cost offline persistence | Replaced `boto3`/DynamoDB with Flask-SQLAlchemy + local SQLite (`backend/darzidesk.db`) | PostgreSQL or DynamoDB Local | Single-file DB, zero external services, instant local backup | `[x] Approved` |
| DEC-003 | 2026-12-15 | Native Windows desktop UX without separate browser/Node server | Packaged with PyWebView (`desktop.py`) and Flask serving `frontend/dist` | Electron or manual browser-only launch | Lightweight native `1440x900` window; optional `.exe` via PyInstaller | `[x] Approved` |
| DEC-004 | 2026-12-16 | Replace generic Bootstrap SaaS look with high-contrast editorial workspace | Removed Bootstrap 5 & `react-icons`; adopted Tailwind CSS v4, Lucide, Framer Motion, Off-White (`#F6F5F1`) / AMOLED (`#000000`) theme | Keeping Bootstrap 5 cards | Full layout control, smaller CSS bundle, crisp `1px` hairlines | `[x] Approved` |
| DEC-005 | 2026-12-16 | Eliminate generic left sidebar & centered modals | Replaced left sidebar with `56px` horizontal TopNavbar (`01`–`06`), asymmetric 60/40 + 65/35 Dashboard, and `480px` right slide-over drawers | Collapsible left sidebar + centered modals | 100% horizontal canvas, keyboard-first (`1`–`5`, `N`, `⌘K`), faster order scanning | `[x] Approved` |
