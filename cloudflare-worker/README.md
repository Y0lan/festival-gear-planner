# Cloudflare live sync backend

Tiny Cloudflare Worker + KV API for true cross-device live sync.

## Deploy

```bash
cd /home/yolan/Projects/plateforme-publique/festival-gear-planner/cloudflare-worker
npx wrangler login
npx wrangler kv namespace create PLANNER_KV
# copy the returned id into wrangler.toml
npx wrangler deploy
```

API:

```bash
# Save
curl -X PUT 'https://festival-gear-planner-sync.<account>.workers.dev/trip/berlin-2026' \
  -H 'Content-Type: application/json' \
  --data @festival-trip-planner.json

# Load
curl 'https://festival-gear-planner-sync.<account>.workers.dev/trip/berlin-2026'
```

Frontend integration TODO:
- add endpoint input: Worker URL
- add trip id input
- PUT plannerData() on save
- GET and normalizeImportedData() on load

Auth is intentionally off by default for this planner. If you want it private
again, set `REQUIRE_SYNC_TOKEN = "true"` in `wrangler.toml` and configure the
`SYNC_TOKEN` secret.
