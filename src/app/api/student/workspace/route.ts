import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';
import { getAuthenticatedStudentFromRequest } from '@/lib/auth-security';

export const dynamic = 'force-dynamic';

const isUUID = (str?: string | null): boolean =>
  Boolean(str && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(str));

export async function GET(request: Request) {
  try {
    const auth = await getAuthenticatedStudentFromRequest(request);
    if (!auth.authenticated || !auth.email) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const supabase = createAdminClient();
    const email = auth.email.toLowerCase().trim();

    const [{ data: pitches }, { data: bookings }, { data: builders }] = await Promise.all([
      supabase.from('student_pitches').select('*').ilike('lead_email', email).order('created_at', { ascending: false }),
      supabase.from('makerspace_bookings').select('*').ilike('user_email', email).order('date', { ascending: false }),
      supabase.from('builder_profiles').select('*').order('created_at', { ascending: false }),
    ]);

    return NextResponse.json({
      success: true,
      pitches: pitches || [],
      bookings: bookings || [],
      builderProfiles: builders || [],
    });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Server error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const auth = await getAuthenticatedStudentFromRequest(request);
    if (!auth.authenticated || !auth.email) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const body = await request.json().catch(() => null);
    if (!body || !body.action) {
      return NextResponse.json({ error: 'Action is required' }, { status: 400 });
    }

    const supabase = createAdminClient();
    const email = auth.email.toLowerCase();
    const userId = auth.userId || email;

    if (body.action === 'book_bay') {
      const { bayId, bayName, date, timeSlot, purpose, userName } = body.data || {};
      if (!bayId || !date || !timeSlot || !purpose) {
        return NextResponse.json({ error: 'Missing required booking fields' }, { status: 422 });
      }
      const { data, error } = await supabase
        .from('makerspace_bookings')
        .insert({
          id: crypto.randomUUID(),
          user_id: userId,
          user_name: String(userName || email.split('@')[0]),
          user_email: email,
          bay_id: String(bayId),
          bay_name: String(bayName || bayId),
          date: String(date),
          time_slot: String(timeSlot),
          purpose: String(purpose).trim(),
          status: 'confirmed',
        })
        .select()
        .single();

      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      return NextResponse.json({ success: true, data });
    }

    if (body.action === 'cancel_booking') {
      const targetId = String(body.id || '');
      if (!isUUID(targetId)) {
        return NextResponse.json({ error: 'Valid booking ID required' }, { status: 400 });
      }
      const { error } = await supabase
        .from('makerspace_bookings')
        .update({ status: 'cancelled' })
        .eq('id', targetId)
        .eq('user_email', email);

      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      return NextResponse.json({ success: true });
    }

    if (body.action === 'save_profile') {
      const d = body.data || {};
      const { data: existing } = await supabase
        .from('builder_profiles')
        .select('id')
        .ilike('email', email)
        .maybeSingle();

      const row = {
        id: existing?.id || (isUUID(d.id) ? d.id : crypto.randomUUID()),
        user_id: userId,
        full_name: String(d.fullName || d.full_name || email.split('@')[0]),
        email,
        roll_no: String(d.rollNo || ''),
        department: String(d.department || 'CSE'),
        year_of_study: Number(d.yearOfStudy) || 2026,
        headline: String(d.headline || 'Student Builder'),
        skills: Array.isArray(d.skills) ? d.skills : [],
        looking_for: Array.isArray(d.lookingFor) ? d.lookingFor : [],
        bio: String(d.bio || ''),
        github_url: d.githubUrl || null,
        linkedin_url: d.linkedinUrl || null,
        is_open_to_collaborate: d.isOpenToCollaborate ?? true,
        updated_at: new Date().toISOString(),
      };

      const { data, error } = await supabase
        .from('builder_profiles')
        .upsert(row, { onConflict: 'id' })
        .select()
        .single();

      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      return NextResponse.json({ success: true, data });
    }

    return NextResponse.json({ error: 'Unsupported workspace action' }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
  }
}
