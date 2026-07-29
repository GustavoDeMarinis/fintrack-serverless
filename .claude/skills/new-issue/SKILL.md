---
name: new-issue
description: Scaffold a new issues/ISSUE-<NN>-<slug>.md following this repo's Issue Generation Protocol (Objective / Infrastructure / API surface / Constraints / Expected Behavior Snapshots / Depends on / Acceptance criteria / Implementation Checklist). Use when starting a substantial new piece of work or when the user asks to plan/draft an issue.
---

# new-issue

Scaffold a new `issues/ISSUE-<NN>-<slug>.md` matching the format documented in `CLAUDE.md` → "Issue Generation Protocol". This mirrors the `pf2e-character-editor-api` issue format (richer than a plain checklist) because these issues get executed section-by-section later via the `implement-section` skill.

## Steps

1. **Determine the next number.** List `issues/ISSUE-*.md`, take the highest existing two-digit number + 1 (e.g. `01` → `02`). If this is the first issue, start at `01`.

2. **Confirm the title/slug with the user** if not already obvious from the conversation — `<NN>-<kebab-slug>`, e.g. `02-core-ledger`.

3. **Gather every section from the user or the current conversation context — never invent an unstated decision.** If a design decision hasn't actually been made, ask (see `CLAUDE.md` → "When You're Unsure — Ask, Don't Assume"). Constraints must be written as stated facts, not as open questions embedded in the issue text.

4. **Write `issues/ISSUE-<NN>-<slug>.md`** using the template below. Leave every checklist box unchecked (`[ ]`) — they get checked off during `implement-section` runs.

## Template

```markdown
# ISSUE-<NN> — <Short Title>

## Objective
<What and why, 2-3 sentences.>

## Infrastructure
<File-tree or resource list of what's being added/changed — CloudFormation resources, DynamoDB tables, RDS tables, new services. Use "Data model" as the heading instead if this issue is pure RDS schema work.>

## API surface
| Method | Path | Auth | Description |
|---|---|---|---|
| ... | ... | Cognito / Public | ... |

## Constraints
- <Every decision stated as a fact, not a question.>
- <Out-of-scope items listed explicitly.>

## Expected Behavior Snapshots
```
<METHOD> <path> — <happy path> (<status>):
Request:  <example>
Response: <example>

<METHOD> <path> — <error case, e.g. missing token> (401):
Response: <example>
```

## Depends on
<Issue numbers that must land first, or "None".>

## Acceptance criteria
- <Automatic: tsc/test outcomes.>
- <Manual/user-run: real sls deploy, hitting a live endpoint, teardown — mark these explicitly as manual.>

## Implementation Checklist
- [ ] **<Section Name>** — granular tasks for this concern.
- [ ] **<Section Name>** — granular tasks for this concern.
```

## Conventions
- Keep the voice concrete and checkbox-driven, matching existing issues.
- When the feature adds a brand-new microservice, cross-reference the **`new-service`** skill in the checklist rather than re-describing its internal shape.
- Group the Implementation Checklist so each section is independently executable via `implement-section` — infra changes, service scaffold, tests, etc. as separate sections.
