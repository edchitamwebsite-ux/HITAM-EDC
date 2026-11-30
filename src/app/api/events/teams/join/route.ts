import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createAdminClient } from '@/lib/supabase/server';
import { getAuthenticatedStudentFromRequest } from '@/lib/auth-security';
import { computeEventLifecycle } from '@/lib/event-manager';

export const dynamic = 'force-dynamic';

// ==============================================================================
// PERSISTENT SERVERLESS RATE LIMITING (WITH LOCAL FALLBACK)
// ==============================================================================
interface MemoryRateLimitRecord {
  failures: number;
  resetAt: number;
}

const memoryRateLimitStore = new Map<string, MemoryRateLimitRecord>();

function checkMemoryRateLimit(key: string): boolean {
  const now = Date.now();
  const record = memoryRateLimitStore.get(key);
  if (!record) return true;
  if (now > record.resetAt) {
    memoryRateLimitStore.delete(key);
    return true;
  }
  // Allow up to 5 failures; block when failures exceed 5
  return record.failures <= 5;
}

function recordMemoryFailure(key: string) {
  const now = Date.now();
  const record = memoryRateLimitStore.get(key);
  if (!record || now > record.resetAt) {
    memoryRateLimitStore.set(key, { failures: 1, resetAt: now + 60000 });
  } else {
    record.failures += 1;
  }
}

function clearMemoryFailures(key: string) {
  memoryRateLimitStore.delete(key);
}

/**
 * Checks and records failed invite code attempts atomically.
 * Uses PostgreSQL auth_rate_limits via RPC when available, falling back to memory.
 */
async function checkAndRecordFailure(ip: string, supabase: any): Promise<{ allowed: boolean; retryAfter?: number }> {
  const key = `join_team:${ip}`;
  recordMemoryFailure(key);

  try {
    const { data, error } = await supabase.rpc('check_and_record_rate_limit', {
      p_key: key,
      p_max_attempts: 5,
      p_window_seconds: 60,
    });

    if (!error && data && typeof data.allowed === 'boolean') {
      return { allowed: data.allowed, retryAfter: data.retry_after };
    }
  } catch (rpcErr) {
    // Database RPC table not yet deployed; memory limiter remains active
  }

  const memoryAllowed = checkMemoryRateLimit(key);
  return { allowed: memoryAllowed, retryAfter: memoryAllowed ? 0 : 60 };
}

async function checkRateLimitOnly(ip: string, supabase: any): Promise<{ allowed: boolean; retryAfter?: number }> {
  const key = `join_team:${ip}`;
  if (!checkMemoryRateLimit(key)) {
    return { allowed: false, retryAfter: 60 };
  }

  try {
    const { data } = await supabase
      .from('auth_rate_limits')
      .select('failures, reset_at')
      .eq('key', key)
      .maybeSingle();

    if (data) {
      const now = new Date();
      const resetAt = new Date(data.reset_at);
      if (resetAt > now && data.failures > 5) {
        const retryAfter = Math.ceil((resetAt.getTime() - now.getTime()) / 1000);
        return { allowed: false, retryAfter };
      }
    }
  } catch {}

  return { allowed: true, retryAfter: 0 };
}

async function clearRateLimit(ip: string, supabase: any) {
  const key = `join_team:${ip}`;
  clearMemoryFailures(key);
  try {
    await supabase.rpc('clear_rate_limit', { p_key: key });
  } catch {}
}

// ==============================================================================
// INPUT SCHEMA VALIDATION
// ==============================================================================
const JoinTeamSchema = z.object({
  invite_code: z.string().min(3, 'Invite code must be at least 3 characters').max(30),
  name: z.string().optional(),
  roll_no: z.string().optional(),
  department: z.string().optional(),
  year_of_study: z.number().int().optional(),
});

