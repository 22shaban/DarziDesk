---
name: product-requirements
description: Turns project ideas into clear, minimal, testable requirements and MVP scope without feature bloat.
---

# Product Requirements

## Purpose and Scope

Convert a rough idea into a clear, realistic set of requirements before any architecture or code is written. Keep the scope small enough for a student or solo builder to finish and test cleanly.

Follow `core/operating-rules.md` (anti-overengineering) and `core/workflow.md` as the baseline.

## When to Activate

- Starting a new project, feature, or phase from a high-level goal.
- Requirements feel vague, too large, or likely to cause scope creep.

## When Not to Activate

- Fixing a small, well-defined bug or typo.
- Running pure documentation or Git housekeeping tasks.

## Step-by-Step Workflow

1. **Clarify the Core Problem:** State in 1–2 sentences who the user is and what problem this solves.
2. **Define the Minimum Viable Product (MVP):** List only the essential features needed for the first working version.
3. **Separate "Now" vs. "Later":** Explicitly place nice-to-have ideas into an *Out of Scope / Future Ideas* list so they do not bloat the current phase.
4. **Write Acceptance Criteria:** For each MVP feature, write 1–3 simple, testable conditions (e.g., "User can add a task and see it after refreshing").
5. **Confirm Constraints:** Note zero-cost, offline/local, and beginner-usability constraints.
6. **Human Checkpoint:** Ask the user to confirm the MVP scope before moving to architecture or implementation.

## Rules and Constraints

- Follow `core/operating-rules.md` (Section 3: Preventing Overengineering) and `core/zero-cost-policy.md`.
- Never invent extra features the user did not ask for.
- Keep requirements free of specific vendor/framework lock-in unless already chosen.

## Expected Output

- Short problem statement.
- Numbered MVP feature list with testable acceptance criteria.
- Explicit "Out of Scope for Now" list.

## Quality Checklist

- [ ] Can the MVP be built and tested simply without paid services?
- [ ] Does every feature have a clear way to verify it works?
- [ ] Are nice-to-have features separated into "Out of Scope"?
- [ ] Did the user approve the scope before implementation begins?

## Beginner-Friendly Guidance

A good first version does one thing well. Writing down what you are *not* building yet is just as important as writing down what you *are* building—it keeps your project finishable.
