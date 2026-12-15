# Design System & UI Plan

> **Purpose:** Document the live editorial atelier design system implemented in DarziDesk 2.0.
> **Owner:** `ui-ux-designer`

## 1. Visual Direction & Tokens

- **Style & Tone:** High-contrast London/Swiss asymmetric editorial atelier workspace (inspired by Studio Barry / Linear / Raycast), zero left sidebar, zero drop shadows, `0px`–`2px` sharp geometry, and `1px` architectural hairline dividers.
- **Colors:**
  - **Light Mode (Default):** Canvas `#F6F5F1` (Warm Off-White), Surface `#FFFFFF`, Hover `#F0EFE9`, Border `#E4E2DC`, Strong Border `#111111`, Primary Ink `#111111`, Secondary Ink `#666560`.
  - **Dark Mode (True AMOLED):** Canvas `#000000`, Surface `#0A0A0A`, Hover `#111111`, Border `#1F1F1F`, Active Border `#333333`, Primary Ink `#FAFAFA`, Secondary Ink `#8E8E93`, Primary CTA `#FAFAFA` bg / `#000000` text.
  - **Semantic Status Dots:** Sky Blue (`#38BDF8`) for `New`/`Measurements`, Amber (`#F59E0B`) for `Cutting`/`Stitching`, Violet (`#A78BFA`) for `Quality Check`, Emerald (`#10B981`) for `Ready`/`Active`/`In Stock`, Slate (`#94A3B8`) for `Delivered`/`Inactive`, Rose (`#E11D48` / `#F43F5E`) for `Low Stock`/`Overdue`/`Balance Due`.
- **Typography:**
  - Display Headings: `Cormorant Garamond` (tight `-0.025em` tracking).
  - UI & Micro-Labels: `Plus Jakarta Sans` (`11px` uppercase tracked `0.12em`–`0.16em` headers).
  - Data & Figures: `JetBrains Mono` (`tabular-nums`) for all Order IDs, `₹` amounts, stock meters, dates, and measurements.

## 2. Layout & Navigation Architecture

- **Top Architectural Nav (`56px`, sticky):**
  - **Left:** `16px` inline SVG tailor's mark + `DARZIDESK // 02` + dynamic Shop Name.
  - **Center:** `01 Overview`, `02 Orders`, `03 Customers`, `04 Measurements`, `05 Inventory`, `06 More ▾` (`Employees`, `Invoices`, `Reports`, `Settings`, `Logout`) with `2px` bottom ink bar on active route.
  - **Right:** `⌘K` Command Search overlay, Light/Dark theme toggle, Notifications bell, `+ NEW ORDER` (`N` hotkey).
- **Dashboard Asymmetric Bands (separated by `1px dashed` tailor's stitch rule):**
  - **Band 1 (60% / 40%):** Oversized `64px` Monthly Revenue + inline Recharts sparkline | 3 stacked hairline metric rows (`Active Orders`, `Inventory Value`, `Low Stock Alerts`).
  - **Band 2 (65% / 35%):** The Atelier Ledger (clickable order rows with `Due Today`/`Overdue` alerts & 7-segment stage bar) | Pinned Action Rail (`Ready for Pickup` with `WHATSAPP ↗` + `Live Activity`).
- **Slide-Over Drawers (`480px`, `100vh`):** Right-hand Framer Motion drawers (`180ms`) for Order Quick-View, `+ New Order`, Customers, Measurements, Fabrics, and Employees.

## 3. Keyboard Shortcuts

- `1`–`5`: Navigate primary views (`Overview`, `Orders`, `Customers`, `Measurements`, `Inventory`).
- `N`: Open `+ New Order` slide-over drawer.
- `⌘K` / `Ctrl+K`: Open Global Search command palette.
- `Esc`: Close active drawer, dropdown, or command palette.
