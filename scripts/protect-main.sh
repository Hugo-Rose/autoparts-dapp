#!/usr/bin/env bash
# Applies .github/branch-protection.json to the main branch (needs admin rights on the repo).
# The two required checks are the jobs of .github/workflows/ci.yml, published by GitHub Actions
# (app_id 15368): a PR cannot be merged until both are green.
set -euo pipefail
repo="${1:-$(gh repo view --json nameWithOwner -q .nameWithOwner)}"
root="$(git rev-parse --show-toplevel)"
gh api -X PUT "repos/${repo}/branches/main/protection" \
  -H "Accept: application/vnd.github+json" \
  --input "${root}/.github/branch-protection.json" \
  --jq ".required_status_checks.checks[].context"
