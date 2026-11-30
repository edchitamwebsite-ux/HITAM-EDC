import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createAdminClient } from '@/lib/supabase/server';
import { getAuthenticatedStudentFromRequest } from '@/lib/auth-security';
import { computeEventLifecycle } from '@/lib/event-manager';

export const dynamic = 'force-dynamic';

// Sliding-window rate limiter for brute-force invite code attempts (5 failures / 60 seconds)
interface RateLimitRecord {
  failures: number;
  resetAt: number;
}

const rateLimitStore = new Map<string, RateLimitRecord>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const record = rateLimitStore.get(ip);
  if (!record) return true;
  if (now > record.resetAt) {
    rateLimitStore.delete(ip);
    return true;
  }
  return record.failures < 5;
}

function recordFailure(ip: string) {
  const now = Date.now();
  const record = rateLimitStore.get(ip);
  if (!record || now > record.resetAt) {
    rateLimitStore.set(ip, { failures: 1, resetAt: now + 60000 });
  } else {
    record.failures += 1;
  }
}

function clearFailures(ip: string) {
  rateLimitStore.delete(ip);
}

const JoinTeamSchema = z.object({
  invite_code: z.string().min(3, 'Invite code must be at least 3 characters').max(30),
  name: z.string().optional(),
  roll_no: z.string().optional(),
  department: z.string().optional(),
  year_of_study: z.number().int().optional(),
});

