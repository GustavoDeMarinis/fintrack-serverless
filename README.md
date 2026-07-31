# fintrack-serverless

Portfolio project: a personal-finance ledger built as independent AWS serverless microservices, plus an AI assistant service. It's meant to demonstrate depth in Lambda, API Gateway, Cognito, RDS, DynamoDB, S3, EventBridge, and infrastructure-as-code — not a product with real users.

See [CLAUDE.md](CLAUDE.md) for the full stack, hard rules, and conventions this repo follows.

## Architecture

- **One Serverless Framework stack per service.** No shared/monolithic `serverless.yml` — every service under `services/*` and every shared infra piece under `infra/*` deploys independently.
- **Shared infra deploys once, standalone:** `infra/network` (VPC, private subnets, a Lambda security group), `infra/cognito` (User Pool + App Client), `infra/database` (RDS Postgres inside the VPC).
- **Service stacks consume shared infra via CloudFormation cross-stack `Fn::ImportValue`** — never a hardcoded ARN or ID.
- **`services/shared`** (`@fintrack/shared`) is a plain pnpm workspace package (not deployed) with the structured logger and typed `Result`/`ErrorResult` helpers every Lambda handler uses.

Currently deployable:

| Stack | Path | What it is |
|---|---|---|
| `fintrack-network` | `infra/network` | VPC, 2 private subnets, Lambda security group |
| `fintrack-cognito` | `infra/cognito` | Cognito User Pool + App Client |
| `fintrack-database` | `infra/database` | RDS Postgres (free tier), inside the VPC |
| `fintrack-accounts` | `services/accounts` | `GET /hello` stub behind a Cognito JWT authorizer — proves the pipeline end-to-end |

`accounts` is a stub only; real ledger logic and the RDS client choice land in a later issue. `transactions`, `notifications`, `receipts`, and the AI `assistant` service don't exist yet.

## Prerequisites

- **Node 20** (see `.nvmrc` — `nvm use`) and **pnpm** (`packageManager` field in `package.json` pins the version; `corepack enable` will pick it up automatically).
- **An AWS account** with an IAM user/role that has permission to create the resources above (VPC, Cognito, RDS, Lambda, API Gateway, IAM roles, SSM) and credentials configured locally via `aws configure`.
- **A billing alarm before you deploy anything.** These are real, billable resources on a real AWS account (no LocalStack). See **Costs** below before your first deploy.

## Costs

Designed to stay at $0 for light personal testing, but read this before deploying:

- **Free, no caveats:** VPC/subnets/security groups, IAM, Lambda (1M requests + 400,000 GB-s/month, always free), CloudWatch Logs (5GB, always free), Cognito (10,000 MAUs, always free), API Gateway (1M requests/month), SSM Parameter Store (standard parameters). No NAT Gateway is deployed (the usual ~$32+/mo culprit in a VPC setup).
- **RDS (`db.t4g.micro`, 20GB) is free tier *for your account's first 12 months only***, not forever. If your AWS account is older than that (or you're not sure), check **Billing → Free Tier** in the console before deploying `infra/database` — outside the window it runs ~$12-15/mo for as long as the stack stays up.
- **Don't leave `database` deployed when you're not actively testing.** It's the one stack with a real ongoing cost outside the free-tier window; tear it down (`./scripts/aws-teardown.sh`) between sessions if you want to be safe.
- The RDS master password is read from an **SSM SecureString parameter**, not AWS Secrets Manager — Secrets Manager charges ~$0.40/mo per secret with no free tier at all, regardless of usage; SSM standard parameters are free. You create this parameter yourself (see **Deploy** below); this repo's code never generates or sees the password.

## Setup

```bash
nvm use          # Node 20
pnpm install
pnpm typecheck    # tsc --noEmit across every workspace package
pnpm test         # jest across every workspace package
```

## Deploy

Deploys are **manual** — nothing here runs `sls deploy` for you. Stacks must go up in dependency order, since each service imports outputs from the shared infra stacks. Before deploying `infra/database`, create its master password as an SSM SecureString (see **Costs** above for why it's SSM and not Secrets Manager):

```bash
aws ssm put-parameter \
  --name /fintrack/dev/db-master-password \
  --type SecureString \
  --value '<pick-your-own-password>'

cd infra/network      && pnpm exec serverless deploy --stage dev
cd infra/cognito      && pnpm exec serverless deploy --stage dev
cd infra/database     && pnpm exec serverless deploy --stage dev
cd services/accounts  && pnpm exec serverless deploy --stage dev
```

## Smoke test

Create a test user and confirm the Cognito → API Gateway → Lambda path actually works end-to-end.

```bash
# Values you need: UserPoolId + UserPoolClientId (from the cognito stack outputs),
# and the HTTP API endpoint (from the accounts stack outputs).
aws cloudformation describe-stacks --stack-name fintrack-cognito-dev --query "Stacks[0].Outputs"
aws cloudformation describe-stacks --stack-name fintrack-accounts-dev --query "Stacks[0].Outputs"

# Create a test user (no email verification flow needed for local testing)
aws cognito-idp admin-create-user \
  --user-pool-id <UserPoolId> \
  --username test@example.com \
  --user-attributes Name=email,Value=test@example.com Name=email_verified,Value=true \
  --message-action SUPPRESS

aws cognito-idp admin-set-user-password \
  --user-pool-id <UserPoolId> \
  --username test@example.com \
  --password 'TempPass123!' \
  --permanent

# Log in (the App Client has no secret, so the public, non-admin flow works)
aws cognito-idp initiate-auth \
  --client-id <UserPoolClientId> \
  --auth-flow USER_PASSWORD_AUTH \
  --auth-parameters USERNAME=test@example.com,PASSWORD='TempPass123!'
# -> take AuthenticationResult.IdToken from the response

curl -i "<HttpApiEndpoint>/hello" \
  -H "Authorization: Bearer <IdToken>"
# expect: 200 { "message": "hello from fintrack" }

curl -i "<HttpApiEndpoint>/hello"
# expect: 401 { "message": "Unauthorized" }
```

## Teardown

```bash
./scripts/aws-teardown.sh dev
```

Removes `accounts` → `database` → `cognito` → `network`, the exact reverse of deploy order (CloudFormation won't delete a stack whose exports another live stack still imports). Prompts for confirmation before touching anything.

## Status

Foundation scaffold ([ISSUE-01](issues/ISSUE-01-foundation-scaffold.md)) — workspace, shared package, network/Cognito/database infra, and the `accounts` stub. Real ledger logic, the RDS client decision, and the remaining services come in later issues.
