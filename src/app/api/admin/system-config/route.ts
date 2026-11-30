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
      .from('system_config')
      .select('*')
      .eq('id', 'primary')
      .maybeSingle();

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
    const payload = await request.json();
    const supabase = createAdminClient();

    // Fetch existing stats object if present to avoid wiping other nested keys
    const { data: currentRecord } = await supabase
      .from('system_config')
      .select('*')
      .eq('id', 'primary')
      .maybeSingle();

    const existingStats =
      currentRecord && currentRecord.stats && typeof currentRecord.stats === 'object' && !Array.isArray(currentRecord.stats)
        ? currentRecord.stats
        : {};

    const packedStats: any = {
      ...existingStats,
      metrics: payload.stats || existingStats.metrics || [],
      eyebrow: payload.eyebrow ?? existingStats.eyebrow ?? 'HYDERABAD INSTITUTE OF TECHNOLOGY AND MANAGEMENT · EDC AUTONOMOUS',
      primaryCtaText: payload.primaryCtaText ?? existingStats.primaryCtaText ?? 'Pitch Your Idea',
      secondaryCtaText: payload.secondaryCtaText ?? existingStats.secondaryCtaText ?? 'Explore Flagship Conclave',
      endorsements: payload.endorsements ?? existingStats.endorsements ?? ['NAAC A+ Accredited', 'T-Hub Ecosystem Partner', '24/7 Green Makerspace'],
      conclaveTitle: payload.conclaveTitle ?? existingStats.conclaveTitle ?? 'Concept Fusion 2026',
      conclaveTagline: payload.conclaveTagline ?? existingStats.conclaveTagline ?? 'Multidisciplinary innovation sprint bringing hardware prototypes, faculty mentors, and venture capital syndicates under one campus roof.',
    };

    if (payload.siteContent) {
      packedStats.siteContent = payload.siteContent;
    }

    const rowToUpsert: any = {
      id: 'primary',
      headline: payload.headline !== undefined ? payload.headline : (currentRecord?.headline || 'Autonomous Student Foundry & Venture Incubation'),
      subheadline: payload.subheadline !== undefined ? payload.subheadline : (currentRecord?.subheadline || 'Catalyzing engineering student IP into venture-backed technology companies through multidisciplinary makerspaces, non-dilutive seed grants, and tier-one VC syndicates.'),
      ticker_text: payload.tickerText !== undefined ? payload.tickerText : (currentRecord?.ticker_text ?? 'Concept Fusion 2026: Registrations Open — Limited Venue Capacity'),
      ticker_active: payload.tickerActive !== undefined ? payload.tickerActive : (currentRecord?.ticker_active ?? true),
      ticker_urgent: payload.tickerUrgent !== undefined ? payload.tickerUrgent : (currentRecord?.ticker_urgent ?? false),
      conclave_spots_total: payload.conclaveSpotsTotal !== undefined ? payload.conclaveSpotsTotal : (currentRecord?.conclave_spots_total ?? 100),
      conclave_spots_registered: payload.conclaveSpotsRegistered !== undefined ? payload.conclaveSpotsRegistered : (currentRecord?.conclave_spots_registered ?? 0),
      conclave_prize: payload.conclavePrize !== undefined ? payload.conclavePrize : (currentRecord?.conclave_prize ?? '₹2,50,000 Prize Pool'),
      conclave_dates: payload.conclaveDates !== undefined ? payload.conclaveDates : (currentRecord?.conclave_dates ?? 'March 18–20, 2026'),
      eyebrow: payload.eyebrow !== undefined ? payload.eyebrow : (currentRecord?.eyebrow || 'HYDERABAD INSTITUTE OF TECHNOLOGY AND MANAGEMENT · EDC AUTONOMOUS'),
      primary_cta_text: payload.primaryCtaText !== undefined ? payload.primaryCtaText : (currentRecord?.primary_cta_text || 'Pitch Your Idea'),
      secondary_cta_text: payload.secondaryCtaText !== undefined ? payload.secondaryCtaText : (currentRecord?.secondary_cta_text || 'Explore Flagship Conclave'),
      endorsements: payload.endorsements !== undefined ? payload.endorsements : (currentRecord?.endorsements || ['NAAC A+ Accredited', 'T-Hub Ecosystem Partner', '24/7 Green Makerspace']),
      conclave_title: payload.conclaveTitle !== undefined ? payload.conclaveTitle : (currentRecord?.conclave_title || 'Concept Fusion 2026'),
      conclave_tagline: payload.conclaveTagline !== undefined ? payload.conclaveTagline : (currentRecord?.conclave_tagline || 'Multidisciplinary innovation sprint bringing hardware prototypes, faculty mentors, and venture capital syndicates under one campus roof.'),
      stats: packedStats,
      updated_at: new Date().toISOString(),
    };

    // If explicit columns exist in DB table, populate them as well (safely handled by PostgreSQL if added)
    if (payload.eyebrow !== undefined) rowToUpsert.eyebrow = payload.eyebrow;
    if (payload.primaryCtaText !== undefined) rowToUpsert.primary_cta_text = payload.primaryCtaText;
    if (payload.secondaryCtaText !== undefined) rowToUpsert.secondary_cta_text = payload.secondaryCtaText;
    if (payload.endorsements !== undefined) rowToUpsert.endorsements = payload.endorsements;
    if (payload.conclaveTitle !== undefined) rowToUpsert.conclave_title = payload.conclaveTitle;
    if (payload.conclaveTagline !== undefined) rowToUpsert.conclave_tagline = payload.conclaveTagline;

    let { data, error } = await supabase
      .from('system_config')
      .upsert(rowToUpsert)
      .select()
      .maybeSingle();

    // If upsert failed due to unexpected dedicated column names, fall back to core schema
    if (error && (error.message?.includes('column') || error.code === '42703')) {
      const fallbackRow = {
        id: 'primary',
        headline: rowToUpsert.headline,
        subheadline: rowToUpsert.subheadline,
        ticker_text: rowToUpsert.ticker_text,
        ticker_active: rowToUpsert.ticker_active,
        ticker_urgent: rowToUpsert.ticker_urgent,
        conclave_spots_total: rowToUpsert.conclave_spots_total,
        conclave_spots_registered: rowToUpsert.conclave_spots_registered,
        conclave_prize: rowToUpsert.conclave_prize,
        conclave_dates: rowToUpsert.conclave_dates,
        stats: packedStats,
        updated_at: new Date().toISOString(),
      };
      const retry = await supabase.from('system_config').upsert(fallbackRow).select().maybeSingle();
      data = retry.data;
      error = retry.error;
    }

    if (error) {
      console.error('System config upsert error:', error);
      const isPermDenied = error.message?.toLowerCase().includes('permission denied') || error.code === '42501';
      const userFriendlyMessage = isPermDenied
        ? 'Database write permission denied: SUPABASE_SERVICE_ROLE_KEY must be configured in server environment to persist changes to Supabase Cloud.'
        : error.message;
      return NextResponse.json({ error: userFriendlyMessage }, { status: 500 });
    }

    return NextResponse.json({ success: true, data: rowToUpsert });
  } catch (err: any) {
    console.error('System config exception:', err);
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
  }
}
