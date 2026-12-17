# Design System & UI Plan

> **Purpose:** Document the **Stoqo-Structured Soft Neo-Brutalist** atelier workspace architecture in DarziDesk 2.0.
> **Owner:** `ui-ux-designer`

## 1. Visual Direction & 3-Theme System (`<html data-theme="...">`)

Users can switch seamlessly at any time via the **TopBar Theme Switcher** or **Settings → Appearance** (persisted in `localStorage` under `darzidesk_theme_v4`):

1. **`neo-brutal` (Default — Soft Neo-Brutalist / Tactile Pastel):**
   - Warm Cream canvas (`#FAF8F2`), Pure White cards (`#FFFFFF`), Warm Tint (`#F4F1EA`), `1.5px solid #18181B` borders, `2px 2px 0px #18181B` tactile offset shadows, Butter Yellow (`#F6E266`) active nav & primary CTAs, and pastel fills (`#F5B8A8`, `#B5CBF9`, `#D4B5F9`, `#B7E4C7`).
2. **`stoqo` (Clean Minimalist Retail/Atelier):**
   - Soft warm stone canvas (`#F7F7F5`), `#FFFFFF` cards, `#F5F5F3` sidebar with floating pure white active nav pill (`0 1px 3px rgba(0,0,0,0.07)`), `Auto-backup on · Local DB` card (`#EFEFEC`), `1px solid #EAEAE6` hairlines, matte black (`#141414`) pill-shaped (`9999px`) primary buttons, Violet (`#8B5CF6` / `#9333EA`) charts & slim `4px` progress bars, warm sunlit amber gradient `Atelier Insight` card, borderless underlined status strip & stacked 2-line customer cells on `/orders`, and floating matte-black `sonner` toast pills.
3. **`amoled` (True AMOLED Dark Mode):**
   - Pure `#000000` canvas, `#0E0E10` cards, `1.5px solid #27272A` borders, `#FAFAFA` ink, and high-contrast pastel accents.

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

## 3. Keyboard Shortcuts & Motion

- `1`–`9`: Navigate modules (`Dashboard`, `Orders`, `Customers`, `Measurements`, `Fabric Stock`, `Invoices`, `Reports`, `Employees`, `Settings`).
- `N`: Open `+ New Order` modal.
- `⌘K` / `Ctrl+K`: Open `cmdk` Command Palette.
- `↑` / `↓` (on `/orders`): Navigate order rows and update the docked Order Detail Timeline.
- `?`: Open Keyboard Shortcuts cheat-sheet modal (`ShortcutsModal.jsx`).
- `Esc`: Close active modal, popover, or command palette.
- **Motion:** `MotionConfig reducedMotion="user"`, `layoutId` active pills (`sidebar-active-pill`, `orders-status-pill`, `dashboard-range-pill`), `120ms` route fade/slide, and `30ms` stagger on Fabric Swatch cards.
