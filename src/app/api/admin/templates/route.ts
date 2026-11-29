import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';
import { isRequestAuthorizedAdmin } from '@/lib/auth-security';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const isAuthed = await isRequestAuthorizedAdmin(request);
    if (!isAuthed) {
      return NextResponse.json({ error: 'Unauthorized: Administrator authentication required' }, { status: 401 });
    }
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('event_templates')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, data: data || [] });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const isAuthed = await isRequestAuthorizedAdmin(request);
    if (!isAuthed) {
      return NextResponse.json(
        { error: 'Unauthorized: Administrator authentication required' },
        { status: 401 }
      );
    }

    const template = await request.json();
    if (!template || !template.name) {
      return NextResponse.json({ error: 'Template name is required' }, { status: 400 });
    }

    const supabase = createAdminClient();
    const row = {
      id: template.id || `tmpl-${Date.now()}`,
      name: template.name,
      description: template.description || '',
      category: template.category || 'Workshop',
      is_archived: template.is_archived ?? false,
      version: template.version || 1,
      structure: template.structure || {},
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from('event_templates')
      .upsert(row)
      .select()
      .maybeSingle();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, data });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const isAuthed = await isRequestAuthorizedAdmin(request);
    if (!isAuthed) {
      return NextResponse.json(
        { error: 'Unauthorized: Administrator authentication required' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'Template ID is required' }, { status: 400 });
    }

    const supabase = createAdminClient();
    const { error } = await supabase.from('event_templates').delete().eq('id', id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, message: 'Template removed' });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
  }
}
