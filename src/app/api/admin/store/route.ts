import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';
import { isRequestAuthorizedAdmin } from '@/lib/auth-security';

export const dynamic = 'force-dynamic';

const isUUID = (str?: string | null): boolean =>
  Boolean(str && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(str));

function ensureUUID(id?: string | null): string {
  if (isUUID(id)) return id as string;
  return crypto.randomUUID();
}

async function recordAudit(supabase: any, action: string, target: string, details: string) {
  try {
    await supabase.from('audit_logs').insert({
      admin_email: 'admin@hitam.org',
      action,
      target,
      details,
    });
  } catch {}
}

/**
 * GET /api/admin/store
 * Authoritative admin snapshot across all operational tables in Supabase.
 */
export async function GET(request: Request) {
  try {
    const isAuthed = await isRequestAuthorizedAdmin(request);
    if (!isAuthed) {
      return NextResponse.json({ error: 'Unauthorized: Administrator authentication required' }, { status: 401 });
    }

    const supabase = createAdminClient();
    const [
      { data: startups },
      { data: pitches },
      { data: mentors },
      { data: roles },
      { data: users },
      { data: bays },
      { data: bookings },
      { data: inquiries },
      { data: auditLogs },
      { data: sysConfig },
    ] = await Promise.all([
      supabase.from('startups').select('*').order('created_at', { ascending: false }),
      supabase.from('student_pitches').select('*').order('created_at', { ascending: false }),
      supabase.from('mentors').select('*'),
      supabase.from('talent_roles').select('*').order('created_at', { ascending: false }),
      supabase.from('users').select('*').order('created_at', { ascending: false }),
      supabase.from('makerspace_bays').select('*').order('bay_number', { ascending: true }),
      supabase.from('makerspace_bookings').select('*').order('created_at', { ascending: false }),
      supabase.from('inquiries').select('*').order('created_at', { ascending: false }),
      supabase.from('audit_logs').select('*').order('created_at', { ascending: false }).limit(50),
      supabase.from('system_config').select('*').eq('id', 'primary').maybeSingle(),
    ]);

    const grants =
      sysConfig?.stats && typeof sysConfig.stats === 'object' && !Array.isArray(sysConfig.stats) && Array.isArray(sysConfig.stats.grants)
        ? sysConfig.stats.grants
        : [];

    return NextResponse.json({
      success: true,
      data: {
        startups: startups || [],
        pitches: pitches || [],
        mentors: mentors || [],
        roles: roles || [],
        users: users || [],
        bays: bays || [],
        bookings: bookings || [],
        inquiries: inquiries || [],
        auditLogs: auditLogs || [],
        grants,
        systemControls: sysConfig
          ? {
              maintenanceMode: sysConfig.maintenance_mode ?? false,
              registrationFreeze: sysConfig.registration_freeze ?? false,
              pitchIntakeActive: sysConfig.pitch_intake_active ?? true,
              emergencyAlertActive: sysConfig.emergency_alert_active ?? false,
              emergencyAlertTitle: sysConfig.emergency_alert_title || 'Campus Notice',
              emergencyAlertMessage: sysConfig.emergency_alert_message || '',
              allowNewSignups: sysConfig.allow_new_signups ?? true,
            }
          : null,
      },
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
  }
}

/**
 * POST /api/admin/store
 * Centralized service-role CRUD dispatcher for Admin Console entities.
 */
export async function POST(request: Request) {
  try {
    const isAuthed = await isRequestAuthorizedAdmin(request);
    if (!isAuthed) {
      return NextResponse.json({ error: 'Unauthorized: Administrator authentication required' }, { status: 401 });
    }

    const body = await request.json().catch(() => null);
    if (!body || !body.entity || !body.action) {
      return NextResponse.json({ error: 'Missing required fields: entity, action' }, { status: 400 });
    }

    const { entity, action, data = {}, id } = body;
    const supabase = createAdminClient();
    const nowIso = new Date().toISOString();

    // 1. STARTUPS
    if (entity === 'startup') {
      if (action === 'delete') {
        const targetId = String(id || data.id || '');
        if (!targetId) return NextResponse.json({ error: 'Startup ID required' }, { status: 400 });
        const { error } = isUUID(targetId)
          ? await supabase.from('startups').delete().eq('id', targetId)
          : await supabase.from('startups').delete().eq('name', data.name || '');
        if (error) return NextResponse.json({ error: error.message }, { status: 500 });
        await recordAudit(supabase, 'STARTUP_DELETE', data.name || targetId, 'Removed venture from incubator catalog');
        return NextResponse.json({ success: true });
      }

      const requestedId = isUUID(data.id) ? String(data.id) : null;
      let resolvedId = requestedId;
      if (!resolvedId && data.name) {
        const { data: existingByName } = await supabase
          .from('startups')
          .select('id')
          .ilike('name', String(data.name).trim())
          .maybeSingle();
        if (existingByName?.id) resolvedId = existingByName.id;
      }

      const row = {
        id: ensureUUID(resolvedId),
        name: String(data.name || '').trim(),
        tagline: data.tagline || '',
        description: data.description || data.tagline || data.name || '',
        problem: data.problem || '',
        solution: data.solution || '',
        target_audience: data.target_audience || '',
        sector: data.sector || 'DeepTech',
        stage: data.stage || 'MVP_Built',
        founded_year: Number(data.founded_year) || new Date().getFullYear(),
        founder_names: Array.isArray(data.founder_names)
          ? data.founder_names
          : [String(data.founder_names || 'Student Founder')],
        co_founders_count: Number(data.co_founders_count) || 1,
        traction_metric: data.traction_metric || '',
        funding_raised_inr: Number(data.funding_raised_inr) || 0,
        deck_url: data.deck_url || '',
        bmc_url: data.bmc_url || '',
        logo_url: data.logo_url || '',
        website_url: data.website_url || '',
        github_url: data.github_url || '',
        trl_level: Number(data.trl_level) || 1,
        patents_filed: Number(data.patents_filed) || 0,
        pilots_deployed: Number(data.pilots_deployed) || 0,
        is_incubated: data.is_incubated ?? true,
        incubation_cohort: data.incubation_cohort || 'Catalyst Cohort',
        lab_allocated: data.lab_allocated || '',
        skills_needed: Array.isArray(data.skills_needed) ? data.skills_needed : [],
        status: data.status || 'Published',
        updated_at: nowIso,
      };
      const { data: saved, error } = await supabase.from('startups').upsert(row, { onConflict: 'id' }).select().maybeSingle();
      if (error) {
        const status = error.code === '23505' ? 409 : 500;
        const msg =
          error.code === '23505'
            ? `A venture named "${row.name}" already exists. Use a unique venture name.`
            : error.message;
        return NextResponse.json({ error: msg }, { status });
      }
      await recordAudit(supabase, 'STARTUP_SAVE', row.name, `Saved venture (${row.sector}, ${row.stage})`);
      return NextResponse.json({ success: true, data: saved || row });
    }

    // 2. STUDENT PITCHES
    if (entity === 'pitch') {
      if (action === 'update_status') {
        const targetId = String(id || data.id || '');
        const updateFields: any = {
          status: data.status,
          updated_at: nowIso,
        };
        if (data.seed_grant_inr !== undefined) updateFields.seed_grant_inr = Number(data.seed_grant_inr) || 0;
        if (data.assigned_mentor !== undefined) updateFields.assigned_mentor = data.assigned_mentor;
        if (data.allocated_bay !== undefined) updateFields.allocated_bay = data.allocated_bay;

        const { data: saved, error } = isUUID(targetId)
          ? await supabase.from('student_pitches').update(updateFields).eq('id', targetId).select().maybeSingle()
          : await supabase.from('student_pitches').update(updateFields).eq('name', data.name || '').select().maybeSingle();
        if (error) return NextResponse.json({ error: error.message }, { status: 500 });
        await recordAudit(supabase, 'PITCH_STATUS_UPDATE', data.name || targetId, `Status shifted to ${data.status}`);
        return NextResponse.json({ success: true, data: saved });
      }
    }

    // 3. MENTORS
    if (entity === 'mentor') {
      if (action === 'delete') {
        const targetId = String(id || data.id || '');
        const { error } = await supabase.from('mentors').delete().eq('id', targetId);
        if (error) return NextResponse.json({ error: error.message }, { status: 500 });
        await recordAudit(supabase, 'MENTOR_DELETE', data.name || targetId, 'Removed from governance directory');
        return NextResponse.json({ success: true });
      }
      const row = {
        id: String(data.id || `mentor-${Date.now()}`),
        name: String(data.name || '').trim(),
        role: data.role || 'Venture Mentor',
        category: data.category || 'Faculty Advisory',
        department: data.department || 'General',
        affiliation: data.affiliation || '',
        responsibility: data.responsibility || '',
        email: data.email || '',
        image: data.image || '',
        bio: data.bio || '',
      };
      const { data: saved, error } = await supabase.from('mentors').upsert(row, { onConflict: 'id' }).select().maybeSingle();
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      await recordAudit(supabase, 'MENTOR_SAVE', row.name, `Updated governance role (${row.category})`);
      return NextResponse.json({ success: true, data: saved || row });
    }

    // 4. TALENT ROLES
    if (entity === 'role') {
      if (action === 'delete') {
        const targetId = String(id || data.id || '');
        const { error } = await supabase.from('talent_roles').delete().eq('id', targetId);
        if (error) return NextResponse.json({ error: error.message }, { status: 500 });
        await recordAudit(supabase, 'ROLE_DELETE', data.title || targetId, 'Archived talent vacancy');
        return NextResponse.json({ success: true });
      }
      const row = {
        id: String(data.id || `role-${Date.now()}`),
        title: String(data.title || '').trim(),
        startup: String(data.startup || '').trim(),
        founder_lead: data.founderLead || data.founder_lead || 'Founder Team',
        stack: Array.isArray(data.stack) ? data.stack : [],
        commitment: data.commitment || 'Part-Time',
        compensation: data.compensation || 'Equity Vesting',
        is_active: true,
      };
      const { data: saved, error } = await supabase.from('talent_roles').upsert(row, { onConflict: 'id' }).select().maybeSingle();
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      await recordAudit(supabase, 'ROLE_SAVE', row.title, `Listed for startup ${row.startup}`);
      return NextResponse.json({ success: true, data: saved || row });
    }

    // 5. USERS & RBAC
    if (entity === 'user') {
      if (action === 'delete') {
        const targetEmail = String(data.email || '').toLowerCase();
        const targetId = String(id || data.id || '');
        const { error } = isUUID(targetId)
          ? await supabase.from('users').delete().eq('id', targetId)
          : await supabase.from('users').delete().eq('email', targetEmail);
        if (error) return NextResponse.json({ error: error.message }, { status: 500 });
        await recordAudit(supabase, 'USER_DELETE', targetEmail || targetId, 'Removed user record');
        return NextResponse.json({ success: true });
      }

      if (action === 'update_fields') {
        const updateObj: any = { updated_at: nowIso };
        if (data.role !== undefined) updateObj.role = data.role;
        if (data.status !== undefined) updateObj.status = data.status;
        const targetEmail = String(data.email || '').toLowerCase();
        const { data: saved, error } = await supabase.from('users').update(updateObj).eq('email', targetEmail).select().maybeSingle();
        if (error) return NextResponse.json({ error: error.message }, { status: 500 });
        await recordAudit(supabase, 'USER_UPDATE', targetEmail, JSON.stringify(updateObj));
        return NextResponse.json({ success: true, data: saved });
      }

      const cleanEmail = String(data.email || '').toLowerCase().trim();
      const row = {
        email: cleanEmail,
        full_name: String(data.fullName || data.full_name || cleanEmail.split('@')[0]),
        role: data.role || 'student',
        college_name: data.college || data.college_name || 'HITAM Hyderabad',
        department: data.department || 'Engineering',
        status: data.status || 'Active',
        is_hitam_student: data.isHitamStudent ?? cleanEmail.endsWith('@hitam.org'),
        updated_at: nowIso,
      };
      const { data: saved, error } = await supabase.from('users').upsert(row, { onConflict: 'email' }).select().maybeSingle();
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      await recordAudit(supabase, 'USER_SAVE', row.full_name, `Role: ${row.role}, Status: ${row.status}`);
      return NextResponse.json({ success: true, data: saved || row });
    }

    // 6. MAKERSPACE BAYS
    if (entity === 'bay') {
      const row = {
        id: String(data.id || id),
        bay_number: data.bayNumber || data.bay_number || 'Bay',
        name: data.name || 'Makerspace Lab',
        status: data.status || 'Available',
        assigned_startup_id: data.assignedStartupId || null,
        assigned_startup_name: data.assignedStartupName || null,
        equipment: Array.isArray(data.equipment) ? data.equipment : [],
        updated_at: nowIso,
      };
      const { data: saved, error } = await supabase.from('makerspace_bays').upsert(row, { onConflict: 'id' }).select().maybeSingle();
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      await recordAudit(supabase, 'BAY_UPDATE', row.name, `Status: ${row.status}, Assigned: ${row.assigned_startup_name || 'None'}`);
      return NextResponse.json({ success: true, data: saved || row });
    }

    // 7. GRANTS & OPPORTUNITIES (Stored authoritatively inside system_config.stats.grants)
    if (entity === 'grant') {
      const { data: currentConfig } = await supabase.from('system_config').select('stats').eq('id', 'primary').maybeSingle();
      const existingStats =
        currentConfig?.stats && typeof currentConfig.stats === 'object' && !Array.isArray(currentConfig.stats)
          ? currentConfig.stats
          : {};
      const currentGrants: any[] = Array.isArray(existingStats.grants) ? existingStats.grants : [];

      let nextGrants = [...currentGrants];
      if (action === 'delete') {
        const targetId = String(id || data.id || '');
        nextGrants = nextGrants.filter((g: any) => g.id !== targetId);
        await recordAudit(supabase, 'GRANT_DELETE', data.title || targetId, 'Removed opportunity grant');
      } else {
        const idx = nextGrants.findIndex((g: any) => g.id === data.id);
        if (idx >= 0) nextGrants[idx] = data;
        else nextGrants.unshift(data);
        await recordAudit(supabase, 'GRANT_SAVE', data.title || 'Grant', `Configured opportunity from ${data.organization}`);
      }

      const { error } = await supabase
        .from('system_config')
        .upsert({ id: 'primary', stats: { ...existingStats, grants: nextGrants }, updated_at: nowIso }, { onConflict: 'id' });
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      return NextResponse.json({ success: true, data: nextGrants });
    }

    // 8. SYSTEM CONTROLS
    if (entity === 'system_controls') {
      const { error } = await supabase
        .from('system_config')
        .update({
          maintenance_mode: Boolean(data.maintenanceMode),
          registration_freeze: Boolean(data.registrationFreeze),
          pitch_intake_active: Boolean(data.pitchIntakeActive),
          emergency_alert_active: Boolean(data.emergencyAlertActive),
          emergency_alert_title: String(data.emergencyAlertTitle || 'Campus Notice'),
          emergency_alert_message: String(data.emergencyAlertMessage || ''),
          allow_new_signups: Boolean(data.allowNewSignups ?? true),
          updated_at: nowIso,
        })
        .eq('id', 'primary');
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      await recordAudit(supabase, 'SYSTEM_CONTROLS_SAVE', 'Core Platform Guardrails', 'Updated maintenance mode or intake flags');
      return NextResponse.json({ success: true });
    }

    // 9. INQUIRIES
    if (entity === 'inquiry' && action === 'delete') {
      const targetId = String(id || data.id || '');
      const { error } = isUUID(targetId)
        ? await supabase.from('inquiries').delete().eq('id', targetId)
        : await supabase.from('inquiries').delete().eq('email', data.email || '');
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      return NextResponse.json({ success: true });
    }

    // 10. GATE TEAM CHECK-IN
    if (entity === 'team_checkin') {
      const rawToken = String(data.token || '').trim().toUpperCase();
      const coordinatorName = String(data.coordinatorName || 'Coordinator').trim();
      if (!rawToken) return NextResponse.json({ success: false, message: 'Pass token or invite code is required.' }, { status: 400 });

      const { data: team, error: findErr } = await supabase
        .from('event_teams')
        .select('*')
        .or(`qr_token.ilike.${rawToken},invite_code.ilike.${rawToken}`)
        .maybeSingle();

      if (findErr || !team) {
        return NextResponse.json({ success: false, message: 'Invalid or unrecognized entry pass. No team match found in database.' }, { status: 404 });
      }

      if (team.checked_in) {
        return NextResponse.json({
          success: false,
          alreadyCheckedIn: true,
          message: `Duplicate check-in blocked! Pass was already scanned on ${new Date(team.checked_in_at).toLocaleTimeString()} by ${team.checked_in_by || 'Gate Coordinator'}.`,
          team,
        });
      }

      const { data: updatedTeam, error: updErr } = await supabase
        .from('event_teams')
        .update({
          checked_in: true,
          checked_in_at: nowIso,
          checked_in_by: coordinatorName,
          updated_at: nowIso,
        })
        .eq('id', team.id)
        .select()
        .single();

      if (updErr) return NextResponse.json({ success: false, message: updErr.message }, { status: 500 });
      await recordAudit(supabase, 'PASS_CHECK_IN', team.team_name, `Verified at gate by ${coordinatorName} (${team.invite_code})`);
      return NextResponse.json({ success: true, message: `Access granted! Verified ${team.team_name}.`, team: updatedTeam });
    }

    // 11. ADMIN ACCREDITED / VIP PASS ISSUANCE
    if (entity === 'vip_pass') {
      const leadName = String(data.lead?.name || data.fullName || 'VIP Delegate').trim();
      const leadEmail = String(data.lead?.email || data.email || 'delegate@hitam.org').trim().toLowerCase();
      const inviteCode = String(data.reg_code || `EDC-VIP-${Math.floor(1000 + Math.random() * 9000)}`).trim().toUpperCase();
      const qrToken = String(data.qr_token || `EDC-PASS-${inviteCode}-${Math.floor(10000 + Math.random() * 90000)}`);
      const eventId = String(data.event_id || 'concept-fusion-2026');
      const teamName = String(data.team_name || `${leadName} (${data.badge_type || 'VIP Delegate'})`);

      const { data: savedTeam, error: insErr } = await supabase
        .from('event_teams')
        .insert({
          event_id: eventId,
          event_name: String(data.event_name || 'EDC HITAM Event'),
          team_name: teamName,
          invite_code: inviteCode,
          track: String(data.track || 'Open Innovation'),
          lead_name: leadName,
          lead_email: leadEmail,
          lead_roll_no: String(data.lead?.roll_no || leadEmail.split('@')[0] || 'VIP').toUpperCase(),
          lead_phone: String(data.lead?.phone || ''),
          qr_token: qrToken,
          checked_in: false,
          amount_paid_inr: 0.0,
          badge_type: String(data.badge_type || 'VIP Delegate'),
          status: 'Confirmed',
        })
        .select()
        .single();

      if (insErr) return NextResponse.json({ error: insErr.message }, { status: 500 });
      await recordAudit(supabase, 'PASS_ISSUE', leadName, `Issued ${data.badge_type || 'VIP Delegate'} Pass (${inviteCode})`);
      return NextResponse.json({ success: true, data: savedTeam });
    }

    return NextResponse.json({ error: `Unsupported operation: ${entity}/${action}` }, { status: 400 });
  } catch (err: any) {
    console.error('Admin store API error:', err);
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 });
  }
}
