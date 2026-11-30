import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { getSafeSupabaseUrl, getSafeSupabaseKey } from './client';

export function createClient() {
  const cookieStore = cookies();
  const url = getSafeSupabaseUrl(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const key = getSafeSupabaseKey(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

  return createServerClient(
    url,
    key,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value;
        },
        set(name: string, value: string, options: CookieOptions) {
          try {
            cookieStore.set({ name, value, ...options });
          } catch (error) {
            // Can be ignored if called from a Server Component
          }
        },
        remove(name: string, options: CookieOptions) {
          try {
            cookieStore.set({ name, value: '', ...options });
          } catch (error) {
            // Can be ignored if called from a Server Component
          }
        },
      },
    }
  );
}

export function createAdminClient() {
  const cookieStore = cookies();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;
  const url = getSafeSupabaseUrl(process.env.NEXT_PUBLIC_SUPABASE_URL);

  if (!serviceRoleKey) {
    return createClient();
  }

  return createServerClient(
    url,
    getSafeSupabaseKey(serviceRoleKey),
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value;
        },
        set(name: string, value: string, options: CookieOptions) {
          try {
            cookieStore.set({ name, value, ...options });
          } catch (error) {}
        },
        remove(name: string, options: CookieOptions) {
          try {
            cookieStore.set({ name, value: '', ...options });
          } catch (error) {}
        },
      },
    }
  );
}
