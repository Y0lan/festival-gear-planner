import fs from 'node:fs';
import assert from 'node:assert/strict';

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const worker = fs.readFileSync(new URL('../cloudflare-worker/src/worker.js', import.meta.url), 'utf8');

const scriptMatch = html.match(/<script>([\s\S]*)<\/script>\s*<\/body>/);
assert.ok(scriptMatch, 'index.html should contain one inline app script');
assert.doesNotThrow(() => new Function(scriptMatch[1]), 'inline app script should parse');

assert.ok(
  html.includes('sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY='),
  'Leaflet CSS integrity must match the CDN file so map tiles keep their layout styles',
);
assert.ok(
  html.includes('id="hotelMapHotel"'),
  'hotel map should expose a dedicated selected-hotel control instead of hiding it in the side panel',
);
assert.ok(
  html.includes('#hotelMap .leaflet-pane'),
  'hotel map should include critical Leaflet layout CSS as a fallback if external CSS is blocked',
);
assert.ok(
  html.includes('<title>Berlin / Fusion Trip Planner</title>'),
  'page title should reflect the current trip-planning scope',
);
assert.ok(
  html.includes('<section class="gear-section collapsed" id="gear">'),
  'gear/item list should default to a collapsed section so events and hotels are visible sooner',
);
assert.ok(
  html.includes('toggleGearBtn.onclick = toggleGearList'),
  'collapsed gear section should still be expandable',
);
assert.ok(
  html.includes('id="toolsHeroBtn"'),
  'sync/export tools should remain reachable while the gear list is collapsed',
);
assert.ok(
  html.includes('.btn { min-height: 42px; display:inline-flex; align-items:center; justify-content:center;'),
  'all app buttons should center their labels consistently across button and anchor elements',
);

assert.ok(
  html.includes('Sync token optionnel'),
  'UI should make the Cloudflare sync token explicitly optional',
);
assert.equal(
  html.includes("throw new Error('Sync token requis')"),
  false,
  'frontend must not block Cloudflare sync just because the token field is empty',
);
assert.equal(
  html.includes('config.token && config.endpoint && config.trip'),
  false,
  'boot-time Cloudflare auto-load should require endpoint + trip, not token',
);
assert.match(
  html,
  /function normalizeLiveToken\(token\)/,
  'frontend should normalize optional token input, including pasted Bearer values',
);
assert.ok(
  html.includes('const HAD_LOCAL_DATA = Boolean('),
  'frontend should detect pre-existing local planner data before cloud load can overwrite it',
);
assert.match(
  html,
  /function mergeCurrentUserItems\(importedItems, currentItems\)/,
  'frontend should merge cloud catalog updates with local item selections',
);
assert.match(
  html,
  /applyImportedData\(data, \{preserveLocal:true\}\)/,
  'Cloudflare live loads should preserve local selections before saving back to cloud',
);
assert.match(
  html,
  /fresh\.choices\.push\(restored\)/,
  'catalog migration should keep a previously selected non-generic choice even if it no longer exists in defaults',
);

assert.match(
  worker,
  /REQUIRE_SYNC_TOKEN/,
  'worker should gate token auth behind an explicit REQUIRE_SYNC_TOKEN flag',
);
assert.match(
  worker,
  /if \(!requiresToken\(env\)\) return true;/,
  'worker should stay public by default even if a stale SYNC_TOKEN secret exists',
);