export async function POST(request: Request) {
  try {
    // 1. IP extraction for rate limiting
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
      request.headers.get('x-real-ip') ||
      '127.0.0.1';

    if (!checkRateLimit(ip)) {
      return NextResponse.json(
        { error: 'Too many invalid invite code attempts. Please wait 1 minute before trying again.' },
        { status: 429 }
      );
    }

    // 2. Authenticate student session
    const authSession = await getAuthenticatedStudentFromRequest(request);
    if (!authSession.authenticated || !authSession.email) {
      return NextResponse.json(
        { error: 'Authentication required. Please sign in as a student to join a team.' },
        { status: 401 }
      );
    }

    // 3. Parse and validate input payload
    const body = await request.json().catch(() => ({}));
    const parseResult = JoinTeamSchema.safeParse(body);
    if (!parseResult.success) {
      return NextResponse.json(
        { error: 'Invalid input data', details: parseResult.error.flatten().fieldErrors },
        { status: 422 }
      );
    }

    const { invite_code, name, roll_no, department, year_of_study } = parseResult.data;
    const cleanCode = invite_code.trim().toUpperCase();
    const studentEmail = authSession.email.toLowerCase();
    const studentName = name?.trim() || studentEmail.split('@')[0];
    const studentRollNo = (roll_no?.trim() || '').toUpperCase();

    const supabase = createAdminClient();

    // 4. Query team by invite code
    const { data: team, error: teamQueryError } = await supabase
      .from('event_teams')
      .select('*')
      .ilike('invite_code', cleanCode)
      .maybeSingle();

    if (teamQueryError) {
      console.error('Error querying event team by code:', teamQueryError);
      return NextResponse.json({ error: 'Database query error occurred.' }, { status: 500 });
    }

    if (!team) {
      recordFailure(ip);
      return NextResponse.json(
        { error: `No active team found with invite code "${cleanCode}". Please verify the code with your team lead.` },
        { status: 404 }
      );
    }

    // 5. Verify Event Status and Lifecycle
    const { data: event } = await supabase
      .from('events')
      .select('*')
      .eq('id', team.event_id)
      .maybeSingle();

    if (event) {
      const lifecycle = computeEventLifecycle(event, new Date());
      if (lifecycle.lifecycle_status === 'Cancelled') {
        return NextResponse.json(
          { error: 'This event has been cancelled. Joining teams is disabled.' },
          { status: 400 }
        );
      }
      if (lifecycle.lifecycle_status === 'Completed') {
        return NextResponse.json(
          { error: 'This event has already concluded. Team rosters are locked.' },
          { status: 400 }
        );
      }
      if (!lifecycle.can_register) {
        return NextResponse.json(
          { error: 'Registrations and team modifications for this event are closed.' },
          { status: 400 }
        );
      }
    }

    // Check team status
    if (team.status === 'Cancelled' || team.status === 'Disqualified') {
      return NextResponse.json(
        { error: `This team is ${team.status.toLowerCase()} and cannot accept new members.` },
        { status: 400 }
      );
    }

    // 6. Query existing members for this team
    const { data: existingMembers, error: membersQueryError } = await supabase
      .from('event_members')
      .select('*')
      .eq('team_id', team.id);

    if (membersQueryError) {
      console.error('Error querying team members:', membersQueryError);
      return NextResponse.json({ error: 'Failed to inspect team membership.' }, { status: 500 });
    }

    const currentMembersList = existingMembers || [];

    // Capacity check: Team lead + members <= max capacity (default 4)
    const maxCapacity = event?.max_team_size || 4;
    // Note: If team lead is already in event_members, count is currentMembersList.length
    // If team lead is only in event_teams.lead_email, count is 1 + members not matching lead
    const isLeadInMembers = currentMembersList.some(
      (m: any) => m.email.toLowerCase() === team.lead_email.toLowerCase()
    );
    const totalTeamSize = isLeadInMembers
      ? currentMembersList.length
      : currentMembersList.length + 1;

    if (totalTeamSize >= maxCapacity) {
      return NextResponse.json(
        { error: `Team "${team.team_name}" has reached maximum allowed capacity (${maxCapacity}/${maxCapacity} members).` },
        { status: 400 }
      );
    }

    // 7. Duplicate Checks
    // Check if user is the team leader
    if (team.lead_email.toLowerCase() === studentEmail) {
      return NextResponse.json(
        { error: `You are already registered as the leader of team "${team.team_name}".` },
        { status: 400 }
      );
    }

    // Check if user is already in this team by email
    const alreadyMemberByEmail = currentMembersList.some(
      (m: any) => m.email.toLowerCase() === studentEmail
    );
    if (alreadyMemberByEmail) {
      return NextResponse.json(
        { error: `You are already a member of team "${team.team_name}".` },
        { status: 400 }
      );
    }

    // Check if roll number matches an existing member in this team
    if (studentRollNo) {
      if (team.lead_roll_no && team.lead_roll_no.toUpperCase() === studentRollNo) {
        return NextResponse.json(
          { error: `Roll number ${studentRollNo} is already registered by the team lead.` },
          { status: 400 }
        );
      }
      const alreadyMemberByRoll = currentMembersList.some(
        (m: any) => (m.roll_no || '').toUpperCase() === studentRollNo
      );
      if (alreadyMemberByRoll) {
        return NextResponse.json(
          { error: `Roll number ${studentRollNo} is already registered on team "${team.team_name}".` },
          { status: 400 }
        );
      }
    }

    // Check if user is already registered in another team for the SAME event
    const { data: userOtherMemberships } = await supabase
      .from('event_members')
      .select('team_id, event_teams(event_id, team_name)')
      .eq('email', studentEmail);

    if (userOtherMemberships && userOtherMemberships.length > 0) {
      const conflict = userOtherMemberships.find(
        (m: any) => m.event_teams?.event_id === team.event_id && m.team_id !== team.id
      );
      if (conflict) {
        return NextResponse.json(
          { error: `You are already registered for this event with team "${(conflict.event_teams as any)?.team_name || 'another team'}". A student cannot belong to multiple teams for the same event.` },
          { status: 400 }
        );
      }
    }

    // 8. Insert new member into event_members
    const newMemberRow = {
      team_id: team.id,
      full_name: studentName,
      email: studentEmail,
      roll_no: studentRollNo || '2026',
      department: department || 'Engineering',
      year_of_study: year_of_study || 2026,
    };

    const { data: insertedMember, error: insertError } = await supabase
      .from('event_members')
      .insert(newMemberRow)
      .select()
      .single();

    if (insertError) {
      console.error('Failed to insert event member:', insertError);
      return NextResponse.json(
        { error: 'Failed to record team membership. Please try again.' },
        { status: 500 }
      );
    }

    // 9. Success: Clear rate-limit failures for this client IP
    clearFailures(ip);

    // Format safe response (omitting sensitive lead phone number)
    const sanitizedTeam = {
      id: team.id,
      eventId: team.event_id,
      eventName: team.event_name,
      teamName: team.team_name,
      inviteCode: team.invite_code,
      track: team.track,
      leadName: team.lead_name,
      leadEmail: team.lead_email,
      leadRollNo: team.lead_roll_no,
      qrToken: team.qr_token,
      checkedIn: team.checked_in,
      members: [
        ...currentMembersList.map((m: any) => ({
          id: m.id,
          name: m.full_name,
          email: m.email,
          rollNo: m.roll_no,
          department: m.department,
          yearOfStudy: m.year_of_study,
        })),
        {
          id: insertedMember.id,
          name: insertedMember.full_name,
          email: insertedMember.email,
          rollNo: insertedMember.roll_no,
          department: insertedMember.department,
          yearOfStudy: insertedMember.year_of_study,
        },
      ],
      createdAt: team.created_at,
    };

    return NextResponse.json({
      success: true,
      message: `Successfully joined ${team.team_name}! Your digital delegate pass is active.`,
      team: sanitizedTeam,
      member: insertedMember,
    });
  } catch (error: any) {
    console.error('API /api/events/teams/join unexpected error:', error);
    return NextResponse.json(
      { error: 'An unexpected internal error occurred while processing team join.' },
      { status: 500 }
    );
  }
}
