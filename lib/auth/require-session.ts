import { redirect } from 'next/navigation';

import { getSupabaseServerComponentClient } from '@/lib/supabase/server-client';

export const requireSession = async (redirectTo?: string) => {
  const supabase = getSupabaseServerComponentClient();
  const {
    data: { session }
  } = await supabase.auth.getSession();

  if (!session) {
    const url = redirectTo
      ? `/(auth)/login?redirectTo=${encodeURIComponent(redirectTo)}`
      : '/(auth)/login';
    redirect(url);
  }

  return session;
};

