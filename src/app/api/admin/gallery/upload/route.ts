import { NextResponse } from 'next/server';
import { isRequestAuthorizedAdmin } from '@/lib/auth-security';
import { createAdminClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

const MAX_FILE_SIZE = 8 * 1024 * 1024; // 8 MB
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);
const ALLOWED_FOLDERS = new Set(['events', 'team', 'startups', 'brand', 'gallery']);

export async function POST(request: Request) {
  try {
    const isAuthed = await isRequestAuthorizedAdmin(request);
    if (!isAuthed) {
      return NextResponse.json(
        { error: 'Unauthorized: Administrator authentication required' },
        { status: 401 }
      );
    }

    const formData = await request.formData().catch(() => null);
    if (!formData) {
      return NextResponse.json({ error: 'Invalid multipart form data payload' }, { status: 400 });
    }

    const file = formData.get('file') as File | null;
    const mediaType = (formData.get('media_type') as string) || 'event_photograph';
    const caption = (formData.get('caption') as string) || '';
    const eventId = (formData.get('event_id') as string) || '';
    const requestedFolder = String(formData.get('folder') || 'gallery').toLowerCase().trim();
    const folder = ALLOWED_FOLDERS.has(requestedFolder) ? requestedFolder : 'gallery';

    if (!file) {
      return NextResponse.json({ error: 'No file provided in form data' }, { status: 400 });
    }

    // 1. Validate File Size
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: `File size exceeds 8MB limit (${(file.size / (1024 * 1024)).toFixed(2)} MB uploaded).` },
        { status: 400 }
      );
    }

    // 2. Validate MIME Type
    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: `Unsupported file type: ${file.type}. Only JPEG, PNG, WebP, and AVIF images are permitted.` },
        { status: 400 }
      );
    }

    // 3. Ensure Storage Bucket 'event-media' exists and upload file
    const supabase = createAdminClient();
    const { error: bucketErr } = await supabase.storage.getBucket('event-media');
    if (bucketErr) {
      const { error: createErr } = await supabase.storage.createBucket('event-media', {
        public: true,
        fileSizeLimit: MAX_FILE_SIZE,
        allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'],
      });
      if (createErr && !String(createErr.message || '').toLowerCase().includes('already exists')) {
        return NextResponse.json(
          { error: `Could not initialize storage bucket 'event-media': ${createErr.message}` },
          { status: 502 }
        );
      }
    }

    const sanitizedName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_').toLowerCase();
    const objectPath = `${folder}/${Date.now()}-${sanitizedName}`;
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const { error: uploadError } = await supabase.storage
      .from('event-media')
      .upload(objectPath, buffer, {
        contentType: file.type,
        upsert: true,
      });

    if (uploadError) {
      console.warn('Supabase storage upload error:', uploadError);
      return NextResponse.json(
        {
          error: `Storage upload failed: ${uploadError.message}`,
          details: uploadError,
        },
        { status: 502 }
      );
    }

    const { data: publicUrlData } = supabase.storage
      .from('event-media')
      .getPublicUrl(objectPath);

    const publicUrl = publicUrlData.publicUrl;

    return NextResponse.json({
      success: true,
      asset: {
        id: `upload-${Date.now()}`,
        url: publicUrl,
        path: publicUrl,
        name: file.name,
        fileName: objectPath,
        category: folder,
        size: file.size,
        mimeType: file.type,
        mediaType: mediaType === 'promotional_asset' ? 'promotional_asset' : 'event_photograph',
        caption: caption.trim(),
        eventId: eventId.trim() || undefined,
        createdAt: new Date().toISOString(),
      },
    });
  } catch (err: any) {
    console.error('Error handling gallery upload:', err);
    return NextResponse.json(
      { error: err.message || 'Internal server error while processing image upload' },
      { status: 500 }
    );
  }
}
