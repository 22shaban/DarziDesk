# System Architecture

> **Purpose:** Document the local-first technical architecture of DarziDesk 2.0.
> **Owner:** `software-architect`

## 1. Key Technical Requirements

- 100% local execution on Windows (zero cloud/AWS runtime dependencies).
- Single-file SQLite relational persistence (`backend/darzidesk.db`) with one-click backup download.
- Native desktop window delivery via PyWebView (`desktop.py`) serving the built Vite SPA (`frontend/dist`) directly from Flask on `127.0.0.1:5000`.

## 2. Technology Choices & Cost Classification

| Layer | Choice | Cost Category | Why Chosen |
| --- | --- | --- | --- |
| Frontend | React 19 + Vite 8 + Tailwind CSS v4 + Lucide + Framer Motion + Recharts | Local and Open-Source Tools | Fast SPA build, utility-first editorial styling, zero Bootstrap overhead |
| Backend | Python + Flask 3.1 + Flask-SQLAlchemy 3.1 + Flask-Cors + Werkzeug | Local and Open-Source Tools | Lightweight REST API, serves `frontend/dist` SPA in desktop mode |
| Storage | SQLite (`backend/darzidesk.db`) | Local and Open-Source Tools | Zero-config single-file relational database |
| Desktop Shell | PyWebView (`desktop.py`) + optional PyInstaller (`scripts/build-exe.ps1`) | Local and Open-Source Tools | Native `1440x900` Windows EdgeWebView2 window without Node at runtime |

## 3. Repository Structure

```text
DarziDesk2.0/
├── .ai/                 # DevForge-AI project memory & review reports
├── .agents/             # DevForge-AI rules, skills, and agent registry
├── agents/              # DevForge-AI role definitions
├── core/                # DevForge-AI operating rules & zero-cost policy
├── backend/
│   ├── app.py           # Flask app factory, CORS, SQLite init, SPA static serving
│   ├── seed.py          # Idempotent + --reset database seeder (6-month history)
│   ├── config/settings.py
│   ├── models/models.py # 8 SQLAlchemy models
│   ├── routes/          # Modular /api/v1 blueprints
│   └── utils/response.py
├── frontend/
│   ├── index.html       # Cormorant Garamond, Plus Jakarta Sans, JetBrains Mono
│   ├── vite.config.js   # @tailwindcss/vite
│   └── src/
│       ├── api/client.js
│       ├── components/  # TopNavbar, ui/Modal (slide-over drawer), ui/StatusBadge
│       ├── context/ThemeContext.jsx
│       ├── layouts/AppLayout.jsx
│       └── pages/       # 9 operational views + LoginPage
├── scripts/
│   ├── start-desktop.ps1
│   ├── start-local.ps1
│   └── build-exe.ps1
├── desktop.py           # PyWebView native desktop launcher
└── docker-compose.yml
```

## 4. Relational Data Model (`backend/models/models.py`)

9 SQLAlchemy tables: `users`, `store_profiles`, `customers`, `measurements`, `fabrics`, `employees`, `orders`, `order_items`, `activity_logs`.

## 5. Gate 2 Approval

- **Status:** `[x] Approved`
- **Approved By:** Shaban (DarziDesk 2.0)
