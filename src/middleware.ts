import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { verifyAdminSessionToken, verifyStudentSessionToken, createAdminSessionToken, getAuthorizedAdminEmails } from '@/lib/auth-security';
import { getSafeSupabaseUrl, getSafeSupabaseKey } from '@/lib/supabase/client';

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // FAST PATH: Only evaluate authentication middleware on protected routes!
  // All public pages (/, /events, /startups, /opportunities, /about, /team, /contact, /auth/*, etc.) bypass immediately.
  const isDashboardRoute = pathname.startsWith('/dashboard');
  const isAdminRoute = pathname.startsWith('/admin');

  if (!isDashboardRoute && !isAdminRoute) {
    return NextResponse.next();
  }

  // Wrap all protected route processing in try...catch so middleware NEVER throws 500
  try {
    let response = NextResponse.next({
      request: {
        headers: request.headers,
      },
    });

    const supabaseUrl = getSafeSupabaseUrl(process.env.NEXT_PUBLIC_SUPABASE_URL);
    const supabaseAnonKey = getSafeSupabaseKey(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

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
              value,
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
    } catch {
      user = null;
    }

    // Check administrative & student cryptographic/session state
    const adminSession = request.cookies.get('edc_admin_auth')?.value;
    const isValidAdmin = await verifyAdminSessionToken(adminSession);
    const studentSession = request.cookies.get('edc_student_auth')?.value;
    const studentVerification = await verifyStudentSessionToken(studentSession);
    const isValidStudent = studentVerification.valid;

    // Protect student dashboard routes
    if (isDashboardRoute) {
      if (!user && !isValidAdmin && !isValidStudent) {
        const redirectUrl = new URL('/auth/login', request.url);
        redirectUrl.searchParams.set('next', pathname);
        return NextResponse.redirect(redirectUrl);
      }
      return response;
    }

    // Protect admin routes with cryptographic signature verification
    if (isAdminRoute) {
      if (isValidAdmin) {
        return response;
      }

      if (!user) {
        const redirectUrl = new URL('/auth/login', request.url);
        redirectUrl.searchParams.set('next', pathname);
        redirectUrl.searchParams.set('error', 'admin_required');
        return NextResponse.redirect(redirectUrl);
      }

      const userEmail = (user.email || '').toLowerCase().trim();
      const authorizedAdmins = getAuthorizedAdminEmails();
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
        } catch {}
      }

      if (isEmailAdmin || isRoleAdmin) {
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

      const redirectUrl = new URL('/auth/login', request.url);
      redirectUrl.searchParams.set('next', pathname);
      redirectUrl.searchParams.set('error', 'admin_required');
      return NextResponse.redirect(redirectUrl);
    }

    return response;
  } catch (err) {
    console.error('Middleware execution error caught:', err);
    // Never fail with 500: safely redirect protected routes to login
    const redirectUrl = new URL('/auth/login', request.url);
    redirectUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(redirectUrl);
  }
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|images|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
