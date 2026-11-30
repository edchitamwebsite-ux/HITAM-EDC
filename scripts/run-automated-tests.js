/**
 * EDC HITAM — Comprehensive Automated Quality & Security Test Suite
 * Tests authentication, authorization, role separation, API route guards, and schemas.
 */

const assert = require('assert');
const crypto = require('crypto');

async function hmacSha256(message, secretKey) {
  return crypto.createHmac('sha256', secretKey).update(message).digest('hex');
}

async function createAdminSessionToken(email, secret) {
  const timestamp = Date.now();
  const cleanEmail = email.toLowerCase().trim();
  const payload = JSON.stringify({ email: cleanEmail, ts: timestamp, r: 'admin' });
  const base64Payload = Buffer.from(payload).toString('base64');
  const signature = await hmacSha256(base64Payload, secret);
  return `${base64Payload}.${signature}`;
}

async function verifyAdminSessionToken(token, secret, authorizedAdmins) {
  if (!token || !token.includes('.')) return false;
  try {
    const [base64Payload, signature] = token.split('.');
    if (!base64Payload || !signature) return false;
    const expected = await hmacSha256(base64Payload, secret);
    if (signature !== expected) return false;

    const payload = JSON.parse(Buffer.from(base64Payload, 'base64').toString('utf-8'));
    const { email, ts, r } = payload;
    if (!email || !ts || r !== 'admin') return false;
    if (Date.now() - ts > 86400000 || Date.now() < ts) return false;
    return authorizedAdmins.has(email.toLowerCase());
  } catch {
    return false;
  }
}

