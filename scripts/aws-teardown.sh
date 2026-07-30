#!/usr/bin/env bash
set -euo pipefail

# Removes every fintrack stack for a given stage, in reverse dependency
# order. CloudFormation refuses to delete a stack whose Fn::ImportValue
# exports are still consumed by another live stack, so this must be the
# exact reverse of the deploy order (network -> cognito -> database ->
# accounts): accounts imports from cognito, database imports from network.

STAGE="${1:-dev}"
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

STACKS=(
  "services/accounts"
  "infra/database"
  "infra/cognito"
  "infra/network"
)

echo "About to remove the following stacks (stage: ${STAGE}), in this order:"
for stack in "${STACKS[@]}"; do
  echo "  - ${stack}"
done
read -r -p "Continue? [y/N] " confirm
if [[ "${confirm}" != "y" && "${confirm}" != "Y" ]]; then
  echo "Aborted."
  exit 1
fi

for stack in "${STACKS[@]}"; do
  echo ""
  echo "==> Removing ${stack} (stage: ${STAGE})"
  (cd "${ROOT_DIR}/${stack}" && pnpm exec serverless remove --stage "${STAGE}")
done

echo ""
echo "All stacks removed for stage '${STAGE}'."
