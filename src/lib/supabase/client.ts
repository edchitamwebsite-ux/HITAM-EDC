import { createBrowserClient } from '@supabase/ssr';

const DEFAULT_SUPABASE_URL = 'https://zuqysklqojrsnfumxhrc.supabase.co';
const DEFAULT_SUPABASE_ANON_KEY = 'sb_publishable_FgDfguhlWbYEN_n5LWixTA_A7cyns1b';

export function getSafeSupabaseUrl(rawUrl?: string): string {
  let url = (rawUrl || '').trim().replace(/^['"]|['"]$/g, '');
  // Guard against accidental key-in-URL swaps (e.g. pasting sb_publishable_... into URL)
  if (!url || url.startsWith('sb_') || url.includes('your-project') || url === 'undefined' || url === 'null') {
    return DEFAULT_SUPABASE_URL;
  }
  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    url = `https://${url}`;
  }
  try {
    const parsed = new URL(url);
    if (!parsed.hostname.includes('.') && parsed.hostname !== 'localhost') {
      return DEFAULT_SUPABASE_URL;
    }
    return url;
  } catch {
    return DEFAULT_SUPABASE_URL;
  }
}

export function getSafeSupabaseKey(rawKey?: string): string {
  const key = (rawKey || '').trim().replace(/^['"]|['"]$/g, '');
  // Guard against accidental URL-in-key swaps (e.g. pasting https://... into Key)
  if (!key || key.startsWith('http://') || key.startsWith('https://') || key.includes('supabase.co') || key.includes('your-anon-key') || key === 'undefined' || key === 'null') {
    return DEFAULT_SUPABASE_ANON_KEY;
  }
  return key;
}

export function createClient() {
  const url = getSafeSupabaseUrl(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const key = getSafeSupabaseKey(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  return createBrowserClient(url, key);
}
