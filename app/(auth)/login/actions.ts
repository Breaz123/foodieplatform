'use server';

import { headers } from 'next/headers';

import { getSupabaseServerActionClient } from '@/lib/supabase/server-client';

const DEFAULT_REDIRECT = '/(dashboard)';

const getWebsiteUrl = () => process.env.WEBSITE_URL ?? 'http://localhost:3000';

type RequestMagicLinkArgs = {
  email: string;
  redirectTo?: string | null;
};

export async function requestMagicLinkAction({
  email,
  redirectTo
}: RequestMagicLinkArgs): Promise<{ success: boolean; error?: string }> {
  const supabase = getSupabaseServerActionClient();

  const originHeader = headers().get('origin');
  const baseUrl = originHeader ?? getWebsiteUrl();
  const nextPath = redirectTo && redirectTo.trim().length > 0 ? redirectTo : DEFAULT_REDIRECT;
  const emailRedirectTo = `${baseUrl}/(auth)/callback?next=${encodeURIComponent(nextPath)}`;

  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo,
      shouldCreateUser: true
    }
  });

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true };
}

