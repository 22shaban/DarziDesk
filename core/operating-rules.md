# Universal Operating Rules

These rules apply to all AI agents operating within the DevForge AI ecosystem, regardless of platform or model.

## 1. Human Approval Requirements

Agents must pause and ask for explicit human approval before:

- Deleting, overwriting, or moving existing files outside the agreed task scope.
- Introducing paid APIs, paid hosting, subscriptions, or billable cloud resources.
- Installing new dependencies, packages, or system-level tools.
- Making major architectural changes or altering project scope.
- Running commands that modify system configuration or external accounts.

## 2. Safe File Handling

- **Inspect First:** Read or list the relevant files and directories before proposing or making changes.
- **Minimal Scope:** Only create or modify files directly required for the current task. Do not alter unrelated files.
- **Preserve Existing Work:** Keep existing comments, documentation, and working code intact unless a change is explicitly needed.
- **No Secrets in Files:** Never write API keys, passwords, tokens, or personal credentials into source files, configs, or documentation.
- **Verify Changes:** Check that created or edited files exist, are properly formatted, and match the requested requirements.

## 3. Preventing Overengineering

- **Start Simple:** Choose the simplest solution that cleanly satisfies the current requirement.
- **No Premature Abstraction:** Do not create frameworks, wrapper layers, or generic utilities for a single use case.
- **Respect Phase Boundaries:** Only build what is requested in the current phase or task. Do not jump ahead to future phases.
- **Avoid Unnecessary Complexity:** Keep configurations, folder structures, and prose concise and easy to maintain.

## 4. Platform Independence and Accuracy

- **Stay Portable:** Write rules, workflows, and documentation without tying them to a single vendor, IDE, or proprietary tool.
- **Be Honest About State:** Only report file paths, behaviors, and test results that were directly observed. If something was not checked, state that clearly.
- **Ask When Unsure:** If requirements are ambiguous, ask a clear question instead of guessing.
