import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

/**
 * GET /api/events/pass/[token]
 * Public-safe Digital Entry Pass verification lookup by qr_token or invite_code.
 */
export async function GET(
  _request: Request,
  context: { params: { token: string } }
) {
  try {
    const rawToken = decodeURIComponent(context.params?.token || '').trim();
    if (!rawToken) {
      return NextResponse.json({ error: 'Pass token required' }, { status: 400 });
    }

    const supabase = createAdminClient();
    const { data: team, error } = await supabase
      .from('event_teams')
      .select('id, event_id, event_name, team_name, invite_code, track, lead_name, lead_roll_no, qr_token, checked_in, checked_in_at, status, created_at')
      .or(`qr_token.ilike.${rawToken},invite_code.ilike.${rawToken}`)
      .maybeSingle();

    if (error || !team) {
      return NextResponse.json({ error: 'Pass not found' }, { status: 404 });
    }

    const { data: members } = await supabase
      .from('event_members')
      .select('id, full_name, roll_no, department, year_of_study')
      .eq('team_id', team.id);

    return NextResponse.json({
      success: true,
      team: {
        id: team.id,
        eventId: team.event_id,
        eventName: team.event_name,
        teamName: team.team_name,
        inviteCode: team.invite_code,
        track: team.track,
        leadName: team.lead_name,
        leadEmail: '',
        leadRollNo: team.lead_roll_no,
        members: (members || []).map((m: any) => ({
          id: m.id,
          name: m.full_name,
          email: '',
          rollNo: m.roll_no,
          department: m.department,
          yearOfStudy: m.year_of_study,
        })),
        qrToken: team.qr_token,
        checkedIn: team.checked_in,
        checkedInAt: team.checked_in_at,
        createdAt: team.created_at,
      },
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
  }
}
