---
name: new-service
description: Scaffold a brand-new microservice under services/<name>, mirroring the canonical services/accounts structure end-to-end (serverless.yml, handler, IAM role, tests). Use when the user asks to add a new microservice/Lambda service to fintrack-serverless.
---

# new-service

Every fintrack-serverless microservice is its own independently deployable Serverless Framework stack, but almost all of that stack is the same shape repeated with different names and IAM permissions — exactly like `pf2e-character-editor-api`'s modules (`heritage`, `ancestry`, …) are all the same CRUD shape. This skill scaffolds a new one consistently instead of improvising a fresh layout each time.

Ask the user for: **service name** (kebab-case, e.g. `notifications`), what it **reads/writes** (RDS tables, DynamoDB tables, S3 buckets — informs the IAM role and any cross-stack imports needed), and its **routes** (method + path + one-line description). If any of these aren't decided yet, don't guess — ask, or point to the `new-issue` skill if this belongs inside a not-yet-written issue.

## Steps

1. **Copy the canonical shape** from `services/accounts` (once it exists — see `CLAUDE.md` → "Reference File Map"):
   - `serverless.yml` — own stack name, own Lambda function(s), own IAM role scoped to *only* the resources this service touches (least privilege — don't copy a broad role from another service).
   - `package.json`, `tsconfig.json` extending the shared `tsconfig.base.json`.
   - `src/handler.ts` — same shape as `accounts`: parse the API Gateway event → validate input → call domain logic → translate the typed Result into an HTTP response. Use `@fintrack/shared`'s logger and error helpers, never `console.log` or raw throws for expected error paths.
   - `test/handler.test.ts` — unit tests mocking AWS SDK clients (no live-AWS integration tests), mirroring `accounts`' test structure.

2. **Wire cross-stack references** the new service actually needs (e.g. Cognito User Pool ARN from `infra/cognito`, RDS endpoint from `infra/database`) via CloudFormation `Fn::ImportValue` — never hardcode an ARN/id/endpoint.

3. **Register the service** in the root `README.md`'s architecture overview/service list.

4. **Tests** — cover the happy path and the key error cases for each route (mirroring the issue's Expected Behavior Snapshots if this scaffold is happening as part of an `implement-section` run).

5. **Do not run a real deploy.** Hand the user the exact `sls deploy` command for this service's stack — deploys are always manual (see `CLAUDE.md` Hard Rule #6).

## Verify

```bash
pnpm --filter @fintrack/<service> exec tsc --noEmit
pnpm --filter @fintrack/<service> test
```

Confirm the new service's IAM role in `serverless.yml` only grants the specific actions/resources it needs — no wildcard `*` resource unless genuinely unavoidable (and flag it if so).
