/**
 * EDC HITAM — Cryptographic Session & Security Utilities
 * Protects administrative routes and sensitive payloads against tampering using HMAC-SHA256.
 */

export function getAuthorizedAdminEmails(): Set<string> {
  const envEmails = (process.env.ADMIN_EMAILS || '')
    .split(',')
    .map(e => e.trim().toLowerCase())
    .filter(Boolean);
  const envAdmin = (process.env.ADMIN_EMAIL || '').toLowerCase().trim();
  const envBackup = (process.env.BACKUP_ADMIN_EMAIL || '').toLowerCase().trim();

  return new Set([
    'edc.hitam.website@hitam.org',
    'admin@hitam.org',
    'edc@hitam.org',
    'edc.hitam.website@gmail.com',
    ...(envAdmin ? [envAdmin] : []),
    ...(envBackup ? [envBackup] : []),
    ...envEmails,
  ]);
}

function getAdminSecret(): string {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (secret && secret.length >= 16) {
    return secret;
  }
  const fallback = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (fallback) {
    return fallback + '-admin-sec-digest';
  }
  return 'edc-hitam-admin-sec-fallback-6deb3353250185ebde95fa9fa560d67b6c64896be6830448e4edd0bf599078a1';
}

function getStudentSecret(): string {
  const secret = process.env.STUDENT_SESSION_SECRET || process.env.ADMIN_SESSION_SECRET;
  if (secret && secret.length >= 16) {
    return secret;
  }
  return getAdminSecret() + '-student-salt';
}

function toBase64(str: string): string {
  if (typeof Buffer !== 'undefined') {
    return Buffer.from(str, 'utf-8').toString('base64');
  }
  try {
    return btoa(unescape(encodeURIComponent(str)));
  } catch {
    return '';
  }
}

function fromBase64(b64: string): string {
  if (typeof Buffer !== 'undefined') {
    return Buffer.from(b64, 'base64').toString('utf-8');
  }
  try {
    return decodeURIComponent(escape(atob(b64)));
  } catch {
    return '';
  }
}

/**
 * Portable cryptographic HMAC-SHA256 using Web Crypto API (Edge & Node compatible)
 */
async function hmacSha256(message: string, secretKey: string): Promise<string> {
  const encoder = new TextEncoder();
  const keyData = encoder.encode(secretKey);
  const msgData = encoder.encode(message);

  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    keyData,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );

  const signatureBuffer = await crypto.subtle.sign('HMAC', cryptoKey, msgData);
  const hashArray = Array.from(new Uint8Array(signatureBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Creates a cryptographically signed admin session token using HMAC-SHA256
 * Format: `<base64(payload)>.<hmac_signature>`
 */
export async function createAdminSessionToken(email: string): Promise<string> {
  const timestamp = Date.now();
  const cleanEmail = email.toLowerCase().trim();
  const payload = JSON.stringify({ email: cleanEmail, ts: timestamp, r: 'admin' });
  const base64Payload = toBase64(payload);
  const signature = await hmacSha256(base64Payload, getAdminSecret());
  return `${base64Payload}.${signature}`;
}

/**
 * Verifies if an admin session token is valid and unexpired (24-hour TTL)
 */
export async function verifyAdminSessionToken(token: string | undefined | null): Promise<boolean> {
  if (!token || !token.includes('.')) return false;

  try {
    const [base64Payload, signature] = token.split('.');
    if (!base64Payload || !signature) return false;

    // Verify HMAC signature first before trusting payload contents
    const expectedSignature = await hmacSha256(base64Payload, getAdminSecret());
    if (signature !== expectedSignature) {
      return false;
    }

    const payload = JSON.parse(fromBase64(base64Payload));
    const { email, ts, r } = payload;

    if (!email || !ts || r !== 'admin') {
      return false;
    }

    // Check expiration: 24 hours (86,400,000 ms)
    if (Date.now() - ts > 86400000 || Date.now() < ts) {
      return false;
    }

    // Check authorized admin emails
    const authorizedAdmins = getAuthorizedAdminEmails();
    return authorizedAdmins.has(email.toLowerCase());
  } catch {
    return false;
  }
}

/**
 * Creates a cryptographically signed student session token using HMAC-SHA256
 */
export async function createStudentSessionToken(email: string, userId: string): Promise<string> {
  const timestamp = Date.now();
  const cleanEmail = email.toLowerCase().trim();
  const payload = JSON.stringify({ email: cleanEmail, uid: userId, ts: timestamp, r: 'student' });
  const base64Payload = toBase64(payload);
  const signature = await hmacSha256(base64Payload, getStudentSecret());
  return `${base64Payload}.${signature}`;
}

/**
 * Verifies if a student session token is authentic and unexpired (7-day TTL)
 */
export async function verifyStudentSessionToken(token: string | undefined | null): Promise<{ valid: boolean; email?: string; userId?: string }> {
  if (!token || !token.includes('.')) {
    return { valid: false };
  }

  try {
    const [base64Payload, signature] = token.split('.');
    if (!base64Payload || !signature) {
      return { valid: false };
    }

    const expectedSignature = await hmacSha256(base64Payload, getStudentSecret());
    if (signature !== expectedSignature) {
      return { valid: false };
    }

    const payload = JSON.parse(fromBase64(base64Payload));
    const { email, uid, ts, r } = payload;

    if (!email || !ts || r !== 'student') {
      return { valid: false };
    }

    // 7-day TTL (604,800,000 ms)
    if (Date.now() - ts > 604800000 || Date.now() < ts) {
      return { valid: false };
    }

    return { valid: true, email, userId: uid };
  } catch {
    return { valid: false };
  }
}

/**
 * Server-side check validating if an incoming API request carries a valid admin session
 */
export async function isRequestAuthorizedAdmin(request: Request): Promise<boolean> {
  try {
    // 1. Check Bearer Authorization header
    const authHeader = request.headers.get('authorization');
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.slice(7).trim();
      if (await verifyAdminSessionToken(token)) return true;
    }

    // 2. Check edc_admin_auth cookie
    const rawCookie = request.headers.get('cookie') || '';
    const match = rawCookie.match(/edc_admin_auth=([^;]+)/);
    if (match && match[1]) {
      const token = decodeURIComponent(match[1]).trim();
      if (await verifyAdminSessionToken(token)) return true;
    }

    // 3. Check Supabase server authenticated user session
    try {
      const { createClient } = await import('@/lib/supabase/server');
      const supabase = createClient();
      const { data: authData } = await supabase.auth.getUser();
      const user = authData?.user;
      if (user) {
        const authorizedAdmins = getAuthorizedAdminEmails();
        if (authorizedAdmins.has((user.email || '').toLowerCase())) {
          return true;
        }

        const { data: profile } = await supabase
          .from('users')
          .select('role')
          .eq('auth_id', user.id)
          .maybeSingle();

        if (profile?.role === 'admin') {
          return true;
        }
      }
    } catch {}
  } catch (err) {
    console.error('isRequestAuthorizedAdmin exception:', err);
  }
  return false;
}
