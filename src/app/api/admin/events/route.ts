import { isRequestAuthorizedAdmin } from '@/lib/auth-security';
import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const isAuthed = await isRequestAuthorizedAdmin(request);
    if (!isAuthed) {
      return NextResponse.json({ error: 'Unauthorized: Administrator authentication required' }, { status: 401 });
    }
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('events')
      .select('*')
      .order('start_time', { ascending: true });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, data });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const isAuthed = await isRequestAuthorizedAdmin(request);
    if (!isAuthed) {
      return NextResponse.json({ error: 'Unauthorized: Administrator authentication required' }, { status: 401 });
    }
    const event = await request.json();
    if (!event || !event.title) {
      return NextResponse.json({ error: 'Event title is required' }, { status: 400 });
    }

    const supabase = createAdminClient();

    const isUUID = (str?: string) => Boolean(str && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(str));
    const effectiveId = isUUID(event.id) ? event.id : (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : undefined);

    // Prepare full row
    const fullRow: any = {
      ...(effectiveId ? { id: effectiveId } : {}),
      title: event.title,
      slug: event.slug,
      tagline: event.tagline || '',
      category: event.category || 'Workshop',
      description: event.description || '',
      about: event.about || '',
      banner_url: event.banner_url || '',
      poster_url: event.poster_url || '',
      start_time: event.start_time,
      end_time: event.end_time,
      venue: event.venue || 'HITAM Green Campus Arena',
      location: event.location || 'Medchal, Hyderabad',
      max_registrations: event.max_registrations || 100,
      current_registrations: event.current_registrations || 0,
      prize_pool_inr: event.prize_pool_inr || 0,
      is_team_event: event.is_team_event ?? true,
      min_team_size: event.min_team_size || 1,
      max_team_size: event.max_team_size || 4,
      registration_fee_inr: event.registration_fee_inr || 0,
      status: event.status || 'Published',
      registration_open: event.registration_open ?? true,
      registration_deadline: event.registration_deadline,
      waitlist_enabled: event.waitlist_enabled ?? true,
      require_approval: event.require_approval ?? false,
      eligibility_criteria: event.eligibility_criteria || '',
      rules: event.rules || '',
      faqs: event.faqs || [],
      coordinators: event.coordinators || '',
      is_featured: event.is_featured ?? false,
      publication_status: event.publication_status || 'Published',
      lifecycle_status: event.lifecycle_status || 'Upcoming',
      registration_status: event.registration_status || 'Open',
      is_manual_override: event.is_manual_override ?? false,
      manual_override_status: event.manual_override_status || null,
      manual_override_reason: event.manual_override_reason || null,
      manual_override_at: event.manual_override_at || null,
      manual_override_by: event.manual_override_by || null,
      agenda: event.agenda || [],
      speakers: event.speakers || [],
      prizes: event.prizes || [],
      sponsors: event.sponsors || [],
      custom_questions: event.custom_questions || [],
      popup_config: event.popup_config || {},
      sections_order: event.sections_order || ['about','agenda','speakers','prizes','eligibility','rules','faqs','sponsors'],
      show_on_events_page: event.show_on_events_page ?? true,
      show_on_homepage: event.show_on_homepage ?? false,
      show_in_popup: event.show_in_popup ?? false,
      show_in_footer: event.show_in_footer ?? false,
      hide_from_public: event.hide_from_public ?? false,
      gallery_images: event.gallery_images || [],
      custom_sections: event.custom_sections || [],
      format: event.format || 'In-Person',
      organizer: event.organizer || 'EDC HITAM',
      contact_person: event.contact_person || '',
      contact_email: event.contact_email || '',
      contact_phone: event.contact_phone || '',
      online_meeting_url: event.online_meeting_url || '',
      duration_label: event.duration_label || '',
      timezone: event.timezone || 'IST (UTC+05:30)',
      is_paid_event: event.is_paid_event ?? false,
      team_fee_inr: event.team_fee_inr || 0,
      payment_status: event.payment_status || 'unpaid',
      payment_order_id: event.payment_order_id || null,
      payment_reference: event.payment_reference || null,
      amount_paid_inr: event.amount_paid_inr || 0,
      updated_at: new Date().toISOString(),
    };

    let { data, error } = await supabase
      .from('events')
      .upsert(fullRow)
      .select()
      .maybeSingle();

    // If new columns don't exist yet, retry with baseline schema columns
    if (error && (error.message?.includes('column') || error.code === '42703')) {
      const basicRow = {
        ...(fullRow.id ? { id: fullRow.id } : {}),
        title: fullRow.title,
        slug: fullRow.slug,
        tagline: fullRow.tagline,
        category: fullRow.category,
        description: fullRow.description,
        about: fullRow.about,
        banner_url: fullRow.banner_url,
        poster_url: fullRow.poster_url,
        start_time: fullRow.start_time,
        end_time: fullRow.end_time,
        venue: fullRow.venue,
        location: fullRow.location,
        max_registrations: fullRow.max_registrations,
        current_registrations: fullRow.current_registrations,
        prize_pool_inr: fullRow.prize_pool_inr,
        is_team_event: fullRow.is_team_event,
        min_team_size: fullRow.min_team_size,
        max_team_size: fullRow.max_team_size,
        registration_fee_inr: fullRow.registration_fee_inr,
        status: fullRow.status,
        registration_open: fullRow.registration_open,
        registration_deadline: fullRow.registration_deadline,
        waitlist_enabled: fullRow.waitlist_enabled,
        require_approval: fullRow.require_approval,
        is_featured: fullRow.is_featured,
        updated_at: new Date().toISOString(),
      };
      const retry = await supabase.from('events').upsert(basicRow).select().maybeSingle();
      data = retry.data;
      error = retry.error;
    }

    if (error) {
      console.error('Events API upsert error:', error);
      const isPermDenied = error.message?.toLowerCase().includes('permission denied') || error.code === '42501';
      const userFriendlyMessage = isPermDenied
        ? 'Database write permission denied: SUPABASE_SERVICE_ROLE_KEY must be configured in server environment to persist changes to Supabase Cloud.'
        : error.message;
      return NextResponse.json({ error: userFriendlyMessage }, { status: 500 });
    }

    return NextResponse.json({ success: true, data });
  } catch (err: any) {
    console.error('Events API exception:', err);
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const isAuthed = await isRequestAuthorizedAdmin(request);
    if (!isAuthed) {
      return NextResponse.json({ error: 'Unauthorized: Administrator authentication required' }, { status: 401 });
    }
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'Event ID required' }, { status: 400 });
    }

    const supabase = createAdminClient();
    const { error } = await supabase.from('events').delete().eq('id', id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, message: 'Event deleted' });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
  }
}
