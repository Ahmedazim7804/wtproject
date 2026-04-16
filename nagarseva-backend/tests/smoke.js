const assert = require('assert');

const API_BASE = process.env.SMOKE_API_BASE || 'http://localhost:5000';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, options);
  const contentType = res.headers.get('content-type') || '';
  const body = contentType.includes('application/json')
    ? await res.json()
    : await res.text();
  return { res, body };
}

async function run() {
  const health = await request('/');
  assert.strictEqual(health.res.status, 200, 'health check should return 200');
  assert.ok(
    typeof health.body?.message === 'string' && health.body.message.includes('NagarSeva'),
    'health response should include NagarSeva message'
  );

  const issues = await request('/api/issues?limit=3');
  assert.strictEqual(issues.res.status, 200, 'issues endpoint should return 200');
  assert.ok(Array.isArray(issues.body), 'issues response should be an array');

  const leaderboard = await request('/api/users/leaderboard?limit=5');
  assert.strictEqual(leaderboard.res.status, 200, 'leaderboard endpoint should return 200');
  assert.ok(Array.isArray(leaderboard.body), 'leaderboard response should be an array');

  console.log('Smoke tests passed.');
}

run().catch((error) => {
  console.error('Smoke tests failed:', error.message);
  process.exit(1);
});
