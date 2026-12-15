---
name: security-audit
description: Reviews code, configs, and dependencies for common security risks such as exposed secrets, missing validation, and unsafe defaults using free local checks.
---

# Security Audit

## Purpose and Scope

Catch common security mistakes early using practical, zero-cost local reviews. Protect user data, credentials, and system integrity without requiring paid security scanners.

Follow `core/operating-rules.md` and `core/zero-cost-policy.md` as the baseline.

## When to Activate

- Before committing or deploying code that handles user input, authentication, files, or external requests.
- Reviewing `.env` files, `.gitignore`, API endpoints, or dependency changes.
- When the user asks for a security check or code review.

## When Not to Activate

- Purely conceptual brainstorming or static Markdown formatting with no code, configs, or secrets.

## Step-by-Step Workflow

1. **Check for Exposed Secrets:** Scan files and staged diffs for API keys, tokens, passwords, private keys, or `.env` files that should be ignored by Git.
2. **Review Input Validation:** Verify that all user-supplied inputs (forms, URLs, query params, file uploads) are validated and sanitized before use.
3. **Check Auth & Access Control:** Confirm protected routes/actions check both *authentication* (who you are) and *authorization* (what you are allowed to do).
4. **Inspect File & Command Safety:** Look for unsafe path traversal, unescaped shell commands, or overly permissive file/CORS settings.
5. **Run Free Local Checks:** Use built-in or open-source audit tools if the project already has them (never install paid scanners).
6. **Report Findings by Severity:** List issues as *Critical*, *Medium*, or *Low* with exact file paths, why it matters, and a simple fix.

## Rules and Constraints

- Follow `core/operating-rules.md` (never print or expose actual secret values in output; redact if referencing).
- Never recommend paid security SaaS tools when local review or free open-source checks suffice.

## Expected Output

- Prioritized list of findings (or confirmation that no issues were found in the reviewed scope).
- Exact file paths and clear, actionable remediation steps for each finding.

## Quality Checklist

- [ ] Were staged/working files checked for hardcoded secrets or `.env` leaks?
- [ ] Are user inputs validated before database queries, file writes, or shell calls?
- [ ] Are error messages safe (no stack traces or internal secrets leaked to end users)?
- [ ] Is every finding explained clearly with a concrete fix?

## Beginner-Friendly Guidance

The #1 beginner security mistake is accidentally pushing a `.env` file or API key to GitHub. Even if you delete it in a later commit, it stays in Git history—so always check `git status` and `.gitignore` before committing.
