import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { verifyAdminSessionToken, verifyStudentSessionToken, createAdminSessionToken } from '@/lib/auth-security';

const DEFAULT_SUPABASE_URL = 'https://zuqysklqojrsnfumxhrc.supabase.co';
const DEFAULT_SUPABASE_ANON_KEY = 'sb_publishable_FgDfguhlWbYEN_n5LWixTA_A7cyns1b';

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || DEFAULT_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || DEFAULT_SUPABASE_ANON_KEY;

  const supabase = createServerClient(
    supabaseUrl,
    supabaseAnonKey,
    {
      cookies: {
        get(name: string) {
          return request.cookies.get(name)?.value;
        },
        set(name: string, value: string, options: CookieOptions) {
          request.cookies.set({
            name,
            value,
            ...options,
          });
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          });
          response.cookies.set({
            name,
            value: '',
            ...options,
          });
        },
        remove(name: string, options: CookieOptions) {
          request.cookies.set({
            name,
            value: '',
            ...options,
          });
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          });
          response.cookies.set({
            name,
            value: '',
            ...options,
          });
        },
      },
    }
  );

  let user = null;
  try {
    const { data } = await supabase.auth.getUser();
    user = data?.user || null;
  } catch (err) {
    // If Supabase is unreachable (e.g. during offline build or test sandbox), proceed safely
  }

  const pathname = request.nextUrl.pathname;

  // Check administrative & student cryptographic/session state
  const adminSession = request.cookies.get('edc_admin_auth')?.value;
  const isValidAdmin = await verifyAdminSessionToken(adminSession);
  const studentSession = request.cookies.get('edc_student_auth')?.value;
  const studentVerification = await verifyStudentSessionToken(studentSession);
  const isValidStudent = studentVerification.valid;

  // Protect student dashboard routes (allow authenticated Supabase users, verified admins, and verified student session holders)
  if (pathname.startsWith('/dashboard')) {
    if (!user && !isValidAdmin && !isValidStudent) {
      const redirectUrl = new URL('/auth/login', request.url);
      redirectUrl.searchParams.set('next', pathname);
      return NextResponse.redirect(redirectUrl);
    }
  }

  // Protect admin routes with cryptographic signature verification
  if (pathname.startsWith('/admin')) {
    if (isValidAdmin) {
      return response;
    }

    if (!user) {
      const redirectUrl = new URL('/auth/login', request.url);
      redirectUrl.searchParams.set('next', pathname);
      return NextResponse.redirect(redirectUrl);
    }

    const userEmail = (user.email || '').toLowerCase().trim();
    const envAdmin = (process.env.ADMIN_EMAIL || '').toLowerCase().trim();
    const envBackup = (process.env.BACKUP_ADMIN_EMAIL || '').toLowerCase().trim();
    const authorizedAdmins = new Set([
      'edc.hitam.website@hitam.org',
      'admin@hitam.org',
      'edc@hitam.org',
      'edc.hitam.website@gmail.com',
      ...(envAdmin ? [envAdmin] : []),
      ...(envBackup ? [envBackup] : []),
    ]);

    const isEmailAdmin = authorizedAdmins.has(userEmail);

    let isRoleAdmin = false;
    if (!isEmailAdmin) {
      try {
        const { data } = await supabase
          .from('users')
          .select('role')
          .eq('auth_id', user.id)
          .maybeSingle();
        if (data?.role === 'admin') {
          isRoleAdmin = true;
        }
      } catch (err) {}
    }

    if (isEmailAdmin || isRoleAdmin) {
      // User is verified admin: automatically set signed admin session token so all subsequent API calls succeed
      try {
        const token = await createAdminSessionToken(userEmail || 'admin@hitam.org');
        response.cookies.set('edc_admin_auth', token, {
          path: '/',
          maxAge: 86400,
          sameSite: 'lax',
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
        });
      } catch {}
      return response;
    }

    // Non-admin user attempting admin access - guide to login to authenticate as administrator
    const redirectUrl = new URL('/auth/login', request.url);
    redirectUrl.searchParams.set('next', pathname);
    redirectUrl.searchParams.set('error', 'admin_required');
    return NextResponse.redirect(redirectUrl);
  }

  return response;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|images|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
