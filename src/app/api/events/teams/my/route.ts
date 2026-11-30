import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';
import { getAuthenticatedStudentFromRequest, isRequestAuthorizedAdmin } from '@/lib/auth-security';
import { EventTeam, EventTeamMember } from '@/lib/data-store';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const isAdmin = await isRequestAuthorizedAdmin(request);
    const studentAuth = await getAuthenticatedStudentFromRequest(request);

    if (!isAdmin && (!studentAuth.authenticated || !studentAuth.email)) {
      return NextResponse.json(
        { error: 'Unauthorized: Authentication required to view event teams.' },
        { status: 401 }
      );
    }

    const supabase = createAdminClient();

    // 1. Admin path: Return all teams with members populated
    if (isAdmin) {
      const { data: teams, error: teamsError } = await supabase
        .from('event_teams')
        .select('*')
        .order('created_at', { ascending: false });

      if (teamsError) {
        console.error('Admin event_teams fetch error:', teamsError);
        return NextResponse.json({ error: 'Failed to fetch teams.' }, { status: 500 });
      }

      // Fetch all members to associate with teams
      const { data: members } = await supabase.from('event_members').select('*');
      const membersByTeam = new Map<string, any[]>();
      (members || []).forEach((m: any) => {
        const list = membersByTeam.get(m.team_id) || [];
        list.push(m);
        membersByTeam.set(m.team_id, list);
      });

      const formatted: EventTeam[] = (teams || []).map((t: any) => {
        const teamMembers = (membersByTeam.get(t.id) || []).map((m: any) => ({
          id: m.id,
          name: m.full_name,
          email: m.email,
          rollNo: m.roll_no,
          department: m.department,
          yearOfStudy: m.year_of_study,
        }));

        return {
          id: t.id,
          eventId: t.event_id,
          eventName: t.event_name || '',
          teamName: t.team_name,
          inviteCode: t.invite_code,
          track: t.track,
          leadName: t.lead_name,
          leadEmail: t.lead_email,
          leadRollNo: t.lead_roll_no,
          leadPhone: t.lead_phone,
          members: teamMembers,
          qrToken: t.qr_token,
          checkedIn: t.checked_in,
          checkedInAt: t.checked_in_at,
          checkedInBy: t.checked_in_by,
          createdAt: t.created_at,
        };
      });

      return NextResponse.json({ teams: formatted, role: 'admin' });
    }

    // 2. Student path: Role-scoped to ONLY teams where student is lead or member
    const studentEmail = (studentAuth.email || '').toLowerCase().trim();

    // Find all team IDs where this student is a member
    const { data: memberRows } = await supabase
      .from('event_members')
      .select('team_id')
      .ilike('email', studentEmail);

    const memberTeamIds = (memberRows || []).map((m: any) => m.team_id).filter(Boolean);

    // Fetch teams where user is lead OR member
    let query = supabase.from('event_teams').select('*');
    if (memberTeamIds.length > 0) {
      query = query.or(`lead_email.ilike.${studentEmail},id.in.(${memberTeamIds.join(',')})`);
    } else {
      query = query.ilike('lead_email', studentEmail);
    }

    const { data: studentTeams, error: studentTeamsError } = await query.order('created_at', { ascending: false });

    if (studentTeamsError) {
      console.error('Student event_teams query error:', studentTeamsError);
      return NextResponse.json({ error: 'Failed to fetch your teams.' }, { status: 500 });
    }

    if (!studentTeams || studentTeams.length === 0) {
      return NextResponse.json({ teams: [], role: 'student' });
    }

    // Fetch members for these specific teams
    const teamIds = studentTeams.map((t: any) => t.id);
    const { data: teamMembersData } = await supabase
      .from('event_members')
      .select('*')
      .in('team_id', teamIds);

    const membersByTeam = new Map<string, any[]>();
    (teamMembersData || []).forEach((m: any) => {
      const list = membersByTeam.get(m.team_id) || [];
      list.push(m);
      membersByTeam.set(m.team_id, list);
    });

    const sanitizedTeams: EventTeam[] = studentTeams.map((t: any) => {
      const isLead = (t.lead_email || '').toLowerCase() === studentEmail;
      const teamMembers = (membersByTeam.get(t.id) || []).map((m: any) => ({
        id: m.id,
        name: m.full_name,
        email: m.email,
        rollNo: isLead ? m.roll_no : (m.email.toLowerCase() === studentEmail ? m.roll_no : '••••••'),
        department: m.department,
        yearOfStudy: m.year_of_study,
      }));

      return {
        id: t.id,
        eventId: t.event_id,
        eventName: t.event_name || '',
        teamName: t.team_name,
        inviteCode: t.invite_code,
        track: t.track,
        leadName: t.lead_name,
        leadEmail: t.lead_email,
        leadRollNo: isLead ? t.lead_roll_no : '••••••',
        // Mask lead phone for non-leads to protect student PII
        leadPhone: isLead ? t.lead_phone : (t.lead_phone ? '••••••••' + t.lead_phone.slice(-2) : undefined),
        members: teamMembers,
        qrToken: t.qr_token,
        checkedIn: t.checked_in,
        checkedInAt: t.checked_in_at,
        checkedInBy: t.checked_in_by,
        createdAt: t.created_at,
      };
    });

    return NextResponse.json({ teams: sanitizedTeams, role: 'student' });
  } catch (err: any) {
    console.error('Error in /api/events/teams/my:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
