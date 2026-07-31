# ISSUE-01 — Foundation Scaffold

## Objective
Stand up the monorepo foundation for `fintrack-serverless` — a portfolio project demonstrating AWS serverless microservices (Lambda, API Gateway, Cognito, RDS, DynamoDB, S3) plus an AI agent layer. This issue delivers a pnpm workspace, a shared package, and one real end-to-end deploy path (Cognito auth → API Gateway → Lambda) before any ledger business logic is built.

## Infrastructure
```
infra/
  network/serverless.yml      # VPC, private subnets, security group (Lambda -> RDS reachability, used from Phase 2 onward)
  cognito/serverless.yml      # Cognito User Pool + App Client; outputs exported via CloudFormation Export.Name
  database/serverless.yml     # RDS Postgres (db.t4g.micro, free tier), inside the VPC from infra/network
services/
  shared/                     # @fintrack/shared workspace package
    src/logger.ts             # winston structured logger (logDebug/Info/Warning/Error shape)
    src/errors.ts             # typed error/result helpers
    src/aws-clients.ts        # thin AWS SDK v3 client wrappers
  accounts/                   # stub service only — real ledger logic is a later issue
    serverless.yml            # one `hello` Lambda behind the Cognito authorizer
    src/handler.ts
    test/handler.test.ts
scripts/
  aws-teardown.sh             # `sls remove` across all stacks, in dependency order
```

## API surface
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/hello` | Cognito (any authenticated user) | Stub endpoint proving the deploy pipeline works end-to-end |

## Constraints
- Package manager: pnpm workspaces. TypeScript strict mode. Tests: Jest + `@swc/jest`.
- Every service under `services/*` is an independently deployable Serverless Framework stack (its own `serverless.yml`) — no shared/monolithic `serverless.yml`.
- Shared infra stacks (`network`, `cognito`, `database`) deploy standalone, once. Service stacks reference their outputs via CloudFormation cross-stack `Fn::ImportValue` — never hardcoded ARNs/ids.
- Target is a real AWS account (free tier), not LocalStack. Every `sls deploy` / `sls remove` is a manual, user-run, billable action — never automated by tooling.
- EKS/Fargate is OUT OF SCOPE for this issue (deferred to a later phase).
- Real ledger logic (Accounts/Transactions business rules, RDS schema/migrations) is OUT OF SCOPE for this issue — the `accounts` service is a stub only.
- DynamoDB and S3 are OUT OF SCOPE for this issue (introduced in later issues alongside Notifications/Receipts).
- RDS client (Prisma vs lightweight query builder) is NOT decided in this issue — `infra/database` only provisions the instance; nothing connects to it yet.

## Expected Behavior Snapshots
```
GET /hello — valid Cognito token (200):
Response: { "message": "hello from fintrack" }

GET /hello — missing/invalid token (401):
Response: { "message": "Unauthorized" }
```

## Depends on
None — this is the first issue.

## Acceptance criteria
- `pnpm install` succeeds at the repo root. *(automatic)*
- `pnpm --filter @fintrack/accounts exec tsc --noEmit` passes. *(automatic)*
- `pnpm --filter @fintrack/accounts test` passes. *(automatic)*
- `sls deploy` succeeds for `network` → `cognito` → `database` → `accounts`, in that order. *(manual, user-run)*
- A Cognito test user's token hits `/hello` and gets 200; a request with no token gets 401. *(manual, user-run)*
- `scripts/aws-teardown.sh` removes all four stacks with no orphaned resources left running. *(manual, user-run)*

## Implementation Checklist

- [x] **Repo & Workspace Scaffold** — root `package.json`, `pnpm-workspace.yaml`, `tsconfig.base.json`, `.gitignore`, `.nvmrc` (Node 20), `README.md` skeleton.
- [x] **Shared Package** — `services/shared` (`@fintrack/shared`): logger, error/result helpers. `aws-clients.ts` deliberately deferred — no Lambda in this issue calls an AWS SDK v3 client yet (Cognito auth is handled by the API Gateway authorizer, not code); will be added in the first section that needs a real client.
- [x] **Network Infra** — `infra/network/serverless.yml`: VPC, private subnets, security group.
- [x] **Cognito Infra** — `infra/cognito/serverless.yml`: User Pool + App Client, exported outputs.
- [x] **Database Infra** — `infra/database/serverless.yml`: RDS Postgres free-tier instance in the Phase 0 VPC. Master password revised from RDS-managed Secrets Manager to an SSM SecureString `{{resolve:ssm-secure:...}}` CloudFormation dynamic reference — Secrets Manager has no free tier (~$0.40/mo per secret) and the project's cost target is $0.
- [x] **Accounts Service Stub** — `services/accounts`: `serverless.yml` with a `hello` Lambda wired to a Cognito authorizer (imported User Pool ID + App Client ID — HTTP API JWT authorizers use issuer/audience, not the User Pool ARN), handler, and a test for the stub handler.
- [x] **Teardown Script** — `scripts/aws-teardown.sh`: removes stacks in reverse dependency order.
- [x] **README** — architecture overview, prerequisites (AWS account/IAM user, `aws configure`, billing alarm), and setup/deploy instructions.
