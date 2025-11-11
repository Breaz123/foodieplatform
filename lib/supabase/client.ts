import { createBrowserClient } from '@supabase/auth-helpers-nextjs';

import type { Database } from '@/lib/types/database';

const getSupabaseUrl = () => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url) {
    throw new Error('NEXT_PUBLIC_SUPABASE_URL is not set');
  }
  return url;
};

const getAnonKey = () => {
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!anonKey) {
    throw new Error('NEXT_PUBLIC_SUPABASE_ANON_KEY is not set');
  }
  return anonKey;
};

export const createSupabaseBrowserClient = () =>
  createBrowserClient<Database>(getSupabaseUrl(), getAnonKey());

