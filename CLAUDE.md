# CLAUDE.md — fintrack-serverless

## Project Overview
Portfolio project: a personal-finance ledger built as independent AWS serverless microservices, plus an AI assistant service. Purpose is to demonstrate depth in Lambda, API Gateway, Cognito, RDS, DynamoDB, S3, EventBridge, and IaC (Serverless Framework) for backend/AWS job applications — not a product with real users.

**Stack:** Node 20 · TypeScript (strict) · Serverless Framework · AWS Lambda + API Gateway (HTTP API) · Cognito (auth) · RDS Postgres (client TBD — decide in the Phase 1 issue: Prisma vs a lightweight query builder, given Lambda cold-start tradeoffs) · DynamoDB · S3 · EventBridge · Anthropic API (AI assistant, tool-use) · Jest + `@swc/jest` · pnpm workspaces · Winston.

**IaC approach:** every service is its own independently deployable Serverless Framework stack. Shared infra (`network`, `cognito`, `database`) deploys once, standalone; service stacks pull outputs via CloudFormation cross-stack `Fn::ImportValue` — never hardcoded ARNs/ids.

**Deploys are manual.** `sls deploy` / `sls remove` are real, billable actions against a real AWS account (no LocalStack). Claude never runs them automatically — it hands the user the exact command.

## File Structure
```
infra/
  network/serverless.yml       # VPC, private subnets, security group
  cognito/serverless.yml       # Cognito User Pool + App Client, exported outputs
  database/serverless.yml      # RDS Postgres (free tier), inside the network VPC
services/
  shared/                      # @fintrack/shared workspace package
    src/logger.ts              # winston structured logger (logDebug/Info/Warning/Error)
    src/errors.ts               # typed Result/error helpers
    src/aws-clients.ts          # thin AWS SDK v3 client wrappers
  <service>/                   # one per microservice, e.g. accounts, transactions, notifications, receipts, assistant
    serverless.yml              # own stack; own IAM role scoped to just what it needs
    package.json
    tsconfig.json
    src/handler.ts
    test/handler.test.ts
scripts/
  aws-teardown.sh               # `sls remove` across all stacks, in dependency order
issues/ISSUE-<NN>-<slug>.md     # backlog; each ends with an Implementation Checklist
.claude/                        # skills + hooks (this file's tooling)
```
This structure will get more detailed (naming conventions, exact handler pattern, per-entity Code Patterns) once the `accounts` service lands in ISSUE-01 and becomes the canonical reference — the same way `heritage` is canonical in the `pf2e-character-editor-api` project. Update this file as real patterns solidify; don't let it drift from the code.

## Hard Rules
1. **One stack per service.** No shared/monolithic `serverless.yml`. A new microservice = its own `services/<name>/serverless.yml`.
2. **Shared infra via cross-stack exports.** `network`, `cognito`, `database` are the only stacks deployed standalone; every service stack imports what it needs from them via `Fn::ImportValue` — never a copy-pasted ARN/id.
3. **No `any`.** TypeScript strict everywhere.
4. **Structured logging only**, via `@fintrack/shared`'s logger (`logDebug/Info/Warning/Error({ subService, message, details })`). Never `console.log`.
5. **Errors are typed Results, not throws**, from domain logic — handlers translate a Result into an HTTP response. Mirrors the `ErrorResult` pattern from `pf2e-character-editor-api`.
6. **No automatic AWS deploys.** `sls deploy` / `sls remove` / any AWS-mutating CLI command is always handed to the user to run themselves, never executed by Claude directly — these are real, billable, and hard to reverse.
7. **Config via env vars + SSM Parameter Store**, referenced in `serverless.yml`. Never hardcode secrets or commit them.
8. **IDs:** UUID v4 for RDS primary keys (`gen_random_uuid()`) and DynamoDB partition keys.
9. **Tests are unit tests on domain/service logic only** (mock AWS SDK clients) — no live-AWS integration tests in this repo. Manual deploy + manual smoke test covers the real thing (see each issue's Acceptance Criteria).
10. **New microservice must follow the canonical shape** (own `serverless.yml`, `src/handler.ts`, `test/handler.test.ts`) — use the `new-service` skill rather than improvising a new layout.

## Issue Generation Protocol
Substantial work is planned as `issues/ISSUE-<NN>-<slug>.md`, numbered sequentially (`01`, `02`, …). Use the **`new-issue` skill** to scaffold one — it determines the next number, gathers the sections below from the user (never invents unstated decisions), and writes the file with unchecked boxes.

Each issue has:
1. **Objective** — what and why, 2–3 sentences.
2. **Infrastructure** (or **Data model** for RDS-schema-only issues) — exact resources/tables being added, as a file-tree or schema block.
3. **API surface** — route table: method, path, auth (Cognito / public), one-line description.
4. **Constraints** — every decision stated as a fact, not a question. Out-of-scope items listed explicitly.
5. **Expected Behavior Snapshots** — at least one happy path per route, plus key error cases (401 missing/invalid token, 403 wrong scope, 404 not found, etc.) as example request/response pairs.
6. **Depends on** — issue numbers that must land first.
7. **Acceptance criteria** — observable/testable outcomes; mark which are automatic (`tsc`, `test`) vs manual/user-run (real `sls deploy`, hitting a live endpoint, teardown).
8. **Implementation Checklist** — grouped by concern, granular enough that each group is one `implement-section` execution.

## Issue Execution Protocol
- When the user says **"implement section N"** or names a checklist section, use the **`implement-section` skill** — it executes only that section, enforces the Hard Rules above, and never runs a real `sls deploy`/`sls remove` itself.
- Don't modify files outside a section's scope. Don't refactor unrelated code.
- Hard Rules override issue text — if an issue contradicts one, stop and ask before proceeding.
- Mark checklist items `[x]` only once the corresponding code/test is actually in place.
- `tsc --noEmit` and the relevant `pnpm test` are pre-allowed to run automatically. Any AWS CLI / `sls` command is not — hand it to the user.

## Reference File Map
Populated once `ISSUE-01-foundation-scaffold` lands. `services/accounts` will be the canonical service reference — mirror its `serverless.yml`, handler shape, and test structure when adding new services (see the **`new-service`** skill).

## When You're Unsure — Ask, Don't Assume
- **RDS client choice** (Prisma vs lightweight query builder): ask before Phase 1 starts if not already decided.
- **New infra resource needed mid-section:** flag as cross-section bleed rather than silently adding it.
- **Auth scope for a new route:** default is "any authenticated Cognito user"; ask if a role/scope split is actually needed before inventing one.
- **Schema/infra changes:** always surface the exact `sls deploy`/`aws` command for the user to run — never run it yourself.
