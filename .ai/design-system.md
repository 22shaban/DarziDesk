# Design System & UI Plan

> **Purpose:** Document the Soft Neo-Brutalist / Tactile Pastel design system implemented in DarziDesk 2.0.
> **Owner:** `ui-ux-designer`

## 1. Visual Direction & Tokens

- **Style & Tone:** Soft Neo-Brutalist / Tactile Pastel Tailor Shop Workspace — warm cream canvas, `1.5px solid #18181B` crisp borders, rounded `16px` cards and `10px` controls, zero blurry drop shadows, and subtle `2px 2px 0px` tactile offset on primary Butter Yellow actions.
- **Colors:**
  - **Light Mode (Default):** Canvas `#FAF8F2` (Warm Cream), Surface `#FFFFFF`, Warm Tint `#F4F1EA`, Primary Ink & Borders `#18181B`, Muted `#6B6963`.
  - **Dark Mode (AMOLED Toggle):** Canvas `#000000`, Surface `#0E0E10`, Tint `#16161A`, Borders `1.5px solid #3A3A40` (or `#FAFAFA` on active), keeping pastel fills with `#18181B` ink for razor-sharp contrast.
  - **Signature Pastel Fills:** Coral/Peach `#F5B8A8` (Revenue / Stitching / Low Stock), Periwinkle `#B5CBF9` (Active Orders / New / Measurements), Butter Yellow `#F6E266` (Active Nav / Primary CTA / Cutting), Soft Lavender `#D4B5F9` (Inventory / Quality Check), Mint Green `#B7E4C7` (Ready / WhatsApp / In Stock).
- **Typography:**
  - Headings & UI: `Plus Jakarta Sans` (`500`–`800`).
  - Data & Figures: `JetBrains Mono` (`tabular-nums`) for all Order IDs, `₹` amounts, stock meters, measurements, and dates.

## 2. Shell, Dashboard & Grids

- **Left Module Rail (`ModuleRail.jsx`):** Warm Cream `#FAF8F2` with `1.5px solid #18181B` right border; active route highlighted in **Butter Yellow (`#F6E266`)** with `1.5px solid #18181B` border and `2px 2px 0px` offset.
- **Top Bar (`TopBar.jsx`):** Seamless `#FAF8F2` bar with `1.5px solid #18181B` bottom border, `⌘K` Command Palette (`cmdk`), Light/AMOLED Dark toggle, Notifications popover, and tactile Butter Yellow `+ New Order` (`N`) button.
- **Dashboard (`DashboardPage.jsx`):** 4 pastel KPI cards (`#F5B8A8`, `#B5CBF9`, `#D4B5F9`, `#F6E266`) above a 65% / 35% workspace (Priority Orders table with chunky `#18181B` progress bars + Mint Ready-for-Pickup cards + Pipeline & Low Stock bars + Live Activity).
- **TanStack `DataGrid.jsx` & `SplitPaneInspector.jsx`:** `@tanstack/react-table` sorting, filtering, column visibility, bulk row selection on `/orders`, and docked `440px`–`460px` right-hand inspector with `sonner` toasts.

## 3. Keyboard Shortcuts

- `1`–`9`: Navigate modules (`Overview`, `Orders`, `Customers`, `Measurements`, `Fabric Stock`, `Invoices`, `Reports`, `Employees`, `Settings`).
- `N`: Open `+ New Order` slide-over drawer.
- `⌘K` / `Ctrl+K`: Open `cmdk` Command Palette.
- `Esc`: Close active drawer, popover, or command palette.
