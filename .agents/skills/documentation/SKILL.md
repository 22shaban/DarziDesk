---
name: documentation
description: Creates and maintains clear, accurate READMEs, setup guides, and project documentation that match actual files and are easy for beginners to follow.
---

# Documentation

## Purpose and Scope

Keep project documentation accurate, concise, and genuinely useful for both beginners and future contributors. Documentation must always reflect what actually exists in the repository.

Follow `core/beginner-protocol.md` and `core/operating-rules.md` as the baseline.

## When to Activate

- Creating or updating `README.md`, setup guides, architecture notes, or usage instructions.
- Completing a feature or phase that changes how the project is structured or run.

## When Not to Activate

- Making trivial internal edits that do not change structure, usage, or setup.

## Step-by-Step Workflow

1. **Inspect Actual Files First:** Read the current folder tree, configs, and scripts so you never document commands or paths from memory.
2. **Structure for Quick Scanning:** Use clear headings, short paragraphs, and bulleted lists:
   - What the project/module does
   - Folder structure
   - Prerequisites (zero-cost/local)
   - Step-by-step setup and verification
3. **Use Real Examples:** Include exact, tested commands and expected outputs.
4. **Separate Planned vs. Implemented:** Clearly label planned features so readers are not misled into thinking they already exist.
5. **Verify Links and Paths:** Confirm every file path and Markdown link matches the actual repository.

## Rules and Constraints

- Follow `core/operating-rules.md` (preserve unrelated existing docs; never invent unverified commands or paths).
- Follow `core/beginner-protocol.md` (plain language, logical order, copy-pasteable verification).
- Keep documentation platform-independent unless writing a dedicated platform adapter doc.

## Expected Output

- Clean, well-formatted Markdown documentation matching the current repository state.
- Accurate file paths, commands, and clear distinction between completed and planned work.

## Quality Checklist

- [ ] Do all documented file paths and commands actually exist in the repository?
- [ ] Is planned work clearly separated from completed work?
- [ ] Can a beginner follow the setup/verification steps without guessing?
- [ ] Is the formatting clean, concise, and free of unnecessary jargon?

## Beginner-Friendly Guidance

The best time to update documentation is right after you finish a step, while you still remember *why* you did it and what command worked. Good docs are a gift to your future self!
