import { auth } from '@/auth';
import prisma from '@/lib/prisma';
import { isProfileComplete } from '@/lib/profile';
import { NextResponse } from 'next/server';

export const proxy = auth(async (request) => {
  if (request.auth?.user?.id) {
    const pathname = request.nextUrl.pathname;

    if (pathname.startsWith('/onboarding')) {
      return NextResponse.next();
    }

    try {
      const user = await prisma.user.findUnique({
        where: { id: request.auth.user.id },
        select: {
          gender: true,
          age: true,
          height: true,
          weight: true,
          activityLevel: true,
        },
      });

      if (!user || !isProfileComplete(user)) {
        if (pathname.startsWith('/api/')) {
          return NextResponse.json(
            {
              message: 'Complete your profile before using this feature',
              success: false,
              status: 403,
            },
            { status: 403 }
          );
        }

        return NextResponse.redirect(new URL('/onboarding', request.url));
      }

      return NextResponse.next();
    } catch (error) {
      console.error('Failed to verify profile completion:', error);

      if (pathname.startsWith('/api/')) {
        return NextResponse.json(
          {
            message: 'Unable to verify profile status',
            success: false,
            status: 503,
          },
          { status: 503 }
        );
      }

      return NextResponse.redirect(new URL('/onboarding', request.url));
    }
  }

  if (request.nextUrl.pathname.startsWith('/api/')) {
    return NextResponse.json(
      { message: 'Authentication required', success: false, status: 401 },
      { status: 401 }
    );
  }

  if (request.nextUrl.pathname === '/') {
    return NextResponse.next();
  }

  const signInUrl = new URL('/', request.url);
  signInUrl.searchParams.set('callbackUrl', request.nextUrl.href);

  return NextResponse.redirect(signInUrl);
});

export const config = {
  matcher: [
    '/',
    '/dashboard/:path*',
    '/onboarding/:path*',
    '/api-docs/:path*',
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
