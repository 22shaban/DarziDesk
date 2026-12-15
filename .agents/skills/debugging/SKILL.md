---
name: debugging
description: Provides a structured root-cause debugging workflow to reproduce errors, isolate causes, apply minimal fixes, and verify resolution without guessing.
---

# Debugging

## Purpose and Scope

Find and fix the true root cause of bugs systematically instead of making random edits or hiding error messages.

Follow `core/operating-rules.md` and `core/beginner-protocol.md` as the baseline.

## When to Activate

- A command, test, build, or application throws an error or behaves unexpectedly.
- Something worked earlier and stopped working after a change.

## When Not to Activate

- Planning new features from scratch when no bug or failure exists.

## Step-by-Step Workflow

1. **Reproduce the Issue:** Confirm the exact steps, command, or input that triggers the problem.
2. **Read the Full Error:** Inspect the exact error message, status code, and line number before forming a theory.
3. **Isolate the Root Cause:** Narrow down *where* actual behavior diverges from expected behavior (check inputs, state, recent changes, or environment).
4. **Apply a Minimal Fix:** Change only what is needed to fix the root cause—do not rewrite unrelated code.
5. **Verify the Fix:** Re-run the failing command or test to confirm the error is gone and nothing else broke.
6. **Explain What Happened:** Briefly tell the user *why* it broke and *how* the fix works in plain language.

## Rules and Constraints

- Never silence errors with empty `try/catch` blocks or ignore failing exit codes.
- Never guess or claim a fix worked without re-running the failing check.
- If a fix requires deleting files or changing dependencies, pause for human approval per `core/operating-rules.md`.

## Expected Output

- Root cause explanation in plain English.
- Minimal code/config fix with exact file paths.
- Verification command and confirmed passing result.

## Quality Checklist

- [ ] Was the error reproduced and read in full before editing?
- [ ] Does the fix address the root cause rather than just the symptom?
- [ ] Was the failing check re-run after the final edit?
- [ ] Is the explanation clear enough for a student to understand what went wrong?

## Beginner-Friendly Guidance

When debugging, resist the urge to change three things at once. Change **one** thing, test it, and see what happens—that way you always know what actually solved the issue.