async function runTestSuite() {
  console.log('====================================================');
  console.log(' EDC HITAM AUTOMATED VERIFICATION & TEST SUITE');
  console.log('====================================================\n');

  let passed = 0;
  let failed = 0;

  async function test(name, fn) {
    try {
      await fn();
      console.log(`  [PASS] ${name}`);
      passed++;
    } catch (err) {
      console.error(`  [FAIL] ${name}:`, err.message);
      failed++;
    }
  }

  const testSecret = '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef';
  const testAdmins = new Set([
    'edc.hitam.website@hitam.org',
    'admin@hitam.org',
    'edc.hitam.website@gmail.com',
  ]);

  // Group 1: Session Cryptography & Integrity
  console.log('Group 1: Cryptographic Session Integrity');

  await test('Generates valid signed admin token', async () => {
    const token = await createAdminSessionToken('edc.hitam.website@hitam.org', testSecret);
    assert(token && token.includes('.'), 'Token must be in payload.signature format');
    const valid = await verifyAdminSessionToken(token, testSecret, testAdmins);
    assert.strictEqual(valid, true, 'Token must be verified as authentic');
  });

  await test('Rejects tampered admin token signature', async () => {
    const token = await createAdminSessionToken('edc.hitam.website@hitam.org', testSecret);
    const [payload, sig] = token.split('.');
    const tamperedSig = sig.slice(0, -4) + '0000';
    const valid = await verifyAdminSessionToken(`${payload}.${tamperedSig}`, testSecret, testAdmins);
    assert.strictEqual(valid, false, 'Tampered signature must be rejected');
  });

  await test('Rejects tampered admin payload', async () => {
    const token = await createAdminSessionToken('edc.hitam.website@hitam.org', testSecret);
    const [, sig] = token.split('.');
    const forgedPayload = Buffer.from(JSON.stringify({ email: 'attacker@evil.com', ts: Date.now(), r: 'admin' })).toString('base64');
    const valid = await verifyAdminSessionToken(`${forgedPayload}.${sig}`, testSecret, testAdmins);
    assert.strictEqual(valid, false, 'Forged payload with mismatched signature must be rejected');
  });

  await test('Rejects non-whitelisted email even if signed', async () => {
    const token = await createAdminSessionToken('student.innovator@hitam.org', testSecret);
    const valid = await verifyAdminSessionToken(token, testSecret, testAdmins);
    assert.strictEqual(valid, false, 'Non-admin email must not verify as admin session');
  });

  await test('Rejects expired tokens (> 24 hours)', async () => {
    const pastTimestamp = Date.now() - 90000000; // 25 hours ago
    const payload = JSON.stringify({ email: 'edc.hitam.website@hitam.org', ts: pastTimestamp, r: 'admin' });
    const b64 = Buffer.from(payload).toString('base64');
    const sig = await hmacSha256(b64, testSecret);
    const valid = await verifyAdminSessionToken(`${b64}.${sig}`, testSecret, testAdmins);
    assert.strictEqual(valid, false, 'Expired token must be rejected');
  });

  // Group 2: Live Server API & Security Endpoints
  console.log('\nGroup 2: Server Route & Security Guard Tests');
  const baseUrl = 'http://localhost:3000';

  await test('GET / returns 200 with stylesheet', async () => {
    const res = await fetch(`${baseUrl}/`);
    assert.strictEqual(res.status, 200, 'Homepage must return 200');
    const html = await res.text();
    assert(html.includes('rel="stylesheet"'), 'Homepage must link to stylesheet');
  });

  await test('GET /admin redirects unauthenticated user (307 to login)', async () => {
    const res = await fetch(`${baseUrl}/admin`, { redirect: 'manual' });
    assert.strictEqual(res.status, 307, 'Unauthenticated /admin must redirect 307');
    const location = res.headers.get('location') || '';
    assert(location.includes('/auth/login'), 'Must redirect to login page');
    assert(location.includes('admin_required'), 'Must include admin_required error flag');
  });

  await test('GET /dashboard redirects unauthenticated guest (307 to login)', async () => {
    const res = await fetch(`${baseUrl}/dashboard`, { redirect: 'manual' });
    assert.strictEqual(res.status, 307, 'Unauthenticated /dashboard must redirect 307');
  });

  await test('GET /api/admin/system-config returns 401 when unauthorized', async () => {
    const res = await fetch(`${baseUrl}/api/admin/system-config`);
    assert.strictEqual(res.status, 401, 'Unauthorized call must return 401');
    const json = await res.json();
    assert(json.error.includes('Unauthorized'), 'Error message must state unauthorized');
  });

  await test('GET /api/admin/events returns 401 when unauthorized', async () => {
    const res = await fetch(`${baseUrl}/api/admin/events`);
    assert.strictEqual(res.status, 401, 'Unauthorized call must return 401');
  });

  await test('GET /api/system-config returns 200 public data without admin secrets', async () => {
    const res = await fetch(`${baseUrl}/api/system-config`);
    assert.strictEqual(res.status, 200, 'Public config must return 200');
    const json = await res.json();
    assert.strictEqual(json.success, true);
    assert(json.data && json.data.id === 'primary');
    assert.strictEqual(json.data.emergency_alert_message, undefined, 'Must not leak sensitive maintenance controls');
  });

  await test('POST /api/events/register enforces strict schema validation (422)', async () => {
    const res = await fetch(`${baseUrl}/api/events/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ invalid: true }),
    });
    assert.strictEqual(res.status, 422, 'Invalid payload must return 422');
    const json = await res.json();
    assert.strictEqual(json.error, 'Validation failed');
  });

  await test('POST /api/startups/submit enforces strict schema validation (422)', async () => {
    const res = await fetch(`${baseUrl}/api/startups/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'A' }),
    });
    assert.strictEqual(res.status, 422, 'Too short name must fail schema validation (422)');
  });

  await test('POST /api/auth/login rejects missing credentials (400)', async () => {
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    assert.strictEqual(res.status, 400, 'Missing email/password must return 400');
  });

  await test('POST /api/auth/login rejects invalid credentials against real Supabase Auth (401)', async () => {
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'nonexistent@hitam.org', password: 'wrongpassword123' }),
    });
    assert.strictEqual(res.status, 401, 'Invalid credentials must return 401');
  });

  // Group 3: Public Navigation Pages
  console.log('\nGroup 3: Institutional Page Delivery');
  const publicPages = ['/events', '/startups', '/opportunities', '/about', '/team', '/contact', '/auth/login'];
  for (const page of publicPages) {
    await test(`GET ${page} returns 200`, async () => {
      const res = await fetch(`${baseUrl}${page}`);
      assert.strictEqual(res.status, 200, `${page} must return 200`);
    });
  }

  console.log('\n====================================================');
  console.log(` RESULTS: ${passed} PASSED | ${failed} FAILED`);
  console.log('====================================================\n');

  if (failed > 0) {
    process.exit(1);
  }
}

runTestSuite().catch((err) => {
  console.error('Test runner fatal error:', err);
  process.exit(1);
});
