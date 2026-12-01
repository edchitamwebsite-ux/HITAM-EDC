import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createAdminClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

const InquirySchema = z.object({
  name: z.string().min(2, 'Name is required').max(150),
  email: z.string().email('Valid email address is required').max(255),
  subject: z.string().min(2).max(200).optional().default('General Inquiry'),
  message: z.string().min(5, 'Message must be at least 5 characters').max(5000),
  category: z.string().max(100).optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = InquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Please complete all required inquiry fields cleanly.', details: parsed.error.flatten().fieldErrors },
        { status: 422 }
      );
    }

    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from('inquiries')
      .insert({
        name: parsed.data.name.trim(),
        email: parsed.data.email.trim().toLowerCase(),
        subject: parsed.data.subject.trim(),
        message: parsed.data.message.trim(),
        category: parsed.data.category || parsed.data.subject.trim(),
        status: 'New',
      })
      .select()
      .single();

    if (error) {
      console.error('Inquiries insert error:', error);
      return NextResponse.json({ error: error.message || 'Failed to save inquiry.' }, { status: 500 });
    }

    return NextResponse.json({ success: true, data });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 });
  }
}
