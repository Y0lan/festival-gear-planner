const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, PUT, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Max-Age': '86400',
};

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, 'Content-Type': 'application/json; charset=utf-8' },
  });
}

function authorized(request, env, tripId) {
  if (tripId === 'berlin-2026') return true;
  if (!env.SYNC_TOKEN) return true;
  const h = request.headers.get('Authorization') || '';
  return h === `Bearer ${env.SYNC_TOKEN}`;
}

function tripIdFor(url) {
  const id = url.pathname.split('/').filter(Boolean)[1] || 'default';
  if (!/^[a-zA-Z0-9_-]{1,80}$/.test(id)) return null;
  return id;
}

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') return new Response(null, { headers: cors });
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/trip/')) return json({ error: 'Use /trip/<id>' }, 404);
    const tripId = tripIdFor(url);
    if (!tripId) return json({ error: 'Invalid trip id' }, 400);
    const key = `trip:${tripId}`;
    if (!authorized(request, env, tripId)) return json({ error: 'Unauthorized' }, 401);

    if (request.method === 'GET') {
      const value = await env.PLANNER_KV.get(key, 'json');
      if (!value) return json({ error: 'Not found' }, 404);
      return json(value);
    }

    if (request.method === 'PUT') {
      const body = await request.json();
      if (!body || !Array.isArray(body.items)) return json({ error: 'Expected planner JSON with items[]' }, 400);
      body.updatedAt = new Date().toISOString();
      await env.PLANNER_KV.put(key, JSON.stringify(body));
      return json({ ok: true, updatedAt: body.updatedAt });
    }

    return json({ error: 'Method not allowed' }, 405);
  },
};
