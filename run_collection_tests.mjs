import fs from 'fs';

const collection = JSON.parse(fs.readFileSync('kt3_Postman_collection.json', 'utf8'));

const results = [];
let total = 0;
let passed = 0;

function check(condition, name) {
  total += 1;
  if (condition) {
    passed += 1;
    return { name, ok: true };
  }
  return { name, ok: false };
}

for (const item of collection.item) {
  const req = item.request;
  const opts = {
    method: req.method,
    headers: Object.fromEntries((req.header || []).map(h => [h.key, h.value]))
  };
  if (req.body?.mode === 'raw') opts.body = req.body.raw;

  const res = await fetch(req.url.raw, opts);
  let json;
  try { json = await res.json(); } catch { json = null; }

  const itemRes = { name: item.name, tests: [] };
  if (item.name === 'GET /posts') {
    itemRes.tests.push(check(res.status === 200, 'Status code is 200'));
    itemRes.tests.push(check(Array.isArray(json) && json.length > 0, 'Response is an array with at least 1 item'));
  } else if (item.name === 'GET /posts/1') {
    itemRes.tests.push(check(res.status === 200, 'Status code is 200'));
    itemRes.tests.push(check(json && 'id' in json && 'title' in json && 'body' in json, 'Post has expected fields'));
  } else if (item.name === 'POST /posts') {
    itemRes.tests.push(check(res.status === 201, 'Status code is 201'));
    itemRes.tests.push(check(json?.title === 'diploma', 'Created resource contains title'));
  } else if (item.name === 'PUT /posts/1') {
    itemRes.tests.push(check(res.status === 200, 'Status code is 200'));
    itemRes.tests.push(check(json?.title === 'updated title' && json?.id === 1, 'Resource is updated in response'));
  } else if (item.name === 'DELETE /posts/1') {
    itemRes.tests.push(check(res.status === 200, 'Status code is 200'));
  }
  results.push(itemRes);
}

console.log('Collection:', collection.info.name);
for (const r of results) {
  console.log(`\n${r.name}`);
  for (const t of r.tests) {
    console.log(`  ${t.ok ? '✓' : '✗'} ${t.name}`);
  }
}

console.log(`\nSummary: ${passed}/${total} tests passed`);
if (passed !== total) process.exit(1);
