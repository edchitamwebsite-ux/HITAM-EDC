import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';
import { isRequestAuthorizedAdmin } from '@/lib/auth-security';

export const dynamic = 'force-dynamic';

/**
 * EDC HITAM — Automated Event Lifecycle Cron Sync
 * Runs periodically via Vercel Cron to update database status for concluded events.
 */
export async function GET(request: Request) {
  try {
    const authHeader = request.headers.get('authorization');
    const cronSecret = process.env.CRON_SECRET;

    // Validate either valid CRON_SECRET or authorized administrator session
    const isCronAuthorized = Boolean(cronSecret && authHeader === `Bearer ${cronSecret}`);
    const isAdminAuthorized = await isRequestAuthorizedAdmin(request);

    if (!isCronAuthorized && !isAdminAuthorized) {
      return NextResponse.json({ error: 'Unauthorized: Valid CRON_SECRET or administrator session required' }, { status: 401 });
    }

    const supabase = createAdminClient();
    const nowIso = new Date().toISOString();

    // 1. Mark concluded events as Completed (if not manually overridden)
    const { data: concludedEvents, error: concludedErr } = await supabase
      .from('events')
      .update({
        lifecycle_status: 'Completed',
        registration_status: 'Closed',
        updated_at: nowIso,
      })
      .lt('end_time', nowIso)
      .eq('is_manual_override', false)
      .neq('lifecycle_status', 'Completed')
      .neq('publication_status', 'Draft')
      .select('id, title, end_time');

    if (concludedErr) {
      console.error('Cron concluded events error:', concludedErr);
    }

    // 2. Mark passed deadlines as Closed (if not capacity full or concluded)
    const { data: closedRegEvents, error: closedErr } = await supabase
      .from('events')
      .update({
        registration_status: 'Closed',
        updated_at: nowIso,
      })
      .lt('registration_deadline', nowIso)
      .eq('is_manual_override', false)
      .eq('registration_status', 'Open')
      .select('id, title');

    if (closedErr) {
      console.error('Cron closed registrations error:', closedErr);
    }

    return NextResponse.json({
      success: true,
      timestamp: nowIso,
      concluded_count: concludedEvents?.length || 0,
      closed_reg_count: closedRegEvents?.length || 0,
      concluded_events: concludedEvents || [],
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
  }
}
