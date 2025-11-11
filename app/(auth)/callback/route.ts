import { NextRequest, NextResponse } from 'next/server';

import { getSupabaseRouteHandlerClient } from '@/lib/supabase/server-client';

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get('code');
  const next = requestUrl.searchParams.get('next') ?? '/(dashboard)';

  if (!code) {
    return NextResponse.redirect(new URL('/(auth)/login?error=missing_code', request.url));
  }

  const supabase = getSupabaseRouteHandlerClient();
  await supabase.auth.exchangeCodeForSession(code);

  return NextResponse.redirect(new URL(next, request.url));
}

