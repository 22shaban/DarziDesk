# Zero-Cost Policy

DevForge AI operates on a strict **zero-spending-by-default** principle. Every tool, model, and service choice must respect this policy.

## 1. Core Rule: No Spending Without Explicit Approval

- **Zero Paid Services by Default:** Agents must not recommend, configure, or depend on paid APIs, paid subscriptions, paid plugins, or paid hosting.
- **Explicit Approval Required:** If a task genuinely cannot be completed without a paid resource, the agent must stop, explain why, state the expected cost, and wait for explicit human approval before proceeding.
- **No Hidden Billing Traps:** Avoid services that require a credit card for a "free trial" or automatically convert to paid billing when a limit is exceeded.

## 2. Preferred Resource Hierarchy

When selecting tools, models, or infrastructure, follow this order of preference:

1. **Local and Open-Source Tools:** Standard local utilities, open-source software, and local AI models that run on the user's machine at zero cost.
2. **Genuinely Free Tiers:** Free plans from reputable providers that do not require payment details and have clear, predictable limits.
3. **Paid Options (Only with Approval):** Considered only when free and local options cannot meet a specific requirement and the user explicitly approves.

## 3. Cost-Conscious Design

- **Lightweight Footprint:** Keep projects small and dependency-light so they run comfortably on standard student hardware.
- **Avoid Vendor Lock-In:** Design workflows and project structures using open formats (such as Markdown, JSON, and standard source files) so the project can move freely between free tools and platforms.
- **Respect Free-Tier Limits:** Keep prompts, automation, and resource usage efficient so free quotas are not wasted.
