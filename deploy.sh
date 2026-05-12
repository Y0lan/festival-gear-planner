#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"

# Requires a valid Vercel login or token.
# Interactive login: npx vercel login
# Token mode: VERCEL_TOKEN=... ./deploy.sh

if [[ -n "${VERCEL_TOKEN:-}" ]]; then
  npx --yes vercel --prod --yes --token "$VERCEL_TOKEN"
else
  npx --yes vercel --prod --yes
fi
