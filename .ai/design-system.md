# Design System & UI Plan

> **Purpose:** Document the **Stoqo-Structured Soft Neo-Brutalist** atelier workspace architecture in DarziDesk 2.0.
> **Owner:** `ui-ux-designer`

## 1. Visual Direction & Tokens

- **Style & Tone:** Soft Neo-Brutalist / Tactile Pastel workspace — Warm Cream canvas (`#FAF8F2`), Pure White cards (`#FFFFFF`), Warm Tint secondary surfaces (`#F4F1EA`), crisp `1.5px solid #18181B` borders, `14px`–`16px` card radius, `10px` button/input radius, and tactile `2px 2px 0px #18181B` offset shadows on active nav pills, primary buttons, and spotlight cards.
- **Dark Mode (AMOLED Toggle):** `#000000` canvas, `#0E0E10` cards, `1.5px solid #2E2E34` borders, keeping `#18181B` ink on pastel badges and buttons.
- **Signature Pastels:** Butter Yellow (`#F6E266`), Coral (`#F5B8A8`), Periwinkle (`#B5CBF9`), Lavender (`#D4B5F9`), Mint (`#B7E4C7`).
- **Typography:** `Plus Jakarta Sans` (`500`–`800`) + `JetBrains Mono` (`tabular-nums`) for Order IDs, `₹` amounts, stock meters, measurements, and dates.

## 2. Shell & Page Architecture

- **Left Grouped Sidebar (`Sidebar.jsx`, `230px` fixed):**
  - Brand + Shop Switcher card (`DarziDesk` + dynamic Store Profile + `Local Atelier`).
  - Grouped nav (`OVERVIEW`, `ATELIER`, `CATALOG`, `FINANCE`, `SYSTEM`) with solid `#18181B` pill count badges and Butter Yellow active item.
  - Bottom SQLite status card (`● Local DB Ready`) + Owner profile row & Logout.
- **Top Utility Bar (`TopBar.jsx`, `56px`):** Wide `⌘K` Command Search trigger, `● Local` pill, tailor avatar stack, Light/AMOLED Dark toggle, Notifications bell, and Butter Yellow `+ New Order` CTA.
- **Dashboard (`DashboardPage.jsx`):** Greeting & range controls (`Today | Week | Month`), 4 equal KPI cards (white surface + pastel icon square), 66%/34% workspace (`Revenue trends` Recharts `ComposedChart` + `Recent orders` | Butter Yellow `Atelier Insight · Live` + `Needs attention` + `Top garments`).
- **Orders (`OrdersPage.jsx`):** Header + inline status summary strip + persistent 64%/36% split (`DataGrid` + docked **Order Detail Card** with 7-step vertical timeline, garment items, style specs, billing summary, and customer/tailor mini-rows).
- **Reports (`ReportsPage.jsx`):** Date range selector, 4 KPI cards, 2-column analytics (`ComposedChart` with `Sales | Orders` toggle + `Revenue Share by Garment`), and downloadable **Report Library** CSV table.
- **Bespoke Studio Modules:** Custom `<GarmentIcon />` / `<GarmentChip />` SVGs, interactive `<MeasurementBlueprint />`, `<StylePicker />` mini SVG cards, Visual Fabric **Swatch Gallery**, **Showroom Fitting Cards** (`Repeat Last Fit →`), and **Karigar Job Slip** (price-free cutting ticket).
- **Modals (`Modal.jsx`):** Centered Neo-Brutalist dialogs (`16px` radius, `1.5px solid #18181B`, `4px 4px 0px` offset).

## 3. Keyboard Shortcuts

- `1`–`9`: Navigate modules (`Dashboard`, `Orders`, `Customers`, `Measurements`, `Fabric Stock`, `Invoices`, `Reports`, `Employees`, `Settings`).
- `N`: Open `+ New Order` modal.
- `⌘K` / `Ctrl+K`: Open `cmdk` Command Palette.
- `Esc`: Close active modal, popover, or command palette.
