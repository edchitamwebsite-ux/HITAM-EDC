import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createAdminClient } from '@/lib/supabase/server';
import { computeEventLifecycle } from '@/lib/event-manager';

export const dynamic = 'force-dynamic';

const isUUID = (str?: string | null): boolean =>
  Boolean(str && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(str));

const RegisterSchema = z.object({
  event_id: z.string().min(1, 'Event ID is required'),
  reg_type: z.enum(['individual', 'team']).default('team'),
  team_name: z.string().nullable().optional(),
  track: z.string().optional().default('AI/ML & Edge Computing'),
  lead: z.object({
    name: z.string().min(2, 'Full name must be at least 2 characters'),
    email: z.string().email('Valid college email required'),
    phone: z.string().min(8, 'Valid contact number required'),
    college: z.string().default('HITAM'),
    department: z.string().default('General'),
    roll_no: z.string().optional(),
    graduation_year: z.string().optional(),
  }),
  members: z.array(
    z.object({
      name: z.string(),
      email: z.string(),
      roll_no: z.string().optional(),
      department: z.string().optional(),
      college: z.string().optional(),
    })
  ).optional().default([]),
});

export async function POST(request: Request) {
  try {
    const rawBody = await request.json();

    const parseResult = RegisterSchema.safeParse(rawBody);
    if (!parseResult.success) {
      return NextResponse.json(
        {
          error: 'Validation failed',
          details: parseResult.error.flatten().fieldErrors,
        },
        { status: 422 }
      );
    }

    const { event_id, lead, reg_type, team_name, track, members } = parseResult.data;
    const supabase = createAdminClient();

    // Check global registration freeze
    const { data: sysConfig } = await supabase
      .from('system_config')
      .select('registration_freeze')
      .eq('id', 'primary')
      .maybeSingle();

    if (sysConfig?.registration_freeze) {
      return NextResponse.json(
        { error: 'Registrations are currently paused platform-wide by administration.' },
        { status: 403 }
      );
    }

    // Safely resolve event by UUID or slug without casting slugs to UUID
    let event: any = null;
    if (isUUID(event_id)) {
      const { data } = await supabase.from('events').select('*').eq('id', event_id).maybeSingle();
      event = data;
    } else {
      const { data } = await supabase.from('events').select('*').eq('slug', event_id).maybeSingle();
      event = data;
    }

    if (event) {
      const lifecycle = computeEventLifecycle(event, new Date());
      if (event.publication_status === 'Draft' || lifecycle.lifecycle_status === 'Draft') {
        return NextResponse.json(
          { error: 'This event is currently in Draft mode and not open for public registrations.' },
          { status: 403 }
        );
      }
      if (lifecycle.lifecycle_status === 'Cancelled') {
        return NextResponse.json({ error: 'This event has been cancelled.' }, { status: 400 });
      }
      if (lifecycle.lifecycle_status === 'Completed') {
        return NextResponse.json(
          { error: 'This event has already concluded. Registrations are closed.' },
          { status: 400 }
        );
      }
      if (!lifecycle.can_register) {
        if (lifecycle.registration_status === 'Capacity_Full') {
          return NextResponse.json({ error: 'Event capacity reached. Registrations are full.' }, { status: 400 });
        }
        return NextResponse.json({ error: 'Registrations for this event are currently closed.' }, { status: 400 });
      }
    }

    const resolvedEventId = event?.id || event_id;
    const cleanLeadEmail = lead.email.trim().toLowerCase();

    // Prevent duplicate team registration for the same event & lead email
    const { data: existingDup } = await supabase
      .from('event_teams')
      .select('id, team_name, invite_code')
      .eq('event_id', resolvedEventId)
      .ilike('lead_email', cleanLeadEmail)
      .maybeSingle();

    if (existingDup) {
      return NextResponse.json(
        {
          error: `A registration with email ${cleanLeadEmail} already exists for this event (Team "${existingDup.team_name}", Code: ${existingDup.invite_code}).`,
        },
        { status: 409 }
      );
    }

    const randomChars = Math.random().toString(36).substring(2, 6).toUpperCase();
    const inviteCode = `EDC-${randomChars}`;
    const qrToken = `EDC-PASS-${inviteCode}-${Math.floor(10000 + Math.random() * 90000)}`;
    const effectiveTeamName =
      team_name?.trim() || (reg_type === 'individual' ? `${lead.name.trim()} (Solo)` : `${lead.name.trim()}'s Squad`);
    const leadRollNo = (lead.roll_no?.trim() || cleanLeadEmail.split('@')[0] || '2026').toUpperCase();

    const { data: newTeam, error: teamError } = await supabase
      .from('event_teams')
      .insert({
        event_id: resolvedEventId,
        event_name: event?.title || 'EDC HITAM Event',
        team_name: effectiveTeamName,
        invite_code: inviteCode,
        track: track || 'AI/ML & Edge Computing',
        lead_name: lead.name.trim(),
        lead_email: cleanLeadEmail,
        lead_roll_no: leadRollNo,
        lead_phone: lead.phone.trim(),
        qr_token: qrToken,
        checked_in: false,
        amount_paid_inr: 0.0,
        badge_type: 'DELEGATE',
        status: 'Confirmed',
      })
      .select()
      .single();

    if (teamError || !newTeam) {
      console.error('Supabase event_teams insert error:', teamError);
      return NextResponse.json(
        { error: teamError?.message || 'Could not save event registration to database.' },
        { status: 500 }
      );
    }

    const teamId = newTeam.id;
    const insertedMembers: any[] = [];

    // Insert lead as member
    const { data: leadMem } = await supabase
      .from('event_members')
      .insert({
        team_id: teamId,
        full_name: lead.name.trim(),
        email: cleanLeadEmail,
        roll_no: leadRollNo,
        department: lead.department || 'Engineering',
        year_of_study: 2026,
      })
      .select()
      .single();

    if (leadMem) {
      insertedMembers.push({
        id: leadMem.id,
        name: leadMem.full_name,
        email: leadMem.email,
        rollNo: leadMem.roll_no,
        department: leadMem.department,
        yearOfStudy: leadMem.year_of_study,
      });
    }

    // Insert additional teammates
    for (const m of members) {
      if (m.name && m.email) {
        const cleanMemberEmail = m.email.trim().toLowerCase();
        if (cleanMemberEmail === cleanLeadEmail) continue;
        const { data: tmMem } = await supabase
          .from('event_members')
          .insert({
            team_id: teamId,
            full_name: m.name.trim(),
            email: cleanMemberEmail,
            roll_no: (m.roll_no?.trim() || cleanMemberEmail.split('@')[0] || '2026').toUpperCase(),
            department: m.department || m.college || 'Engineering',
            year_of_study: 2026,
          })
          .select()
          .single();

        if (tmMem) {
          insertedMembers.push({
            id: tmMem.id,
            name: tmMem.full_name,
            email: tmMem.email,
            rollNo: tmMem.roll_no,
            department: tmMem.department,
            yearOfStudy: tmMem.year_of_study,
          });
        }
      }
    }

    // Increment current_registrations counter on events table
    if (event?.id) {
      await supabase
        .from('events')
        .update({
          current_registrations: (Number(event.current_registrations) || 0) + 1,
          updated_at: new Date().toISOString(),
        })
        .eq('id', event.id);
    }

    const formattedTeam = {
      id: newTeam.id,
      eventId: newTeam.event_id,
      eventName: newTeam.event_name,
      teamName: newTeam.team_name,
      inviteCode: newTeam.invite_code,
      track: newTeam.track,
      leadName: newTeam.lead_name,
      leadEmail: newTeam.lead_email,
      leadRollNo: newTeam.lead_roll_no,
      leadPhone: newTeam.lead_phone,
      members: insertedMembers,
      qrToken: newTeam.qr_token,
      checkedIn: newTeam.checked_in,
      createdAt: newTeam.created_at,
    };

    return NextResponse.json({
      success: true,
      invite_code: inviteCode,
      qr_token: qrToken,
      registration_code: inviteCode,
      team_id: teamId,
      team: formattedTeam,
      status: 'Confirmed',
      message: 'Registration confirmed successfully in EDC HITAM Supabase database.',
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 });
  }
}
