import { NextResponse } from 'next/server';
import { isRequestAuthorizedAdmin } from '@/lib/auth-security';
import { REPOSITORY_IMAGE_ASSETS } from '@/lib/asset-registry';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const isAuthed = await isRequestAuthorizedAdmin(request);
    if (!isAuthed) {
      return NextResponse.json({ error: 'Unauthorized: Administrator authentication required' }, { status: 401 });
    }

    return NextResponse.json({
      success: true,
      assets: REPOSITORY_IMAGE_ASSETS,
      total: REPOSITORY_IMAGE_ASSETS.length,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to list assets' }, { status: 500 });
  }
}
