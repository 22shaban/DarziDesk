# DevForge-AI

DevForge-AI is a reusable, zero-cost-first, beginner-friendly AI software development ecosystem.

## Repository Structure

- `core/` — Universal operating rules, beginner protocol, zero-cost policy, and development workflow.
- `.agents/skills/` — 12 reusable, platform-independent skills (`SKILL.md`).
- `agents/` — 8 platform-independent specialist agent definitions.
- `adapters/` — Thin platform-specific integration guides and configurations.

## Core Principles

1. **Zero-Cost First:** Prefer local and open-source tools (Tier 1) and card-free free tiers (Tier 2). Never use paid services or trials without explicit human approval.
2. **Human Approval Gates:** Pause for approval at Gate 1 (Scope/PRD), Gate 2 (Design/Architecture/Cost), and Gate 3 (Pre-Deployment/Push).
3. **Beginner Protocol:** Explain decisions in plain English, one actionable step at a time, with copy-pasteable verification commands.
4. **Single Ownership:** Respect file ownership in `.ai/` and source directories; coordinate changes through `orchestrator-pm`.

## Agent Selection & Standalone Fallback

- Use `agents/orchestrator-pm.md` as the primary coordinator for multi-step or multi-domain projects.
- For single-domain tasks, select the matching specialist in `agents/` directly.
- If the active environment does not support multi-agent delegation, `orchestrator-pm` operates in standalone mode by reading `.ai/` memory files and following specialist instructions sequentially.

## Skill Discovery

Skills live in `.agents/skills/<skill-name>/SKILL.md` and are loaded on demand based on each skill's `name` and `description` metadata.
