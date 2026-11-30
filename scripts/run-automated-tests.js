/**
 * EDC HITAM — Comprehensive Automated Quality & Security Verification Suite
 * Tests cryptographic tokens, role separation, student team APIs, privacy safeguards,
 * gallery management, and institutional content integrity.
 */

const assert = require('assert');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

function getEnvConfig() {
  const env = {};
  const envPath = path.resolve(process.cwd(), '.env.local');
  if (fs.existsSync(envPath)) {
    fs.readFileSync(envPath, 'utf8').split('\n').forEach(line => {
      const trimmed = line.trim();
      if (trimmed && !trimmed.startsWith('#') && trimmed.includes('=')) {
        const idx = trimmed.indexOf('=');
        const k = trimmed.slice(0, idx).trim();
        const v = trimmed.slice(idx + 1).trim().replace(/^["']|["']$/g, '');
        env[k] = v;
      }
    });
  }
  return env;
}

const env = getEnvConfig();
const adminSecret = env.ADMIN_SESSION_SECRET || (env.SUPABASE_SERVICE_ROLE_KEY ? env.SUPABASE_SERVICE_ROLE_KEY + '-admin-sec-digest' : 'edc-hitam-dev-only-local-secret-do-not-use-in-prod');
const studentSecret = env.STUDENT_SESSION_SECRET || (adminSecret + '-student-salt');

async function hmacSha256(message, secretKey) {
  return crypto.createHmac('sha256', secretKey).update(message).digest('hex');
}

async function createAdminSessionToken(email, secret = adminSecret) {
  const timestamp = Date.now();
  const cleanEmail = email.toLowerCase().trim();
  const payload = JSON.stringify({ email: cleanEmail, ts: timestamp, r: 'admin' });
  const base64Payload = Buffer.from(payload).toString('base64');
  const signature = await hmacSha256(base64Payload, secret);
  return `${base64Payload}.${signature}`;
}

async function verifyAdminSessionToken(token, secret = adminSecret, authorizedAdmins = new Set(['edc.hitam.website@hitam.org', 'admin@hitam.org', 'edc.hitam.website@gmail.com'])) {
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

async function createStudentSessionToken(email, userId, secret = studentSecret) {
  const timestamp = Date.now();
  const cleanEmail = email.toLowerCase().trim();
  const payload = JSON.stringify({ email: cleanEmail, uid: userId, ts: timestamp, r: 'student' });
  const base64Payload = Buffer.from(payload).toString('base64');
  const signature = await hmacSha256(base64Payload, secret);
  return `${base64Payload}.${signature}`;
}

async function verifyStudentSessionToken(token, secret = studentSecret) {
  if (!token || !token.includes('.')) return { valid: false };
  try {
    const [base64Payload, signature] = token.split('.');
    if (!base64Payload || !signature) return { valid: false };
    const expected = await hmacSha256(base64Payload, secret);
    if (signature !== expected) return { valid: false };

    const payload = JSON.parse(Buffer.from(base64Payload, 'base64').toString('utf-8'));
    const { email, uid, ts, r } = payload;
    if (!email || !ts || r !== 'student') return { valid: false };
    if (Date.now() - ts > 604800000 || Date.now() < ts) return { valid: false };
    return { valid: true, email, userId: uid };
  } catch {
    return { valid: false };
  }
}

async function runTestSuite() {
  console.log('================================================================');
  console.log(' EDC HITAM — POST-AUDIT REMEDIATION AUTOMATED TEST SUITE');
  console.log('================================================================\n');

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

  const baseUrl = 'http://localhost:3000';

  // ==========================================================================
  // GROUP 1: Cryptographic Session Integrity & Security
  // ==========================================================================
  console.log('--- Group 1: Cryptographic Session Integrity ---');

  await test('Generates and verifies valid signed admin token', async () => {
    const token = await createAdminSessionToken('edc.hitam.website@hitam.org');
    const valid = await verifyAdminSessionToken(token);
    assert.strictEqual(valid, true, 'Token must verify as authentic');
  });

  await test('Rejects tampered admin token signature', async () => {
    const token = await createAdminSessionToken('edc.hitam.website@hitam.org');
    const [payload, sig] = token.split('.');
    const tampered = `${payload}.${sig.slice(0, -4)}0000`;
    const valid = await verifyAdminSessionToken(tampered);
    assert.strictEqual(valid, false, 'Tampered signature must fail verification');
  });

  await test('Generates and verifies valid signed student token', async () => {
    const token = await createStudentSessionToken('student.innovator@hitam.org', 'usr-test-123');
    const res = await verifyStudentSessionToken(token);
    assert.strictEqual(res.valid, true);
    assert.strictEqual(res.email, 'student.innovator@hitam.org');
  });

  await test('Rejects expired student token (> 7 days)', async () => {
    const expiredTimestamp = Date.now() - 700000000;
    const payload = JSON.stringify({ email: 'student@hitam.org', uid: 'usr-1', ts: expiredTimestamp, r: 'student' });
    const b64 = Buffer.from(payload).toString('base64');
    const sig = await hmacSha256(b64, studentSecret);
    const res = await verifyStudentSessionToken(`${b64}.${sig}`);
    assert.strictEqual(res.valid, false, 'Expired token must be rejected');
  });

  // ==========================================================================
  // GROUP 2: Role Separation & Route Authorization Guards
  // ==========================================================================
  console.log('\n--- Group 2: Role Separation & Route Authorization ---');

  await test('GET / returns 200 with institutional styling', async () => {
    const res = await fetch(`${baseUrl}/`);
    assert.strictEqual(res.status, 200);
    const html = await res.text();
    assert(html.includes('EDC HITAM') || html.includes('HITAM'), 'Homepage contains EDC branding');
  });

  await test('GET /admin redirects unauthenticated user (307 to login)', async () => {
    const res = await fetch(`${baseUrl}/admin`, { redirect: 'manual' });
    assert.strictEqual(res.status, 307);
    const loc = res.headers.get('location') || '';
    assert(loc.includes('/auth/login'), 'Must redirect to login');
  });

  await test('GET /dashboard redirects unauthenticated user (307 to login)', async () => {
    const res = await fetch(`${baseUrl}/dashboard`, { redirect: 'manual' });
    assert.strictEqual(res.status, 307);
  });

  await test('GET /api/admin/events returns 401 when unauthorized', async () => {
    const res = await fetch(`${baseUrl}/api/admin/events`);
    assert.strictEqual(res.status, 401);
  });

  await test('GET /api/admin/assets returns 401 when unauthenticated', async () => {
    const res = await fetch(`${baseUrl}/api/admin/assets`);
    assert.strictEqual(res.status, 401);
  });

  await test('GET /api/admin/assets returns 200 with valid admin token', async () => {
    const adminToken = await createAdminSessionToken('edc.hitam.website@hitam.org');
    const res = await fetch(`${baseUrl}/api/admin/assets`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.strictEqual(res.status, 200);
    const json = await res.json();
    assert.strictEqual(json.success, true);
    assert(Array.isArray(json.assets));
  });

  // ==========================================================================
  // GROUP 3: Task 1 — Student Team Joining API (/api/events/teams/join)
  // ==========================================================================
  console.log('\n--- Group 3: Task 1 — Secure Student Team Joining ---');

  await test('POST /api/events/teams/join blocks unauthenticated requests (401)', async () => {
    const res = await fetch(`${baseUrl}/api/events/teams/join`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ invite_code: 'EDC-TEST' }),
    });
    assert.strictEqual(res.status, 401);
    const json = await res.json();
    assert(json.error.includes('Authentication required'));
  });

  await test('POST /api/events/teams/join validates input schema (422)', async () => {
    const studentToken = await createStudentSessionToken('student1@hitam.org', 'u-1');
    const res = await fetch(`${baseUrl}/api/events/teams/join`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${studentToken}`,
      },
      body: JSON.stringify({}), // Missing invite_code
    });
    assert.strictEqual(res.status, 422);
  });

  await test('POST /api/events/teams/join returns 404 for invalid invite code', async () => {
    const studentToken = await createStudentSessionToken('student2@hitam.org', 'u-2');
    const res = await fetch(`${baseUrl}/api/events/teams/join`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${studentToken}`,
      },
      body: JSON.stringify({ invite_code: 'EDC-NONEXISTENT-CODE-999' }),
    });
    assert.strictEqual(res.status, 404);
    const json = await res.json();
    assert(json.error.includes('No active team found'));
  });

  await test('POST /api/events/teams/join rate limits brute force attempts (429)', async () => {
    const studentToken = await createStudentSessionToken('student3@hitam.org', 'u-3');
    // Fire 6 consecutive invalid attempts from this IP
    let lastStatus = 0;
    for (let i = 0; i < 6; i++) {
      const res = await fetch(`${baseUrl}/api/events/teams/join`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${studentToken}`,
          'X-Forwarded-For': '192.168.100.42', // Isolated test IP
        },
        body: JSON.stringify({ invite_code: `EDC-BRUTE-${i}` }),
      });
      lastStatus = res.status;
    }
    assert.strictEqual(lastStatus, 429, 'Sixth invalid attempt must trigger 429 Rate Limit');
  });

  // ==========================================================================
  // GROUP 4: Task 2 — Student Information Protection & /api/events/teams/my
  // ==========================================================================
  console.log('\n--- Group 4: Task 2 — Student Information Protection ---');

  await test('GET /api/events/teams/my blocks anonymous visitors (401)', async () => {
    const res = await fetch(`${baseUrl}/api/events/teams/my`);
    assert.strictEqual(res.status, 401, 'Anonymous request must return 401');
  });

  await test('GET /api/events/teams/my returns role-scoped teams for student (200)', async () => {
    const studentToken = await createStudentSessionToken('fresh.student@hitam.org', 'u-fresh');
    const res = await fetch(`${baseUrl}/api/events/teams/my`, {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    assert.strictEqual(res.status, 200);
    const json = await res.json();
    assert.strictEqual(json.role, 'student');
    assert(Array.isArray(json.teams));
  });

  await test('GET /api/events/teams/my returns all teams for admin (200)', async () => {
    const adminToken = await createAdminSessionToken('edc.hitam.website@hitam.org');
    const res = await fetch(`${baseUrl}/api/events/teams/my`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.strictEqual(res.status, 200);
    const json = await res.json();
    assert.strictEqual(json.role, 'admin');
    assert(Array.isArray(json.teams));
  });

  // ==========================================================================
  // GROUP 5: Task 4 — Event Gallery Management
  // ==========================================================================
  console.log('\n--- Group 5: Task 4 — Gallery Media Management ---');

  await test('POST /api/admin/gallery/upload blocks unauthenticated callers (401)', async () => {
    const res = await fetch(`${baseUrl}/api/admin/gallery/upload`, {
      method: 'POST',
      body: new FormData(),
    });
    assert.strictEqual(res.status, 401);
  });

  await test('POST /api/admin/gallery/upload rejects missing file (400)', async () => {
    const adminToken = await createAdminSessionToken('edc.hitam.website@hitam.org');
    const form = new FormData();
    form.append('caption', 'Test');
    const res = await fetch(`${baseUrl}/api/admin/gallery/upload`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: form,
    });
    assert.strictEqual(res.status, 400);
    const json = await res.json();
    assert(json.error.includes('No file provided'));
  });

  // ==========================================================================
  // GROUP 6: Task 5 — Institutional Content Cleanliness & Verification
  // ==========================================================================
  console.log('\n--- Group 6: Task 5 — Institutional Content Cleanliness ---');

  const unverifiedTargets = [
    '5-star',
    'we hub',
    'msme',
    'niti aayog',
    'cie iiit',
    '20,000+ sq.ft',
    'venture syndicate',
    'deeptech venture partner',
  ];

  function scanDirectoryForUnverifiedClaims(dir, targetWords) {
    const results = [];
    const entries = fs.readdirSync(dir);
    for (const entry of entries) {
      const fullPath = path.join(dir, entry);
      const stat = fs.statSync(fullPath);
      if (stat.isDirectory()) {
        results.push(...scanDirectoryForUnverifiedClaims(fullPath, targetWords));
      } else if (entry.endsWith('.tsx') || entry.endsWith('.ts')) {
        const text = fs.readFileSync(fullPath, 'utf8').toLowerCase();
        for (const target of targetWords) {
          if (text.includes(target)) {
            results.push({ file: fullPath, target });
          }
        }
      }
    }
    return results;
  }

  await test('Zero unverified institutional claims across src/', async () => {
    const foundViolations = scanDirectoryForUnverifiedClaims(path.resolve(process.cwd(), 'src'), unverifiedTargets);
    if (foundViolations.length > 0) {
      const summary = foundViolations.map(v => `${v.target} in ${path.basename(v.file)}`).join(', ');
      assert.fail(`Found unverified claims in codebase: ${summary}`);
    }
    assert.strictEqual(foundViolations.length, 0, 'No unverified claims must remain in src/');
  });

  // ==========================================================================
  // GROUP 7: Public Institutional Navigation Delivery
  // ==========================================================================
  console.log('\n--- Group 7: Public Institutional Navigation Delivery ---');

  const institutionalPages = [
    '/',
    '/events',
    '/startups',
    '/opportunities',
    '/about',
    '/team',
    '/contact',
    '/auth/login',
  ];

  for (const page of institutionalPages) {
    await test(`GET ${page} returns 200 OK`, async () => {
      const res = await fetch(`${baseUrl}${page}`);
      assert.strictEqual(res.status, 200, `${page} must return 200`);
    });
  }

  // ==========================================================================
  // Summary
  // ==========================================================================
  console.log('\n================================================================');
  console.log(` FINAL RESULTS: ${passed} PASSED | ${failed} FAILED`);
  console.log('================================================================\n');

  if (failed > 0) {
    process.exit(1);
  }
}

runTestSuite().catch((err) => {
  console.error('Fatal execution error in test runner:', err);
  process.exit(1);
});
