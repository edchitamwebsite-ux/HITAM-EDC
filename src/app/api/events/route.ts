import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

const isUUID = (str?: string | null): boolean =>
  Boolean(str && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(str));

/**
 * GET /api/events
 * Public read-only endpoint for published events (or single event via ?slug=).
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const slug = searchParams.get('slug');
    const supabase = createClient();

    if (slug) {
      const query = supabase
        .from('events')
        .select('*')
        .eq('publication_status', 'Published');
      const { data, error } = isUUID(slug)
        ? await query.eq('id', slug).maybeSingle()
        : await query.eq('slug', slug).maybeSingle();

      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      return NextResponse.json({ success: true, data: data || null });
    }

    const { data, error } = await supabase
      .from('events')
      .select('*')
      .eq('publication_status', 'Published')
      .order('start_time', { ascending: true });

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ success: true, data: data || [] });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
  }
}
