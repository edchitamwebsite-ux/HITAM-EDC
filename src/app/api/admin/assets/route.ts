import { NextResponse } from 'next/server';
import { isRequestAuthorizedAdmin } from '@/lib/auth-security';
import { REPOSITORY_IMAGE_ASSETS, RepositoryAsset } from '@/lib/asset-registry';
import { createAdminClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

const FOLDERS: Array<{ prefix: string; category: RepositoryAsset['category'] }> = [
  { prefix: 'events', category: 'events' },
  { prefix: 'team', category: 'team' },
  { prefix: 'startups', category: 'other' },
  { prefix: 'brand', category: 'brand' },
  { prefix: 'gallery', category: 'events' },
  { prefix: '', category: 'other' },
];

export async function GET(request: Request) {
  try {
    const isAuthed = await isRequestAuthorizedAdmin(request);
    if (!isAuthed) {
      return NextResponse.json({ error: 'Unauthorized: Administrator authentication required' }, { status: 401 });
    }

    const cloudAssets: RepositoryAsset[] = [];

    try {
      const supabase = createAdminClient();
      const { data: bucket } = await supabase.storage.getBucket('event-media');
      if (bucket) {
        const results = await Promise.all(
          FOLDERS.map(async (f) => {
            const { data: files } = await supabase.storage.from('event-media').list(f.prefix, {
              limit: 50,
              sortBy: { column: 'created_at', order: 'desc' },
            });
            return { folder: f, files: files || [] };
          })
        );

        for (const { folder, files } of results) {
          for (const file of files) {
            if (!file.name || !file.id || file.name.startsWith('.')) continue;
            // Skip directory placeholders (objects without metadata size/mimetype when listing root)
            if (!file.metadata) continue;
            const objectPath = folder.prefix ? `${folder.prefix}/${file.name}` : file.name;
            const { data: urlData } = supabase.storage.from('event-media').getPublicUrl(objectPath);
            cloudAssets.push({
              id: `cloud-${file.id}`,
              name: file.name.replace(/^\d+-/, ''),
              path: urlData.publicUrl,
              category: folder.category,
              description: `Uploaded cloud media (${folder.prefix || 'root'})`,
            });
          }
        }
      }
    } catch (storageErr) {
      console.warn('Cloud asset listing warning:', storageErr);
    }

    const combined = [...cloudAssets, ...REPOSITORY_IMAGE_ASSETS];

    return NextResponse.json({
      success: true,
      assets: combined,
      cloudCount: cloudAssets.length,
      repoCount: REPOSITORY_IMAGE_ASSETS.length,
      total: combined.length,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to list assets' }, { status: 500 });
  }
}