// ==============================================================================
// POST HANDLER — ATOMIC CONCURRENCY-SAFE TEAM JOINING
// ==============================================================================
export async function POST(request: Request) {
  try {
    // 1. IP extraction for persistent rate limiting
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
      request.headers.get('x-real-ip') ||
      '127.0.0.1';

    const supabase = createAdminClient();

    // Check rate limit threshold before executing database lookups
    const rateLimitCheck = await checkRateLimitOnly(ip, supabase);
    if (!rateLimitCheck.allowed) {
      return NextResponse.json(
        { error: 'Too many invalid invite code attempts. Please wait 1 minute before trying again.' },
        { status: 429 }
      );
    }

    // 2. Authenticate student session (Identity must come strictly from server token)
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
    // Trusted student identity directly from the verified cryptographic session
    const studentEmail = authSession.email.toLowerCase();
    const studentName = name?.trim() || studentEmail.split('@')[0];
    const studentRollNo = (roll_no?.trim() || '').toUpperCase();

    // 4. ATOMIC DATABASE RPC ATTEMPT (Primary Production Path)
    // Invokes PostgreSQL procedure join_team_atomic which locks target team FOR UPDATE
    try {
      const { data: rpcResult, error: rpcError } = await supabase.rpc('join_team_atomic', {
        p_invite_code: cleanCode,
        p_student_email: studentEmail,
        p_student_name: studentName,
        p_student_roll_no: studentRollNo,
        p_department: department || 'Engineering',
        p_year_of_study: year_of_study || 2026,
      });

      if (!rpcError && rpcResult) {
        if (!rpcResult.success) {
          if (rpcResult.status === 404) {
            const recorded = await checkAndRecordFailure(ip, supabase);
            if (!recorded.allowed) {
              return NextResponse.json(
                { error: 'Too many invalid invite code attempts. Please wait 1 minute before trying again.' },
                { status: 429 }
              );
            }
          }
          return NextResponse.json(
            { error: rpcResult.error || 'Failed to join team.' },
            { status: rpcResult.status || 400 }
          );
        }

        // Success: Clear abuse record and return verified team roster
        await clearRateLimit(ip, supabase);
        return NextResponse.json({
          success: true,
          message: rpcResult.message,
          team: rpcResult.team,
          member: rpcResult.member,
        });
      }
    } catch (rpcExecutionError) {
      console.warn('join_team_atomic RPC execution deferred to application-level validator:', rpcExecutionError);
    }

    // 5. APPLICATION-LEVEL VALIDATION PATH
    // Graceful fallback when database migration is pending deployment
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
      const recorded = await checkAndRecordFailure(ip, supabase);
      if (!recorded.allowed) {
        return NextResponse.json(
          { error: 'Too many invalid invite code attempts. Please wait 1 minute before trying again.' },
          { status: 429 }
        );
      }
      return NextResponse.json(
        { error: `No active team found with invite code "${cleanCode}". Please verify the code with your team lead.` },
        { status: 404 }
      );
    }

    // Verify Event Status and Lifecycle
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

    if (team.status === 'Cancelled' || team.status === 'Disqualified') {
      return NextResponse.json(
        { error: `This team is ${team.status.toLowerCase()} and cannot accept new members.` },
        { status: 400 }
      );
    }

    // Query existing members for this team
    const { data: existingMembers, error: membersQueryError } = await supabase
      .from('event_members')
      .select('*')
      .eq('team_id', team.id);

    if (membersQueryError) {
      return NextResponse.json({ error: 'Failed to inspect team membership.' }, { status: 500 });
    }

    const currentMembersList = existingMembers || [];

    // Capacity Check
    const maxCapacity = event?.max_team_size || 4;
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

    // Duplicate Checks
    if (team.lead_email.toLowerCase() === studentEmail) {
      return NextResponse.json(
        { error: `You are already registered as the leader of team "${team.team_name}".` },
        { status: 400 }
      );
    }

    if (currentMembersList.some((m: any) => m.email.toLowerCase() === studentEmail)) {
      return NextResponse.json(
        { error: `You are already a member of team "${team.team_name}".` },
        { status: 400 }
      );
    }

    if (studentRollNo && studentRollNo !== '2026') {
      if (team.lead_roll_no && team.lead_roll_no.toUpperCase() === studentRollNo) {
        return NextResponse.json(
          { error: `Roll number ${studentRollNo} is already registered by the team lead.` },
          { status: 400 }
        );
      }
      if (currentMembersList.some((m: any) => (m.roll_no || '').toUpperCase() === studentRollNo)) {
        return NextResponse.json(
          { error: `Roll number ${studentRollNo} is already registered on team "${team.team_name}".` },
          { status: 400 }
        );
      }
    }

    // Cross-Team Duplicate Check for the same event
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

    // Insert new member row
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

    await clearRateLimit(ip, supabase);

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
    console.error('API /api/events/teams/join error:', error);
    return NextResponse.json(
      { error: 'An unexpected internal error occurred while processing team join.' },
      { status: 500 }
    );
  }
}
