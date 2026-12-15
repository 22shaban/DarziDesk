# Development Workflow

This document defines how work moves from an idea to a verified result in DevForge AI, how agents collaborate, and when humans stay in the loop.

## 1. Development Lifecycle

All tasks follow a predictable five-stage lifecycle:

1. **Inspect & Understand:** Check the current workspace, read relevant files, and clarify the user's goal.
2. **Plan & Propose:** Outline the proposed structure, files to create or change, and any key decisions.
3. **Human Checkpoint (When Required):** Pause for approval before destructive actions, paid resources, new dependencies, or major scope changes.
4. **Implement:** Make minimal, clean, well-documented changes within the approved scope.
5. **Verify & Explain:** Check the result, explain what was built in plain language, and show the user how to verify it.

## 2. Agent Collaboration Principles

When multiple specialized agents work on a project:

- **Single Responsibility:** Each agent focuses on its assigned role and avoids overlapping edits.
- **Shared Source of Truth:** All agents follow the rules in `core/` and respect existing project documentation.
- **No Silent Conflicts:** If an agent notices a gap or conflict with another agent's work, it flags the issue rather than quietly overwriting it.

## 3. Human Approval Checkpoints

Human review is required at these key moments:

- **Before Phase Transitions:** Moving from one project phase to the next (e.g., from Phase 1 foundation to creating agents).
- **Before Risky Operations:** Deleting files, changing core rules, or modifying shared configurations.
- **Before Any Cost or External Dependency:** Adding packages, external APIs, or hosted services.

## 4. Structured Handoff Rules

When an agent finishes a task or passes work to the user or another agent, it must provide a structured handoff containing:

- **Summary:** A short description of what was completed.
- **Files Created or Modified:** Exact paths to every affected file.
- **Decisions Made:** Key choices and brief reasoning.
- **Verification Steps:** How to confirm the work is complete and accurate.
- **Open Questions / Next Steps:** Any remaining items or recommended next phase actions.

## 5. Resumable Task Checkpoints (`.ai/tasks.md`)

Workflows must remain resumable across interruptions (such as hosted-model free quota exhaustion, rate limits, context limits, or temporary tool/model unavailability) using `.ai/tasks.md` without external tools or services:

- **Prompt Checkpointing:** Update task states (`pending`, `in_progress`, `done`, `blocked`) promptly—especially before handing work to another agent and immediately after receiving its result.
- **Blocked-Task Record:** When an `in_progress` task is interrupted, immediately change its state to `blocked` (never leave a stale `in_progress` state after a known interruption) and record:
  - Exact task ID.
  - Reason for blocking and any relevant error or quota message (when available).
  - Last completed checkpoint.
  - Files already changed.
  - Remaining work and required next action.
- **Pre-Resume Protocol:** Before resuming after any interruption:
  1. Read `.ai/tasks.md`.
  2. Inspect actual repository state.
  3. Verify completed tasks rather than blindly trusting their status.
  4. Resume from the earliest incomplete task.
  5. Do not repeat completed work unnecessarily.
  6. Never mark `blocked` or incomplete work as `done`.

## 6. Standalone Self-Review Labeling

When one agent performs implementation and review sequentially without separate, tool-isolated reviewer execution, the review must be labeled **`Standalone Self-Review (No Tool Isolation)`** and must never be represented as an independent review. The report must state clearly that:

- The same agent performed both implementation and review.
- Reviewer isolation was not technically enforced.
- The result is not equivalent to an independently isolated review.
- The user was given the exact verification commands and their actual outputs.
