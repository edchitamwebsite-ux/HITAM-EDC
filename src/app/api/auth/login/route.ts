import { NextResponse } from 'next/server';
import { createAdminSessionToken, createStudentSessionToken, getAuthorizedAdminEmails } from '@/lib/auth-security';
import { createServerClient } from '@supabase/ssr';
import { getSafeSupabaseUrl, getSafeSupabaseKey } from '@/lib/supabase/client';
import { createAdminClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required.' },
        { status: 400 }
      );
    }

    const cleanEmail = String(email).trim().toLowerCase();
    const cleanPassword = String(password);

    // Real Supabase Authentication: No bypasses or hardcoded passwords
    const supabaseUrl = getSafeSupabaseUrl(process.env.NEXT_PUBLIC_SUPABASE_URL);
    const supabaseAnonKey = getSafeSupabaseKey(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

    let cookiesToSet: { name: string; value: string; options: any }[] = [];

    const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
      cookies: {
        get(name: string) {
          const raw = request.headers.get('cookie') || '';
          const match = raw.match(new RegExp(`${name}=([^;]+)`));
          return match ? decodeURIComponent(match[1]) : undefined;
        },
        set(name: string, value: string, options: any) {
          cookiesToSet.push({ name, value, options });
        },
        remove(name: string, options: any) {
          cookiesToSet.push({ name, value: '', options: { ...options, maxAge: 0 } });
        },
      },
    });

    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password: cleanPassword,
    });

    if (authError || !authData?.user) {
      const errMsg = String(authError?.message || '').toLowerCase();
      if (errMsg.includes('email not confirmed')) {
        return NextResponse.json(
          { error: 'Please confirm your email address using the verification link sent to your inbox before signing in.' },
          { status: 401 }
        );
      }

      // Check whether this account is a Google-OAuth-only account lacking an Email/Password identity
      try {
        const adminSupabase = createAdminClient();
        const { data: listData } = await adminSupabase.auth.admin.listUsers({ perPage: 1000 });
        const matchedUser = listData?.users?.find((u) => (u.email || '').toLowerCase().trim() === cleanEmail);
        const providers: string[] = Array.isArray(matchedUser?.app_metadata?.providers)
          ? matchedUser!.app_metadata.providers
          : [];
        if (matchedUser && providers.includes('google') && !providers.includes('email')) {
          return NextResponse.json(
            {
              error:
                'This account was created with Google Sign-In and does not have a linked Email/Password login method. Please click "Continue with Google" to sign in.',
            },
            { status: 401 }
          );
        }
      } catch {}

      return NextResponse.json(
        { error: 'Invalid login credentials. Please check your official email and password.' },
        { status: 401 }
      );
    }

    // Lookup or heal user profile in database using service role
    let profile: any = null;
    try {
      const adminSupabase = createAdminClient();
      const { data: byAuth } = await adminSupabase
        .from('users')
        .select('*')
        .eq('auth_id', authData.user.id)
        .maybeSingle();

      if (byAuth) {
        profile = byAuth;
      } else {
        const { data: byEmail } = await adminSupabase
          .from('users')
          .select('*')
          .ilike('email', cleanEmail)
          .maybeSingle();

        if (byEmail) {
          profile = byEmail;
          if (!byEmail.auth_id) {
            await adminSupabase
              .from('users')
              .update({ auth_id: authData.user.id, updated_at: new Date().toISOString() })
              .eq('id', byEmail.id);
          }
        }
      }
    } catch {}

    const authorizedAdmins = getAuthorizedAdminEmails();
    const isAdmin = profile?.role === 'admin' || authorizedAdmins.has(cleanEmail);
    const role = isAdmin ? 'admin' : (profile?.role || 'student');
    const redirectUrl = isAdmin ? '/admin' : '/dashboard';

    const response = NextResponse.json({
      success: true,
      role,
      redirectUrl,
      user: {
        id: authData.user.id,
        email: authData.user.email || cleanEmail,
        fullName: profile?.full_name || authData.user.user_metadata?.full_name || cleanEmail.split('@')[0],
        role,
        college: profile?.college_name || 'HITAM Hyderabad',
        department: profile?.department || 'Engineering',
        graduationYear: profile?.graduation_year || 2026,
      },
    });

    // Apply Supabase session cookies so client-side and SSR auth work smoothly
    for (const { name, value, options } of cookiesToSet) {
      response.cookies.set(name, value, {
        ...options,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
      });
    }

    // Set cryptographically signed student session token (HttpOnly, Secure)
    const signedStudentToken = await createStudentSessionToken(authData.user.email || cleanEmail, authData.user.id);
    response.cookies.set('edc_student_auth', signedStudentToken, {
      path: '/',
      maxAge: 604800, // 7 days
      sameSite: 'lax',
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
    });

    // If verified administrator, issue signed admin session token
    if (isAdmin) {
      const signedAdminToken = await createAdminSessionToken(authData.user.email || cleanEmail);
      response.cookies.set('edc_admin_auth', signedAdminToken, {
        path: '/',
        maxAge: 86400, // 24 hours
        sameSite: 'lax',
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
      });
    }

    return response;
  } catch (err: any) {
    console.error('Authentication route error:', err);
    return NextResponse.json(
      { error: 'An unexpected error occurred during authentication.' },
      { status: 500 }
    );
  }
}
