import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const supabase = createClient();
    const nowIso = new Date().toISOString();

    // 1. Check active scheduled announcement in Supabase announcements table
    const { data: ann } = await supabase
      .from('announcements')
      .select('*')
      .eq('is_active', true)
      .lte('start_time', nowIso)
      .gte('end_time', nowIso)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (ann) {
      return NextResponse.json(ann);
    }

    // 2. Fallback to any published Supabase event flagged with show_in_popup = true
    const { data: popupEvent } = await supabase
      .from('events')
      .select('*')
      .eq('publication_status', 'Published')
      .eq('show_in_popup', true)
      .order('start_time', { ascending: true })
      .limit(1)
      .maybeSingle();

    if (popupEvent) {
      return NextResponse.json({
        id: `ann-${popupEvent.id}`,
        event_id: popupEvent.id,
        title: `${popupEvent.title} — Registrations Open`,
        message: popupEvent.tagline || popupEvent.description,
        image_url: popupEvent.poster_url || popupEvent.banner_url || undefined,
        cta_label: 'View Event & Register',
        cta_url: `/events/${popupEvent.slug}`,
        type: 'modal_popup',
        target_audience: 'all',
        repeat_policy: 'once_per_session',
        version: 1,
        start_time: popupEvent.start_time,
        end_time: popupEvent.end_time,
        is_active: true,
        is_urgent: false,
        created_at: popupEvent.created_at,
        updated_at: popupEvent.updated_at,
        event: popupEvent,
      });
    }

    return NextResponse.json(null);
  } catch {
    return NextResponse.json(null);
  }
}
