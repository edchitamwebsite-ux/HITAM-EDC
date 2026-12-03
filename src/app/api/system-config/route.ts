import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

/**
 * Public, read-only endpoint for homepage editorial copy and active announcements.
 * Does not expose internal administrative controls or maintenance toggles.
 */
export async function GET() {
  try {
    const supabase = createClient();
    let { data, error } = await supabase
      .from('system_config')
      .select(`
        id,
        headline,
        subheadline,
        ticker_text,
        ticker_active,
        ticker_urgent,
        conclave_spots_total,
        conclave_spots_registered,
        conclave_prize,
        conclave_dates,
        stats,
        eyebrow,
        primary_cta_text,
        secondary_cta_text,
        endorsements,
        conclave_title,
        conclave_tagline,
        updated_at
      `)
      .eq('id', 'primary')
      .maybeSingle();

    if (error && (error.message?.includes('column') || error.code === '42703')) {
      const retry = await supabase
        .from('system_config')
        .select('id, headline, subheadline, ticker_text, ticker_active, ticker_urgent, conclave_spots_total, conclave_spots_registered, conclave_prize, conclave_dates, stats, updated_at')
        .eq('id', 'primary')
        .maybeSingle();
      data = retry.data as any;
      error = retry.error;
    }

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, data });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
  }
}
