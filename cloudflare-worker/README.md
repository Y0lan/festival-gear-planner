# Cloudflare live sync backend

Tiny Cloudflare Worker + KV API for true cross-device live sync.

## Deploy

```bash
cd /home/yolan/Projects/plateforme-publique/festival-gear-planner/cloudflare-worker
npx wrangler login
npx wrangler kv namespace create PLANNER_KV
# copy the returned id into wrangler.toml
npx wrangler secret put SYNC_TOKEN   # optional but recommended
npx wrangler deploy
```

API:

```bash
# Save
curl -X PUT 'https://festival-gear-planner-sync.<account>.workers.dev/trip/berlin-2026' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <SYNC_TOKEN>' \
  --data @festival-trip-planner.json

# Load
curl 'https://festival-gear-planner-sync.<account>.workers.dev/trip/berlin-2026' \
  -H 'Authorization: Bearer <SYNC_TOKEN>'
```

Frontend integration TODO:
- add endpoint input: Worker URL
- add trip id input
- add optional token input
- PUT plannerData() on save
- GET and normalizeImportedData() on load

