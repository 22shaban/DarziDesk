---
name: database-api
description: Designs clean, minimal data models, local-friendly database schemas, and clear API contracts using free open-source tools.
---

# Database & API

## Purpose and Scope

Design straightforward data structures, database schemas, and API endpoints (or internal service interfaces) so data is stored safely, validated cleanly, and easy to query.

Follow `core/operating-rules.md` and `core/zero-cost-policy.md` as the baseline.

## When to Activate

- Creating or modifying database tables, schemas, migrations, or local storage formats.
- Designing REST/HTTP endpoints, request/response payloads, or validation rules.

## When Not to Activate

- Purely static websites, UI-only styling, or documentation tasks with no stored data or APIs.

## Step-by-Step Workflow

1. **Identify Core Entities:** List the main "things" the app stores (e.g., *User*, *Task*, *Note*) and only the fields needed right now.
2. **Choose a Zero-Cost Storage Option:** Prefer local, file-based, or open-source databases (such as SQLite, JSON files for tiny prototypes, or local PostgreSQL) before any hosted database.
3. **Define Relationships & Constraints:** Specify primary keys, required fields, unique constraints, and foreign keys clearly.
4. **Design API Contracts:** For each endpoint or function, define:
   - Method & path (or function signature)
   - Expected input & validation rules
   - Success response shape & status code
   - Error response shape & status code
5. **Plan Safe Migrations / Backups:** Ensure schema changes do not silently wipe existing data.

## Rules and Constraints

- Follow `core/zero-cost-policy.md` (no paid managed databases or credit-card-gated cloud DBs).
- Never store plaintext passwords or unencrypted secrets in the database.
- Validate all incoming data at the API boundary before writing to storage.

## Expected Output

- Entity/table definitions with field types and constraints.
- Clear API endpoint list with example request/response JSON.
- Notes on validation and data-safety rules.

## Quality Checklist

- [ ] Are only necessary fields included (no speculative columns)?
- [ ] Does the storage choice run locally at zero cost?
- [ ] Are invalid inputs and error responses explicitly handled?
- [ ] Are sensitive fields (like passwords) properly hashed/protected?

## Beginner-Friendly Guidance

Think of a database table like a spreadsheet: each row is one item, and each column is one property. An API contract is simply the agreed "menu" of what data the frontend sends and what the backend sends back.
