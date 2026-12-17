# Project Task Board

> **Purpose:** Track active tasks, single file owners, dependencies, and blockers so agents never duplicate or overwrite each other's work.
> **Exclusive Owner:** `orchestrator-pm` *(Only `orchestrator-pm` edits this file.)*

## Status Convention

- `todo` — Not started yet
- `in_progress` — Currently assigned to one active owner
- `blocked` — Waiting on a dependency, error fix, or human approval
- `done` — Completed with observed verification evidence

## Tasks

| Task ID | Description | Owner | Status | Dependencies | Blockers | Next Action |
| --- | --- | --- | --- | --- | --- | --- |
| T-101 | 3-theme parity on Customers, Measurements, Invoices, Employees, Settings | `frontend-dev` | `done` | None | None | Verified across `neo-brutal`, `stoqo`, `amoled` |
| T-102 | Framer Motion `layoutId` pills, route transitions, stagger, and `MotionConfig` | `frontend-dev` | `done` | T-101 | None | Verified `npm run lint` & `npm run build` |
| T-103 | Keyboard-first UX (`↑`/`↓` on `/orders`, inline quick-edit, `?` shortcuts modal) | `frontend-dev` | `done` | T-101 | None | Verified via Playwright MCP |
| T-104 | True AMOLED Dark audit (`#000000`) on SVGs, Blueprints, and Charts | `ui-ux-designer` | `done` | T-101 | None | Verified `dashboard-amoled.png` |
| T-105 | Native Windows desktop polish (`desktop.py`, `darzidesk.ico`, `favicon.svg`, `build-exe.ps1`) | `devops-docs-engineer` | `done` | None | None | Generated `.ico`/`.svg`, splash screen, `--icon` flag |
| T-106 | Verification Gate (9 backend tests, lint/build, Playwright audit, `.ai/review-report.md`, push) | `quality-security-reviewer` | `done` | T-101..T-105 | None | Logged in `.ai/review-report.md` |
