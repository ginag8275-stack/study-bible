import { createBrowserClient } from '@supabase/ssr';
import type { Database } from '@/lib/types/database';

let browserClient: ReturnType<typeof createBrowserClient<Database>> | null =
  null;

export function getBrowserClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!browserClient) {
    if (!supabaseUrl || !supabaseAnonKey) {
      console.warn(
        'Supabase environment variables are not configured. ' +
          'Please copy .env.local.example to .env.local and fill in your Supabase credentials.',
      );
    }
    browserClient = createBrowserClient<Database>(
      supabaseUrl || 'http://localhost:54321',
      supabaseAnonKey || 'placeholder-key',
    );
  }

  return browserClient;
}

export function hasSupabaseConfig(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return Boolean(url && key && url !== '' && key !== '');
}
