import { auth } from '@/auth';
import ROUTES from '@/routes';
import { NextResponse } from 'next/server';

export const proxy = auth((request) => {
  if (request.auth?.user?.id) {
    return NextResponse.next();
  }

  if (request.nextUrl.pathname.startsWith('/api/')) {
    return NextResponse.json(
      { message: 'Authentication required', success: false, status: 401 },
      { status: 401 }
    );
  }

  const signInUrl = new URL(ROUTES.LOGIN, request.url);
  signInUrl.searchParams.set('callbackUrl', request.nextUrl.href);

  return NextResponse.redirect(signInUrl);
});

export const config = {
  matcher: [
    '/',
    '/dashboard/:path*',
    '/food-logs/:path*',
    '/onboarding/:path*',
    '/log-food/:path*',
    '/profile/:path*',
    '/api-docs/:path*',
    '/api/chat',
  ],
};
