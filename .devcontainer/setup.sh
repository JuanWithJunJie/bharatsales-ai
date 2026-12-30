#!/usr/bin/env bash
# Runs once, when the dev container is created.
set -euo pipefail
cd "$(dirname "$0")/.."

command -v pnpm >/dev/null || sudo corepack enable
pnpm install --frozen-lockfile

copy() { [ -f "$2" ] || cp "$1" "$2"; }
copy server/.env.example server/.env
copy client/.env.example client/.env.local
copy apps/field-pwa/.env.example apps/field-pwa/.env.local
# A real secret for this container, in place of the placeholder.
if grep -q '^JWT_SECRET=change-me' server/.env; then
  sed -i "s#^JWT_SECRET=.*#JWT_SECRET=$(openssl rand -hex 32)#" server/.env
fi

pnpm --filter "@bharatsales/server..." --filter "@bharatsales/api-client" build

cat <<'MSG'

Ready. Next:
  pnpm --filter @bharatsales/server seed   # demo data; it deletes what is in the dev database
  pnpm dev                                  # dashboard 6003, API 6002, field PWA 6001
  pnpm --filter @bharatsales/server test    # API tests, on an in-memory MongoDB
MSG
