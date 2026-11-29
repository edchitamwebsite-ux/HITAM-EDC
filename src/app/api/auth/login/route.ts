import { NextResponse } from 'next/server';
import { createAdminSessionToken, createStudentSessionToken } from '@/lib/auth-security';
import { createServerClient } from '@supabase/ssr';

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
    const cleanPassword = String(password).trim();

    // 1. Server-Side Administrative Credentials Check
    // Evaluated strictly via environment variables in secure server runtime
    const masterAdminEmail = (process.env.ADMIN_EMAIL || 'edc.hitam.website@hitam.org').toLowerCase().trim();
    const masterAdminPassword = process.env.ADMIN_PASSWORD;
    const backupAdminEmail = (process.env.BACKUP_ADMIN_EMAIL || 'admin@hitam.org').toLowerCase().trim();
    const backupAdminPassword = process.env.BACKUP_ADMIN_PASSWORD;

    const isMasterAdmin =
      Boolean(masterAdminPassword && cleanEmail === masterAdminEmail && cleanPassword === masterAdminPassword) ||
      Boolean(backupAdminPassword && cleanEmail === backupAdminEmail && cleanPassword === backupAdminPassword);

    if (isMasterAdmin) {
      const signedAdminToken = await createAdminSessionToken(cleanEmail);
      const signedStudentToken = await createStudentSessionToken(cleanEmail, 'master-admin');

      const response = NextResponse.json({
        success: true,
        role: 'admin',
        redirectUrl: '/admin',
        user: {
          id: 'master-admin',
          email: cleanEmail,
          fullName: 'Executive Administrator',
          role: 'admin',
          college: 'HITAM Hyderabad',
          department: 'Innovation & Incubation Secretariat',
        },
      });

      // Secure administrative session cookies (HttpOnly, Secure in production)
      response.cookies.set('edc_admin_auth', signedAdminToken, {
        path: '/',
        maxAge: 86400,
        sameSite: 'lax',
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
      });

      response.cookies.set('edc_student_auth', signedStudentToken, {
        path: '/',
        maxAge: 86400,
        sameSite: 'lax',
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
      });

      return response;
    }

    // 2. Verified Database Authentication via Supabase Auth
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://zuqysklqojrsnfumxhrc.supabase.co';
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'sb_publishable_FgDfguhlWbYEN_n5LWixTA_A7cyns1b';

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
      return NextResponse.json(
        { error: 'Invalid login credentials. Please check your official email and password.' },
        { status: 401 }
      );
    }

    // Lookup user profile in database
    let profile = null;
    try {
      const { data: p } = await supabase
        .from('users')
        .select('*')
        .eq('auth_id', authData.user.id)
        .maybeSingle();
      profile = p;
    } catch {}

    const isAdmin =
      profile?.role === 'admin' ||
      cleanEmail === masterAdminEmail ||
      cleanEmail === backupAdminEmail ||
      cleanEmail === 'edc.hitam.website@gmail.com' ||
      cleanEmail === 'edc@hitam.org';
    const role = isAdmin ? 'admin' : (profile?.role || 'student');
    const redirectUrl = isAdmin ? '/admin' : '/dashboard';

    const response = NextResponse.json({
      success: true,
      role,
      redirectUrl,
      user: {
        id: authData.user.id,
        email: authData.user.email,
        fullName: profile?.full_name || authData.user.user_metadata?.full_name || authData.user.email?.split('@')[0],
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

    // Set signed student session token (HttpOnly, Secure)
    const signedStudentToken = await createStudentSessionToken(authData.user.email || cleanEmail, authData.user.id);
    response.cookies.set('edc_student_auth', signedStudentToken, {
      path: '/',
      maxAge: 604800, // 7 days
      sameSite: 'lax',
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
    });

    // If administrator, issue signed admin session token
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
