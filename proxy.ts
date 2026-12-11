import { auth } from '@/auth';
import { NextResponse } from 'next/server';

export const proxy = auth((request) => {
  console.log('Proxy triggered:', request.nextUrl.pathname);
  console.log('User ID:', request.auth?.user?.id);
  if (request.auth?.user?.id) {
    return NextResponse.next();
  }

  if (request.nextUrl.pathname.startsWith('/api/')) {
    return NextResponse.json(
      { message: 'Authentication required', success: false, status: 401 },
      { status: 401 }
    );
  }

  const signInUrl = new URL('/', request.url);
  signInUrl.searchParams.set('callbackUrl', request.nextUrl.href);

  return NextResponse.redirect(signInUrl);
});

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/onboarding/:path*',
    '/food-log/:path*',
    '/water-log/:path*',
    '/profile/:path*',
    '/api/users/:path*',
    '/api/food-logs/:path*',
    '/api/foods/:path*',
    '/api/water-logs/:path*',
    '/api/recommendations/:path*',
  ],
};
