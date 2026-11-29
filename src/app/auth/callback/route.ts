import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createAdminSessionToken, createStudentSessionToken } from '@/lib/auth-security';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const next = searchParams.get('next') ?? '/dashboard';

  if (code) {
    const supabase = createClient();
    const { data: sessionData, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error && sessionData?.user) {
      const user = sessionData.user;
      const userEmail = (user.email || '').toLowerCase().trim();

      // Check if user is an authorized admin
      const masterAdminEmail = (process.env.ADMIN_EMAIL || 'edc.hitam.website@hitam.org').toLowerCase().trim();
      const backupAdminEmail = (process.env.BACKUP_ADMIN_EMAIL || 'admin@hitam.org').toLowerCase().trim();
      const authorizedAdminEmails = new Set([
        masterAdminEmail,
        backupAdminEmail,
        'edc.hitam.website@hitam.org',
        'admin@hitam.org',
        'edc@hitam.org',
        'edc.hitam.website@gmail.com',
      ]);

      let isAdmin = authorizedAdminEmails.has(userEmail);

      if (!isAdmin) {
        try {
          const { data: profile } = await supabase
            .from('users')
            .select('role')
            .eq('auth_id', user.id)
            .maybeSingle();
          if (profile?.role === 'admin') {
            isAdmin = true;
          }
        } catch {}
      }

      const redirectPath = isAdmin && next.startsWith('/admin') ? next : (isAdmin ? '/admin' : next);
      const response = NextResponse.redirect(`${origin}${redirectPath}`);

      // Set cryptographically signed student session cookie
      const signedStudentToken = await createStudentSessionToken(userEmail, user.id);
      response.cookies.set('edc_student_auth', signedStudentToken, {
        path: '/',
        maxAge: 604800, // 7 days
        sameSite: 'lax',
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
      });

      // If administrator, issue signed admin session cookie
      if (isAdmin) {
        const signedAdminToken = await createAdminSessionToken(userEmail);
        response.cookies.set('edc_admin_auth', signedAdminToken, {
          path: '/',
          maxAge: 86400, // 24 hours
          sameSite: 'lax',
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
        });
      }

      return response;
    }
  }

  // Return the user to login with context
  return NextResponse.redirect(`${origin}/auth/login?error=oauth_exchange_failed`);
}
