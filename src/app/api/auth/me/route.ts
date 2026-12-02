import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';
import { getAuthenticatedStudentFromRequest, isRequestAuthorizedAdmin } from '@/lib/auth-security';

export const dynamic = 'force-dynamic';

/**
 * Returns the caller's verified session state & public-safe profile without leaking errors on 401.
 * Used by Navbar, Student Dashboard, and data synchronization so HttpOnly cookies work seamlessly,
 * including after Google OAuth sign-in.
 */
export async function GET(request: Request) {
  try {
    const [isAdmin, auth] = await Promise.all([
      isRequestAuthorizedAdmin(request),
      getAuthenticatedStudentFromRequest(request),
    ]);

    if (!isAdmin && !auth.authenticated) {
      return NextResponse.json({
        authenticated: false,
        role: null,
        user: null,
      });
    }

    const email = (auth.email || (isAdmin ? 'admin@hitam.org' : '')).toLowerCase().trim();
    const role: 'admin' | 'student' = isAdmin ? 'admin' : 'student';

    let profile: any = null;
    if (email) {
      try {
        const adminSupabase = createAdminClient();
        const { data } = await adminSupabase
          .from('users')
          .select('id, auth_id, email, full_name, role, college_name, department, graduation_year, roll_no')
          .ilike('email', email)
          .maybeSingle();
        profile = data;
      } catch {}
    }

    return NextResponse.json({
      authenticated: true,
      role,
      user: {
        id: auth.userId || profile?.auth_id || profile?.id || email,
        email,
        fullName: profile?.full_name || (email ? email.split('@')[0] : 'EDC Member'),
        role,
        college: profile?.college_name || 'HITAM Hyderabad',
        department: profile?.department || 'Engineering',
        graduationYear: profile?.graduation_year || 2026,
        rollNo: profile?.roll_no || (email ? email.split('@')[0].toUpperCase() : ''),
      },
    });
  } catch {
    return NextResponse.json({
      authenticated: false,
      role: null,
      user: null,
    });
  }
}
