import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createAdminClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

const StartupSubmitSchema = z.object({
  name: z.string().min(2, 'Startup or project name is required (min 2 chars)'),
  tagline: z.string().min(5, 'Elevator tagline is required (min 5 chars)'),
  problem: z.string().min(10, 'Problem description must be at least 10 characters'),
  solution: z.string().min(10, 'Solution description must be at least 10 characters'),
  target_audience: z.string().optional().default('General Market'),
  sector: z.string().default('AgriTech'),
  stage: z.string().default('Ideation'),
  lead_email: z.string().email().optional().default('student@hitam.org'),
  founder_names: z.union([z.array(z.string()), z.string()]).optional().default([]),
  skills_needed: z.union([z.array(z.string()), z.string()]).optional().default([]),
  funding_requested: z.number().optional().default(100000),
  deck_url: z.string().url('Must be a valid URL (include https://)').or(z.literal('')).optional(),
});

export async function POST(request: Request) {
  try {
    const rawBody = await request.json();
    if (rawBody && typeof rawBody.deck_url === 'string') {
      const trimmedDeck = rawBody.deck_url.trim();
      if (trimmedDeck && !/^https?:\/\//i.test(trimmedDeck) && !trimmedDeck.startsWith('/')) {
        rawBody.deck_url = `https://${trimmedDeck}`;
      }
    }

    const parseResult = StartupSubmitSchema.safeParse(rawBody);
    if (!parseResult.success) {
      const flattened = parseResult.error.flatten().fieldErrors;
      const firstErr = Object.entries(flattened)
        .map(([field, msgs]) => `${field}: ${(msgs || []).join(', ')}`)
        .join(' | ');
      return NextResponse.json(
        {
          error: firstErr || 'Validation failed — check required fields',
          details: flattened,
        },
        { status: 422 }
      );
    }

    const validData = parseResult.data;
    const supabase = createAdminClient();

    // Respect admin pitch intake toggle
    const { data: sysConfig } = await supabase
      .from('system_config')
      .select('pitch_intake_active')
      .eq('id', 'primary')
      .maybeSingle();

    if (sysConfig && sysConfig.pitch_intake_active === false) {
      return NextResponse.json(
        { error: 'Student pitch intake is temporarily closed by administration for milestone audits.' },
        { status: 403 }
      );
    }

    const { data, error } = await supabase
      .from('student_pitches')
      .insert({
        name: validData.name.trim(),
        tagline: validData.tagline.trim(),
        problem: validData.problem.trim(),
        solution: validData.solution.trim(),
        sector: validData.sector,
        stage: validData.stage,
        lead_email: validData.lead_email.trim().toLowerCase(),
        funding_requested: validData.funding_requested,
        status: 'Under_Review',
        deck_url: validData.deck_url || null,
      })
      .select()
      .single();

    if (error) {
      console.error('Supabase insert error for student_pitches:', error);
      return NextResponse.json(
        { error: error.message || 'Could not record pitch in Supabase database.' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Venture idea successfully logged into EDC Catalyst Cohort registry.',
      id: data.id,
      data,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 });
  }
}
