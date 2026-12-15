---
name: performance-seo
description: Identifies basic speed bottlenecks, asset bloat, and foundational SEO/metadata improvements using free local browser and CLI checks.
---

# Performance & SEO

## Purpose and Scope

Keep applications fast, lightweight on student hardware, and properly structured for search engines and social previews—using only free, local inspection techniques.

Follow `core/operating-rules.md` and `core/zero-cost-policy.md` as the baseline.

## When to Activate

- Reviewing a web app's load speed, bundle size, image sizes, or slow queries/loops.
- Adding or auditing HTML metadata (`<title>`, `<meta description>`, semantic headings, `robots.txt`, `sitemap.xml`).

## When Not to Activate

- Early Phase 1/2 documentation or backend-only scripts where web SEO does not apply (though basic performance still applies to slow code).

## Step-by-Step Workflow

1. **Measure First:** Check actual file sizes, query counts, or local browser DevTools/Lighthouse metrics before optimizing.
2. **Fix Obvious Bottlenecks:**
   - Compress or resize oversized images/assets.
   - Remove unused libraries or redundant network requests.
   - Avoid unnecessary nested loops or repeated database queries.
3. **Check Foundational SEO (Web Apps):**
   - Unique, descriptive `<title>` and `<meta name="description">` per page.
   - One clear `<h1>` and logical heading hierarchy (`h1` → `h2` → `h3`).
   - Descriptive `alt` text on images and clean, readable URLs.
4. **Re-Verify:** Measure again after changes to confirm improvement.

## Rules and Constraints

- Follow `core/operating-rules.md` (do not overengineer complex caching layers before measuring a real bottleneck).
- Follow `core/zero-cost-policy.md` (use free built-in browser DevTools or open-source CLI tools; never require paid SEO/APM subscriptions).

## Expected Output

- Measured bottlenecks or missing SEO elements with exact file paths.
- Simple, high-impact fixes and before/after verification notes.

## Quality Checklist

- [ ] Was a real bottleneck measured before optimizing?
- [ ] Are pages using semantic HTML, `<title>`, meta description, and image `alt` text?
- [ ] Were all checks done with free local tools?
- [ ] Were improvements verified after the final edit?

## Beginner-Friendly Guidance

Fast websites usually come from doing less, not adding complex tools: smaller images, fewer heavy libraries, and clean HTML tags already solve 80% of speed and SEO issues.
