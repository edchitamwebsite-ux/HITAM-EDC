import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createAdminClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

const RegisterProfileSchema = z.object({
  auth_id: z.string().uuid('Valid auth user ID required'),
  email: z.string().email('Valid email required'),
  full_name: z.string().min(2).max(150),
  college_name: z.string().min(1).max(255).default('HITAM'),
  department: z.string().min(1).max(100).default('CSE'),
  graduation_year: z.number().int().min(2020).max(2035).default(2026),
  role: z.enum(['attendee', 'founder', 'campus_ambassador', 'student']).default('attendee'),
});

/**
 * Syncs newly created Supabase Auth signup profile to public.users cleanly via service_role,
 * avoiding anon RLS rejections while validating against Supabase Auth admin record.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = RegisterProfileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid profile details' }, { status: 422 });
    }

    const { auth_id, email, full_name, college_name, department, graduation_year, role } = parsed.data;
    const cleanEmail = email.trim().toLowerCase();
    const adminSupabase = createAdminClient();

    // Verify this auth_id actually exists in Supabase Auth with matching email
    const { data: authUserRes, error: authUserErr } = await adminSupabase.auth.admin.getUserById(auth_id);
    if (authUserErr || !authUserRes?.user || (authUserRes.user.email || '').toLowerCase().trim() !== cleanEmail) {
      return NextResponse.json({ error: 'Auth account verification mismatch' }, { status: 403 });
    }

    const { data, error } = await adminSupabase
      .from('users')
      .upsert(
        {
          auth_id,
          email: cleanEmail,
          full_name: full_name.trim(),
          college_name: college_name.trim(),
          department: department.trim(),
          graduation_year,
          role,
          is_hitam_student: college_name.toLowerCase().includes('hitam') || cleanEmail.endsWith('@hitam.org'),
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'email' }
      )
      .select()
      .maybeSingle();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, data });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Failed to sync user profile' }, { status: 500 });
  }
}
