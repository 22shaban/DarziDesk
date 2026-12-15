---
name: architecture-planning
description: Plans minimal, modular folder structures, tech stacks, and component boundaries suited to student hardware and zero-cost constraints.
---

# Architecture Planning

## Purpose and Scope

Design the simplest technical structure that cleanly supports the project's requirements. Prevent premature abstraction, unnecessary microservices, and heavy dependencies.

Follow `core/operating-rules.md`, `core/zero-cost-policy.md`, and `core/workflow.md` as the baseline.

## When to Activate

- Starting a new project or adding a major new module.
- Deciding on folder structure, tech stack, or how components communicate.

## When Not to Activate

- Small, isolated edits within an already established structure.
- Purely cosmetic UI tweaks or typo fixes.

## Step-by-Step Workflow

1. **Review Requirements & Constraints:** Read existing project docs (`README.md`, requirements, and current files) before proposing any structure.
2. **Choose a Simple Tech Stack:** Select familiar, open-source, lightweight tools that run locally on standard student hardware.
3. **Design Folder & Module Boundaries:** Propose a flat, intuitive folder tree where each folder has one clear job.
4. **Define Data & Control Flow:** Explain in plain language how inputs move through the system to produce outputs.
5. **Document Decisions & Alternatives:** State *what* was chosen, *why* it fits, and *what complex alternatives* were avoided (per `core/beginner-protocol.md`).
6. **Human Checkpoint:** Present the proposed architecture and wait for approval before creating files or installing packages.

## Rules and Constraints

- Follow `core/operating-rules.md` (Section 3: Preventing Overengineering — no frameworks or wrapper layers for a single use case).
- Follow `core/zero-cost-policy.md` (zero paid infrastructure, no vendor lock-in).
- Keep the architecture portable and easy to explain to a beginner in under 2 minutes.

## Expected Output

- Proposed directory tree with 1-line descriptions per folder/file.
- Tech stack summary with zero-cost verification.
- Brief explanation of key technical decisions and avoided complexity.

## Quality Checklist

- [ ] Is this the simplest architecture that satisfies current requirements?
- [ ] Can everything run locally at zero cost on standard hardware?
- [ ] Does every folder and module have a single clear responsibility?
- [ ] Did the user approve the plan before implementation?

## Beginner-Friendly Guidance

Start with a single, well-organized project folder (a *monolith*) rather than splitting into multiple services. You can always split pieces later if the project actually grows large enough to need it.
