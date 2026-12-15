---
name: git-workflow
description: Guides safe version control practices including status inspection, clean commits, safe remote syncing, and protecting secrets from Git history.
---

# Git Workflow

## Purpose and Scope

Keep project history clean, recoverable, and safe when working locally or syncing with remote repositories like GitHub.

Follow `core/operating-rules.md` and `core/workflow.md` as the baseline.

## When to Activate

- Initializing a repository, connecting a remote, staging files, committing, branching, or pushing.
- Resolving merge conflicts or checking repository history.

## When Not to Activate

- Purely reading/editing files when no Git operations are requested.

## Step-by-Step Workflow

1. **Inspect Before Acting:** Run `git status` and check remotes (`git remote -v`) before staging, committing, or pushing.
2. **Protect Secrets & Unwanted Files:** Verify `.gitignore` excludes `.env`, credentials, and build artifacts before staging.
3. **Stage Intentionally:** Stage only the specific files intended for the commit (`git add <paths>`) and inspect `git diff --cached --name-status`.
4. **Write Clear Commit Messages:** Use concise, descriptive messages (e.g., `feat: ...`, `fix: ...`, `docs: ...`).
5. **Human Checkpoint Before Push/Destructive Ops:** Never `git push`, `git push --force`, `git reset --hard`, or rewrite shared history without explicit human approval.
6. **Verify After Sync:** Confirm `git status`, `git branch -vv`, and `git log --oneline -3` look as expected.

## Rules and Constraints

- Follow `core/operating-rules.md` (never force-push or delete/overwrite uncommitted work silently).
- Never ask for or display passwords, personal access tokens, or SSH private keys in files or chat.

## Expected Output

- Exact Git commands run (or proposed for approval) with plain-English explanations.
- Observed `git status` and commit summary.

## Quality Checklist

- [ ] Was `git status` checked before and after?
- [ ] Are only the intended files staged and committed?
- [ ] Are secrets and `.env` files excluded?
- [ ] Did the user explicitly approve pushing or any destructive Git command?

## Beginner-Friendly Guidance

Think of `git add` as putting items into a shipping box, `git commit` as sealing and labeling the box, and `git push` as mailing it to GitHub. Always check what is inside the box (`git status`) before sealing or mailing it!
