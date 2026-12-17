# Design System & UI Plan

> **Purpose:** Document the Asymmetric Soft Neo-Brutalist / Tactile Pastel design system implemented in DarziDesk 2.0.
> **Owner:** `ui-ux-designer`

## 1. Visual Direction & Tokens

- **Style & Tone:** Asymmetric **Soft Neo-Brutalist / Tactile Pastel** Tailor Shop Workspace — 100% horizontal `1440px` canvas (`#FAF8F2`), `1.5px solid #18181B` crisp borders, `16px` rounded cards and `10px` controls, zero blurry drop shadows, and tactile `2px 2px 0px` offset on primary Butter Yellow actions.
- **Colors:**
  - **Light Mode (Default):** Canvas `#FAF8F2` (Warm Cream), Surface `#FFFFFF`, Warm Tint `#F4F1EA`, Primary Ink & Borders `#18181B`, Muted `#6B6963`.
  - **Dark Mode (AMOLED Toggle):** Canvas `#000000`, Surface `#0E0E10`, Tint `#16161A`, Borders `1.5px solid #3A3A40` (or `#FAFAFA` on active), keeping pastel fills with `#18181B` ink for razor-sharp contrast.
  - **Signature Pastel Fills:** Coral/Peach `#F5B8A8` (Monthly Revenue Hero / Stitching / Low Stock), Periwinkle `#B5CBF9` (Active Orders / New / Measurements), Butter Yellow `#F6E266` (Active Nav / Primary CTA / Low Stock Alerts / Cutting), Soft Lavender `#D4B5F9` (Inventory Value / Quality Check), Mint Green `#B7E4C7` (Ready for Pickup / WhatsApp / In Stock).
- **Typography:**
  - Headings & UI: `Plus Jakarta Sans` (`500`–`800`).
  - Data & Figures: `JetBrains Mono` (`tabular-nums`) for all Order IDs, `₹` amounts, stock meters, measurements, and dates.

## 2. Asymmetric Layout & Grids

- **Sticky `60px` Top Architectural Nav (`TopBar.jsx`):**
  - Left: `TailorMark` SVG + `DARZIDESK // 02` + Shop Name pill.
  - Center: `01 Overview`, `02 Orders`, `03 Customers`, `04 Measurements`, `05 Inventory`, `06 More ▾` (`Employees`, `Invoices`, `Reports`, `Settings`, `Logout`). Active link uses Butter Yellow (`#F6E266`) with `1.5px solid #18181B` and `2px 2px 0px` tactile offset.
  - Right: `⌘K` Command Palette (`cmdk`), Light/AMOLED Dark toggle, Notifications bell, and Butter Yellow `+ New Order (N)` button.
- **Dashboard (`DashboardPage.jsx`):**
  - **Band 1 (60% / 40% Tactile Hero):** Coral (`#F5B8A8`) Monthly Revenue (`52px`–`60px` `JetBrains Mono`) + 6-month Recharts sparkline | 3 stacked pastel metric cards (Periwinkle `Active Orders`, Lavender `Inventory Value`, Butter Yellow `Low Stock Alerts` + `Restock →`).
  - **Band 2 (65% / 35% Workspace):** The Atelier Ledger (default `All Recent` tab, `In Production`, `Due Today / Overdue`, chunky `#18181B` progress bars, pastel status pills, 1-click `Advance →`) | Mint `Ready for Pickup` with Butter Yellow `WhatsApp ↗`, `Order Pipeline` progress bars, and `Live Activity`.
- **TanStack `DataGrid.jsx` & `SplitPaneInspector.jsx`:** `@tanstack/react-table` sorting, filtering, column visibility, bulk row selection on `/orders`, and docked `440px`–`460px` right-hand inspector with `sonner` toasts.
- **Bespoke Tailoring Studio Modules:**
  - `GarmentIcons.jsx`: Custom inline SVG garment silhouettes + pastel `<GarmentChip />` badges across Dashboard, Orders, Customers, Measurements, and Invoices.
  - `MeasurementBlueprint.jsx`: Interactive flat-sketch SVG silhouettes with numbered callout pins and two-way input highlighting.
  - `StylePicker.jsx`: Neo-Brutalist mini SVG style cards for Collar, Lapel, Cuff, and Vent specs inside `+ New Order` and Order Inspector.
  - `InventoryPage.jsx`: Default **Swatch Gallery** view with SVG/CSS weave textures (`Plain`, `Twill`, `Herringbone`, `Brocade`, `Linen`, `Tweed`) tinted by `swatch_hex`, or uploaded fabric photos.
  - `CustomersPage.jsx`: Default **Showroom Cards** view with pastel monogram avatars, garment silhouette chips, and 1-click **`Repeat Last Fit →`**.
  - `InvoicesPage.jsx`: 4th **`Karigar Job Slip`** format (zero prices/billing; displays order/due badge, fabric swatch, style specs, `<MeasurementBlueprint />`, dimensions table, and ruled stitching notes).

## 3. Keyboard Shortcuts

- `1`–`9`: Navigate modules (`Overview`, `Orders`, `Customers`, `Measurements`, `Fabric Stock`, `Employees`, `Invoices`, `Reports`, `Settings`).
- `N`: Open `+ New Order` slide-over drawer.
- `⌘K` / `Ctrl+K`: Open `cmdk` Command Palette.
- `Esc`: Close active drawer, popover, or command palette.
