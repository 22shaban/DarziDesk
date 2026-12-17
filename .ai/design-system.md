# Design System & UI Plan

> **Purpose:** Document the high-density Tailor Shop ERP design system implemented in DarziDesk 2.0.
> **Owner:** `ui-ux-designer`

## 1. Visual Direction & Tokens

- **Style & Tone:** High-density, zero-slop Tailor Shop ERP (inspired by ERPNext, Linear, and NetSuite). **3-level elevation only** (`canvas` → `surface` → `popover`), zero decorative drop shadows, zero gradients, zero oversized hero numbers.
- **Colors:**
  - **Off-White Light Mode (Default):** Canvas `#F6F5F1`, Surface `#FFFFFF`, Popover `#FFFFFF`, Hover `#F0EFE9`, Border `#E4E2DC`, Strong Border `#C8C5BC`, Primary Ink `#111111`, Muted `#666560`, Functional Accent `#1D4ED8`.
  - **True AMOLED Dark Mode:** Canvas `#000000`, Surface `#0A0A0A`, Popover `#111111`, Hover `#141414`, Border `#1F1F1F`, Strong Border `#333333`, Primary Ink `#F5F5F5`, Muted `#8E8E93`, Functional Accent `#3B82F6`.
  - **Semantic Status Dots:** Sky (`New`/`Measurements`), Amber (`Cutting`/`Stitching`), Violet (`Quality Check`), Emerald (`Ready`/`Active`/`In Stock`), Slate (`Delivered`/`Inactive`), Rose (`Low Stock`/`Overdue`/`Balance Due`).
- **Typography:**
  - Base UI: `Inter` (`13px` base density, `11px` uppercase tracked table headers).
  - Data & Figures: `JetBrains Mono` (`tabular-nums`) for all Order IDs, `₹` amounts, stock meters, measurements, and dates.

## 2. ERP Shell & Primitives

- **Compact Left Module Rail (`ModuleRail.jsx`, `200px` expanded / `56px` collapsed):**
  - Grouped by domain (`OPERATIONS`, `INVENTORY`, `FINANCE`, `SYSTEM`) covering all 9 routes, plus `SQLite · Local` status dot, collapse toggle, and Logout.
- **44px Top Utility & Breadcrumb Bar (`TopBar.jsx`):**
  - Live module breadcrumb (`Operations / Orders`), `cmdk` Command Palette trigger (`⌘K`), Light/AMOLED Dark toggle, Notifications popover, and `+ New Order` (`N`).
- **`cmdk` Command Palette (`CommandPalette.jsx`):**
  - Fast `Ctrl+K` / `⌘K` module routing, quick actions, and live `/api/v1/search` record lookup.
- **Operational Control Desk (`DashboardPage.jsx`):**
  - `48px` single-line KPI strip + 2-column grid (65% tabbed Priority Work Queue with 36px rows and 1-click stage advance; 35% Ready for Pickup with `WhatsApp ↗`, Low Stock Alerts with `Restock →`, and Live Activity Log).
- **TanStack `DataGrid.jsx` & `SplitPaneInspector.jsx`:**
  - `@tanstack/react-table` with 36px dense rows, sticky headers, click-to-sort columns, column visibility toggle, inline search/filter toolbar, bulk row selection on `/orders` (`Advance Selected`, `Mark Ready`, `Export CSV`), and docked `440px`–`460px` right-hand split-pane inspector.
  - Every table/view implements Loading (`TableSkeleton`), Empty (`EmptyState` with CTA), Error (`ErrorState` with Retry), and explicit `focus-visible`/`active`/`disabled`/`loading` states.
  - Operational toast notifications via `sonner`.

## 3. Keyboard Shortcuts

- `1`–`9`: Navigate ERP modules (`Overview`, `Orders`, `Customers`, `Measurements`, `Fabric Stock`, `Invoices`, `Reports`, `Employees`, `Settings`).
- `N`: Open `+ New Order` slide-over drawer.
- `⌘K` / `Ctrl+K`: Open `cmdk` ERP Command Palette.
- `Esc`: Close active drawer, popover, or command palette.
