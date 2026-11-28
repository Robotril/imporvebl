// Tiny imitation of Supabase PostgREST for app_records, used to test the Supabase store
// path offline: node tests/mock-postgrest.cjs, then start the app with
// SUPABASE_URL=http://localhost:54321 SUPABASE_SECRET_KEY=test-secret NO_PROXY=localhost
// Minimal imitation of PostgREST for app_records: GET (eq/gte filters, Range), POST upsert, DELETE.
const http = require('http');
const rows = new Map(); let calls = 0;
http.createServer((req, res) => {
  calls++;
  if (req.headers.apikey !== 'test-secret') { res.writeHead(401); return res.end('no key'); }
  const u = new URL(req.url, 'http://x');
  if (!u.pathname.endsWith('/rest/v1/app_records')) { res.writeHead(404); return res.end(); }
  const eq = (k) => u.searchParams.get(k)?.replace(/^eq\./, '');
  if (req.method === 'GET') {
    const cf = u.searchParams.get('collection'); const set = cf.startsWith('in.(') ? cf.slice(4, -1).split(',') : [cf.replace(/^eq\./, '')];
    let list = [...rows.values()].filter(r => set.includes(r.collection));
    const gte = u.searchParams.get('created_at'); if (gte) list = list.filter(r => r.created_at >= gte.replace(/^gte\./, ''));
    list.sort((a, b) => a.created_at.localeCompare(b.created_at));
    const [from, to] = (req.headers.range || '0-999').split('-').map(Number);
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify(list.slice(from, to + 1).map(r => ({ collection: r.collection, data: r.data }))));
  }
  let body = ''; req.on('data', d => body += d); req.on('end', () => {
    if (req.method === 'POST') {
      const b = JSON.parse(body); const k = b.collection + '|' + b.id;
      const prev = rows.get(k);
      rows.set(k, { ...b, created_at: prev?.created_at ?? new Date().toISOString() });
      res.writeHead(201); return res.end();
    }
    if (req.method === 'DELETE') { rows.delete(eq('collection') + '|' + decodeURIComponent(eq('id'))); res.writeHead(204); return res.end(); }
    res.writeHead(405); res.end();
  });
}).listen(54321, () => console.log('mock up'));
process.on('SIGTERM', () => { console.log('rows', rows.size, 'calls', calls); process.exit(0); });
