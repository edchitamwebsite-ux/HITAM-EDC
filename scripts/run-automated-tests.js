/**
 * EDC HITAM — Comprehensive Automated Quality, Security & Concurrency Verification Suite
 * Tests cryptographic tokens, constant-time validation, role separation, atomic student team joins,
 * concurrency race conditions, privacy safeguards, and institutional content integrity.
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

function constantTimeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  if (a.length !== b.length) return false;
  let mismatch = 0;
  for (let i = 0; i < a.length; i++) {
    mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return mismatch === 0;
}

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
    if (!constantTimeEqual(signature, expected)) return false;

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
    if (!constantTimeEqual(signature, expected)) return { valid: false };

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
  console.log(' EDC HITAM — REMEDIATION VERIFICATION & CONCURRENCY TEST SUITE');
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
  // GROUP 1: Cryptographic Session Integrity & Constant-Time Validation
  // ==========================================================================
  console.log('--- Group 1: Cryptographic Session Integrity & Constant-Time Checks ---');

  await test('constantTimeEqual returns true for identical signatures', async () => {
    const sig1 = 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855';
    const sig2 = 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855';
    assert.strictEqual(constantTimeEqual(sig1, sig2), true);
  });

  await test('constantTimeEqual returns false for different signatures of same length', async () => {
    const sig1 = 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855';
    const sig2 = 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b850';
    assert.strictEqual(constantTimeEqual(sig1, sig2), false);
  });

  await test('constantTimeEqual returns false for differing length inputs', async () => {
    const sig1 = 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855';
    const sig2 = 'short';
    assert.strictEqual(constantTimeEqual(sig1, sig2), false);
  });

  await test('Generates and verifies valid signed admin token using constant-time check', async () => {
    const token = await createAdminSessionToken('edc.hitam.website@hitam.org');
    const valid = await verifyAdminSessionToken(token);
    assert.strictEqual(valid, true, 'Admin token must verify as authentic');
  });

  await test('Rejects tampered admin token signature in constant time', async () => {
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
  // GROUP 3: Task 1 & Task 2 — Secure Student Team Joining & Concurrency
  // ==========================================================================
  console.log('\n--- Group 3: Task 1 & 2 — Student Team Joining & Concurrency ---');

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
        'X-Forwarded-For': '10.0.1.10',
      },
      body: JSON.stringify({ invite_code: 'EDC-NONEXISTENT-CODE-999' }),
    });
    assert.strictEqual(res.status, 404);
    const json = await res.json();
    assert(json.error.includes('No active team found'));
  });

  await test('POST /api/events/teams/join permits 5 failed attempts and blocks on 6th attempt (429)', async () => {
    const studentToken = await createStudentSessionToken('student3@hitam.org', 'u-3');
    const testIp = '192.168.200.77';
    const statuses = [];
    for (let i = 0; i < 6; i++) {
      const res = await fetch(`${baseUrl}/api/events/teams/join`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${studentToken}`,
          'X-Forwarded-For': testIp,
        },
        body: JSON.stringify({ invite_code: `EDC-INV-${i}` }),
      });
      statuses.push(res.status);
    }
    assert.strictEqual(statuses[4], 404, 'Fifth attempt must still be permitted (404)');
    assert.strictEqual(statuses[5], 429, 'Sixth attempt must trigger rate limit (429)');
  });

  await test('Rate limit is isolated per client IP (different IP is unblocked)', async () => {
    const studentToken = await createStudentSessionToken('student4@hitam.org', 'u-4');
    // An innocent IP must not be blocked by the previous attacker's failures
    const res = await fetch(`${baseUrl}/api/events/teams/join`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${studentToken}`,
        'X-Forwarded-For': '192.168.200.88', // Distinct IP
      },
      body: JSON.stringify({ invite_code: 'EDC-DIFFERENT-CODE' }),
    });
    // Should be 404 (not found), NOT 429 (rate-limited)
    assert.strictEqual(res.status, 404, 'Different IP must not inherit another user rate limit');
  });

  await test('Concurrency Test: Simultaneous requests with conflicting identity are handled safely', async () => {
    const token = await createStudentSessionToken('concurrent.student@hitam.org', 'u-conc');
    // Fire 2 simultaneous requests with the same student token to test concurrent response integrity
    const [res1, res2] = await Promise.all([
      fetch(`${baseUrl}/api/events/teams/join`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
          'X-Forwarded-For': '10.5.0.1',
        },
        body: JSON.stringify({ invite_code: 'EDC-CF84' }),
      }),
      fetch(`${baseUrl}/api/events/teams/join`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
          'X-Forwarded-For': '10.5.0.2',
        },
        body: JSON.stringify({ invite_code: 'EDC-CF84' }),
      }),
    ]);

    // Both requests must complete cleanly with valid HTTP status codes without unhandled server crashes
    assert([200, 400, 404].includes(res1.status), `res1 returned unexpected status: ${res1.status}`);
    assert([200, 400, 404].includes(res2.status), `res2 returned unexpected status: ${res2.status}`);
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
  // GROUP 8: Non-Recursive RLS Migration Schema Integrity
  // ==========================================================================
  console.log('\n--- Group 8: Database Migration Schema Integrity Check ---');

  await test('Migration 20261130000001 contains zero mutually recursive RLS subqueries', async () => {
    const migrationPath = path.resolve(process.cwd(), 'supabase/migrations/20261130000001_team_security_and_constraints.sql');
    assert(fs.existsSync(migrationPath), 'Migration file must exist');
    const content = fs.readFileSync(migrationPath, 'utf8');

    // Confirm that SECURITY DEFINER function is present and RLS policies use it
    assert(content.includes('CREATE OR REPLACE FUNCTION public.is_user_on_team'), 'Must define is_user_on_team helper');
    assert(content.includes('SECURITY DEFINER'), 'Helper must be SECURITY DEFINER to break RLS recursion');
    assert(content.includes('SET search_path = public, pg_temp'), 'Must enforce safe search_path');
    assert(content.includes('public.is_user_on_team(id)'), 'event_teams policy must use helper');
    assert(content.includes('public.is_user_on_team(team_id)'), 'event_members policy must use helper');
    assert(content.includes('pg_advisory_xact_lock'), 'Must acquire advisory lock on event_id and student email');
    assert(content.includes('ON CONFLICT (key) DO UPDATE'), 'Rate limiter must use atomic ON CONFLICT upsert');

    // Confirm that atomic join function is defined with FOR UPDATE lock
    assert(content.includes('CREATE OR REPLACE FUNCTION public.join_team_atomic'), 'Must define join_team_atomic');
    assert(content.includes('FOR UPDATE'), 'Must include FOR UPDATE row-level lock to prevent concurrency race conditions');
    assert(content.includes('CREATE TABLE IF NOT EXISTS public.auth_rate_limits'), 'Must create auth_rate_limits table');
  });

  // ==========================================================================
  // GROUP 9: Full-Stack Persistence, Auth & Pass API Endpoints
  // ==========================================================================
  console.log('\n--- Group 9: Full-Stack Persistence & API Endpoints ---');

  await test('GET /api/events returns 200 OK with events array', async () => {
    const res = await fetch(`${baseUrl}/api/events`);
    assert.strictEqual(res.status, 200);
    const json = await res.json();
    assert.strictEqual(json.success, true);
    assert(Array.isArray(json.data), 'data must be an array');
  });

  await test('GET /api/admin/store blocks anonymous callers (401)', async () => {
    const res = await fetch(`${baseUrl}/api/admin/store`);
    assert.strictEqual(res.status, 401);
  });

  await test('GET /api/admin/store returns full data snapshot with valid admin token (200)', async () => {
    const adminToken = await createAdminSessionToken('edc.hitam.website@hitam.org');
    const res = await fetch(`${baseUrl}/api/admin/store`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.strictEqual(res.status, 200);
    const json = await res.json();
    assert.strictEqual(json.success, true);
    assert(Array.isArray(json.data.startups));
    assert(Array.isArray(json.data.bays));
  });

  await test('POST /api/student/workspace blocks anonymous callers (401)', async () => {
    const res = await fetch(`${baseUrl}/api/student/workspace`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'save_profile', payload: {} }),
    });
    assert.strictEqual(res.status, 401);
  });

  await test('POST /api/inquiries validates payload and returns 422 on invalid input', async () => {
    const res = await fetch(`${baseUrl}/api/inquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ full_name: 'A', email: 'not-an-email', message: 'hi' }),
    });
    assert.strictEqual(res.status, 422);
  });

  await test('GET /api/events/pass/INVALID-TOKEN-999 returns 404', async () => {
    const res = await fetch(`${baseUrl}/api/events/pass/INVALID-TOKEN-999`);
    assert.strictEqual(res.status, 404);
  });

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
