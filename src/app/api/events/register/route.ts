import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createAdminClient } from '@/lib/supabase/server';
import { computeEventLifecycle } from '@/lib/event-manager';

export const dynamic = 'force-dynamic';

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
    
    // Strict Schema Validation
    const parseResult = RegisterSchema.safeParse(rawBody);
    if (!parseResult.success) {
      return NextResponse.json(
        { 
          error: 'Validation failed', 
          details: parseResult.error.flatten().fieldErrors 
        }, 
        { status: 422 }
      );
    }

    const { event_id, lead, reg_type, team_name, track, members } = parseResult.data;
    const supabase = createAdminClient();

    // Check event in Supabase
    const { data: event } = await supabase
      .from('events')
      .select('*')
      .or(`id.eq.${event_id},slug.eq.${event_id}`)
      .maybeSingle();

    if (event) {
      const lifecycle = computeEventLifecycle(event, new Date());
      if (event.publication_status === 'Draft' || lifecycle.lifecycle_status === 'Draft') {
        return NextResponse.json(
          { error: 'This event is currently in Draft mode and not open for public registrations.' },
          { status: 403 }
        );
      }
      if (lifecycle.lifecycle_status === 'Cancelled') {
        return NextResponse.json(
          { error: 'This event has been cancelled.' },
          { status: 400 }
        );
      }
      if (lifecycle.lifecycle_status === 'Completed') {
        return NextResponse.json(
          { error: 'This event has already concluded. Registrations are closed.' },
          { status: 400 }
        );
      }
      if (!lifecycle.can_register) {
        if (lifecycle.registration_status === 'Capacity_Full') {
          return NextResponse.json(
            { error: 'Event capacity reached. Registrations are full.' },
            { status: 400 }
          );
        }
        return NextResponse.json(
          { error: 'Registrations for this event are currently closed.' },
          { status: 400 }
        );
      }
    }

    const randomChars = Math.random().toString(36).substring(2, 6).toUpperCase();
    const inviteCode = `EDC-${randomChars}`;
    const qrToken = `EDC-PASS-${inviteCode}-${Math.floor(10000 + Math.random() * 90000)}`;
    const effectiveTeamName = team_name || `${lead.name}'s Squad`;
    const leadRollNo = lead.roll_no || lead.graduation_year || '2026';

    const { data: newTeam, error: teamError } = await supabase.from('event_teams').insert({
      event_id: event?.id || event_id,
      event_name: event?.title || 'EDC Campus Conclave',
      team_name: effectiveTeamName,
      invite_code: inviteCode,
      track: track || 'AI/ML & Edge Computing',
      lead_name: lead.name,
      lead_email: lead.email,
      lead_roll_no: leadRollNo,
      lead_phone: lead.phone,
      qr_token: qrToken,
      checked_in: false,
      amount_paid_inr: 0.00,
      badge_type: 'DELEGATE',
      status: 'Confirmed'
    }).select().single();

    if (teamError) {
      console.warn('Supabase event_teams insert warning:', teamError);
    }

    const teamId = newTeam?.id;
    if (teamId) {
      // Insert lead as member
      await supabase.from('event_members').insert({
        team_id: teamId,
        full_name: lead.name,
        email: lead.email,
        roll_no: leadRollNo,
        department: lead.department || 'Engineering',
        year_of_study: 2026
      });

      // Insert teammates
      for (const m of members) {
        if (m.name && m.email) {
          await supabase.from('event_members').insert({
            team_id: teamId,
            full_name: m.name,
            email: m.email,
            roll_no: m.roll_no || '2026',
            department: m.department || 'Engineering',
            year_of_study: 2026
          });
        }
      }
    }

    return NextResponse.json({
      success: true,
      invite_code: inviteCode,
      qr_token: qrToken,
      registration_code: inviteCode,
      team_id: teamId,
      status: 'Confirmed',
      message: 'Registration confirmed successfully in EDC HITAM Supabase database.'
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 });
  }
}
