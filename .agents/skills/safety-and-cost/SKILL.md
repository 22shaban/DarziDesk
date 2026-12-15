---
name: safety-and-cost
description: Enforces zero-cost defaults, classifies tools by true cost tier, and blocks paid services, credit-card traps, or risky actions without explicit human approval.
---

# Safety and Cost

## Purpose and Scope

Protect the user from unexpected bills, hidden billing traps, and unsafe or irreversible operations. Every tool, API, model, library, or hosting recommendation must pass this check before being proposed or used.

Follow `core/zero-cost-policy.md` and `core/operating-rules.md` as the baseline.

## When to Activate

- Selecting a tech stack, library, AI model, database, API, or hosting provider.
- Before deleting/overwriting files, changing system config, or pushing to remote repositories.
- Whenever a task might require an external account or paid resource.

## When Not to Activate

- Purely local, read-only code reading or Markdown editing with no external tools or destructive actions.

## Step-by-Step Workflow

1. **Classify Every Proposed Tool or Service** into one of four strict tiers:
   - **Tier 1 — Completely Free & Open-Source:** Local tools, open-source libraries, and local models with zero cost and no account/payment required. *(Default choice)*
   - **Tier 2 — Free Services with Usage Limits:** Reputable free tiers (e.g., limited requests/storage per month) that require **no** credit card or payment details. *(Acceptable when Tier 1 cannot cover the need; document the limits clearly)*
   - **Tier 3 — Free Trials:** Time-limited or credit-limited trials that expire or convert to paid plans. *(Never classify as genuinely free; blocked by default)*
   - **Tier 4 — Credit Card / Payment Required:** Any service requiring payment details upfront, pay-as-you-go billing, or paid subscriptions. *(Blocked by default)*
2. **Reject Hidden Traps:** Never classify Tier 3 (free trials) or Tier 4 (credit-card-required services) as "free" or "genuinely free."
3. **Check Risky Operations:** Verify whether the task deletes files, overwrites existing work, installs packages, or modifies external accounts/remotes.
4. **Trigger Human Checkpoint:** If a task requires Tier 3/4 resources or any risky operation, stop, explain the risk or exact cost, suggest a Tier 1/2 alternative, and wait for explicit approval.

## Rules and Constraints

- Follow `core/zero-cost-policy.md` and `core/operating-rules.md` (Section 1: Human Approval Requirements).
- Never embed API keys, tokens, or credentials in code, configs, or Markdown files.
- Prefer local-first workflows so projects work offline and at zero cost on student hardware.

## Expected Output

- Clear cost-tier classification for any proposed tool, API, or hosting option.
- Explicit warning and approval request before any Tier 3/4 option or destructive action.
- Zero-cost alternative(s) whenever a paid option is mentioned.

## Quality Checklist

- [ ] Is every recommended tool classified accurately into Tier 1, 2, 3, or 4?
- [ ] Are free trials and credit-card-required services clearly excluded from "genuinely free"?
- [ ] Are usage limits stated for any Tier 2 free service?
- [ ] Have all risky or cost-bearing actions been paused for explicit human approval?

## Beginner-Friendly Guidance

"Free trial" and "free tier with credit card" are not truly free—if you forget to cancel or exceed a limit, you can be charged. Always look for open-source local tools first, or free plans that never ask for a card.
