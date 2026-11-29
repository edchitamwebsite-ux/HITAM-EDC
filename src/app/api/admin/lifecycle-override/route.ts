import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';
import { isRequestAuthorizedAdmin } from '@/lib/auth-security';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const isAuthed = await isRequestAuthorizedAdmin(request);
    if (!isAuthed) {
      return NextResponse.json(
        { error: 'Unauthorized: Administrator privileges required' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { event_id, event_title, previous_status, new_status, reason, admin_email } = body;

    if (!event_id || !new_status || !reason) {
      return NextResponse.json(
        { error: 'Missing required fields: event_id, new_status, reason' },
        { status: 400 }
      );
    }

    const supabase = createAdminClient();
    const nowIso = new Date().toISOString();

    // 1. Update event override state in Supabase
    const { data: updatedEvent, error: evtErr } = await supabase
      .from('events')
      .update({
        is_manual_override: true,
        manual_override_status: new_status,
        manual_override_reason: reason,
        manual_override_at: nowIso,
        manual_override_by: admin_email || 'admin@hitam.org',
        updated_at: nowIso,
      })
      .eq('id', event_id)
      .select()
      .maybeSingle();

    if (evtErr) {
      console.warn('Failed to update event manual override status in Supabase:', evtErr);
    }

    // 2. Insert into event_lifecycle_logs audit ledger
    const logId = `log-${Date.now()}`;
    const { data: logEntry, error: logErr } = await supabase
      .from('event_lifecycle_logs')
      .insert({
        id: logId,
        event_id,
        event_title: event_title || updatedEvent?.title || 'Campus Event',
        previous_status: previous_status || 'Auto',
        new_status,
        admin_email: admin_email || 'admin@hitam.org',
        reason,
        trigger_type: 'manual_override',
        is_manual_override: true,
        created_at: nowIso,
      })
      .select()
      .maybeSingle();

    if (logErr) {
      console.warn('Failed to insert lifecycle audit log in Supabase:', logErr);
    }

    return NextResponse.json({
      success: true,
      log: logEntry || {
        id: logId,
        event_id,
        new_status,
        reason,
        created_at: nowIso,
      },
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Server error' },
      { status: 500 }
    );
  }
}
