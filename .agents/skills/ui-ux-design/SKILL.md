---
name: ui-ux-design
description: Designs simple, accessible, responsive user interfaces and user flows using free, standard web/UI practices before frontend implementation.
---

# UI/UX Design

## Purpose and Scope

Plan clean, easy-to-use layouts, navigation flows, and accessibility basics before writing UI code. Focus on clarity, usability, and zero-cost styling tools.

Follow `core/beginner-protocol.md`, `core/operating-rules.md`, and `core/zero-cost-policy.md` as the baseline.

## When to Activate

- Designing a new page, screen, form, dashboard, or CLI/TUI interaction.
- Reviewing an existing interface that feels confusing, cluttered, or hard to use on mobile/desktop.

## When Not to Activate

- Backend-only tasks, database schemas, or non-visual documentation.

## Step-by-Step Workflow

1. **Map the User Flow:** List the exact steps a user takes from opening the screen to completing their goal (e.g., *Open form → Fill 3 fields → Click Save → See confirmation*).
2. **Define Screen Structure:** Outline the layout in plain text or ASCII wireframe (header, main content, actions, empty/error states).
3. **Plan States:** Explicitly design the **loading**, **empty**, **error**, and **success** states—not just the happy path.
4. **Check Accessibility & Responsiveness:** Ensure readable contrast, keyboard navigation, clear labels on all inputs, and a layout that works on both small and large screens.
5. **Pick Zero-Cost Styling:** Prefer standard CSS or free open-source styling tools; avoid paid UI kits, proprietary icon packs, or heavy animation libraries.

## Rules and Constraints

- Follow `core/operating-rules.md` (keep designs simple; avoid unnecessary visual complexity).
- Follow `core/zero-cost-policy.md` (only free, open-source fonts/icons/libraries).
- Design for clarity first: every button and label should tell the user exactly what it does.

## Expected Output

- Step-by-step user flow.
- Simple text/ASCII layout of key screens or components.
- Notes on empty, loading, error, and accessibility states.

## Quality Checklist

- [ ] Is the main user action obvious within 3 seconds of looking at the screen?
- [ ] Are empty, loading, and error states included?
- [ ] Do all form fields have clear labels and helpful error messages?
- [ ] Are all fonts, icons, and styling tools 100% free and open-source?

## Beginner-Friendly Guidance

Good design is mostly about removing clutter. If a user has to guess what a button does or where to look next, simplify the layout before adding colors or animations.
