import { NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { getSafeSupabaseUrl, getSafeSupabaseKey } from '@/lib/supabase/client';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const supabaseUrl = getSafeSupabaseUrl(process.env.NEXT_PUBLIC_SUPABASE_URL);
    const supabaseAnonKey = getSafeSupabaseKey(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

    const response = NextResponse.json({ success: true, message: 'Logged out successfully' });

    // Revoke Supabase server session
    try {
      const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
        cookies: {
          get(name: string) {
            const raw = request.headers.get('cookie') || '';
            const match = raw.match(new RegExp(`${name}=([^;]+)`));
            return match ? decodeURIComponent(match[1]) : undefined;
          },
          set() {},
          remove() {},
        },
      });
      await supabase.auth.signOut();
    } catch {}

    // Revoke administrative and student cookies securely via Set-Cookie
    response.cookies.set('edc_admin_auth', '', {
      path: '/',
      maxAge: 0,
      sameSite: 'lax',
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
    });

    response.cookies.set('edc_student_auth', '', {
      path: '/',
      maxAge: 0,
      sameSite: 'lax',
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
    });

    return response;
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Error signing out' }, { status: 500 });
  }
}
