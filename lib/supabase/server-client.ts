import { cookies } from 'next/headers';
import { cache } from 'react';

import {
  createRouteHandlerClient,
  createServerActionClient,
  createServerComponentClient
} from '@supabase/auth-helpers-nextjs';
import { createClient } from '@supabase/supabase-js';

import type { Database } from '@/lib/types/database';

const getSupabaseUrl = () => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url) {
    throw new Error('NEXT_PUBLIC_SUPABASE_URL is not set');
  }
  return url;
};

const getAnonKey = () => {
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? process.env.SUPABASE_ANON_KEY;
  if (!anonKey) {
    throw new Error('Supabase anon key is not set');
  }
  return anonKey;
};

const getServiceRoleKey = () => {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY is not set');
  }
  return key;
};

export const getSupabaseServerComponentClient = cache(() =>
  createServerComponentClient<Database>({ cookies })
);

export const getSupabaseServerActionClient = () =>
  createServerActionClient<Database>({ cookies });

export const getSupabaseRouteHandlerClient = () => createRouteHandlerClient<Database>({ cookies });

export const getSupabaseServiceRoleClient = cache(() =>
  createClient<Database>(getSupabaseUrl(), getServiceRoleKey(), {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  })
);

