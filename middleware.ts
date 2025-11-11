import { NextResponse, type NextRequest } from 'next/server';

import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs';

import type { Database } from '@/lib/types/database';

const DASHBOARD_SEGMENT = '/(dashboard)';

export async function middleware(request: NextRequest) {
  if (!request.nextUrl.pathname.startsWith(DASHBOARD_SEGMENT)) {
    return NextResponse.next();
  }

  const response = NextResponse.next();
  const supabase = createMiddlewareClient<Database>({ req: request, res: response });
  const {
    data: { session }
  } = await supabase.auth.getSession();

  if (!session) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = '/(auth)/login';
    const destination = `${request.nextUrl.pathname}${request.nextUrl.search}`;
    redirectUrl.searchParams.set('redirectTo', destination);
    return NextResponse.redirect(redirectUrl);
  }

  return response;
}

export const config = {
  matcher: ['/(dashboard)/:path*']
};

