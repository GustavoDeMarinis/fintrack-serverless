---
name: implement-section
description: Execute exactly ONE section of an issue's Implementation Checklist (e.g. "Repo & Workspace Scaffold", "Accounts Service Stub", "Testing"). Enforces this project's CLAUDE.md protocol and Hard Rules, and never runs a real AWS deploy itself. Use when the user says "implement section N", "/implement-section <issue> <section>", or names a checklist section of an ISSUE-*.md file.
---

# implement-section

Execute a single checklist section of an `issues/ISSUE-*.md` file, following the Issue Execution Protocol in `CLAUDE.md`. This is a rigid wrapper around that protocol — it deliberately narrows scope rather than widening it.

## Arguments

`$ARGUMENTS` is free text naming the issue and the section, e.g.:
- `01 accounts service stub`
- `ISSUE-01-foundation-scaffold Network Infra`

Resolve the issue file by matching the number/slug against `issues/ISSUE-*.md`. Resolve the section by fuzzy-matching against the `## Implementation Checklist` headings. If either is ambiguous or missing, **ask the user** — do not guess.

## Procedure

1. **Read the whole issue file first.** You need the Objective, Constraints, and Expected Behavior Snapshots — those are the source of truth for response shapes, status codes, and endpoint contracts.

2. **Open the Reference File Map files for this section** (`CLAUDE.md` → "Reference File Map"). Read them as reference; don't modify them unless the section explicitly targets them. `services/accounts` is the canonical service once it exists — mirror it.

3. **Execute ONLY this section's checkboxes.** Don't touch files outside its scope, don't refactor unrelated code. If a checkbox needs a file that belongs to a different section, STOP and flag the cross-section bleed instead of silently doing it.

4. **Hard Rules override issue text.** Keep these in view:
   - One Serverless Framework stack per service; no shared `serverless.yml`.
   - Shared infra outputs are consumed via CloudFormation `Fn::ImportValue`, never hardcoded.
   - No `any`; structured logging via `@fintrack/shared`; errors are typed Results, not throws.
   - **No AWS-mutating commands are ever run by you** — no `sls deploy`, `sls remove`, or `aws` CLI calls that create/modify/delete real resources. When a section's acceptance criteria requires one, stop at that point and hand the user the exact command.

5. **Verify what's pre-allowed:** after code/test changes, run `pnpm --filter <service> exec tsc --noEmit` and `pnpm --filter <service> test` (or the workspace-appropriate equivalent). Report failures honestly and fix them before reporting the section done.

6. **Mark checkboxes `[x]`** in the issue file only after the corresponding code/test is actually in place.

7. **When unsure, ask** — see `CLAUDE.md` → "When You're Unsure — Ask, Don't Assume" (RDS client choice, new infra needed mid-section, auth scope for a new route).

## Output

End with a short summary: which checkboxes you completed, any Hard-Rule conflicts or cross-section bleed you flagged, and the `tsc`/`test` result. If this section's Acceptance Criteria includes a real deploy or AWS-side check, end with the exact command(s) for the user to run manually.
