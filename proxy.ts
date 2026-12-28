import { NextResponse, type NextRequest } from 'next/server';
import { PRELAUNCH_MODE } from '@/lib/launch-mode';

const PRELAUNCH_PAGES = new Set([
  '/',
  '/login',
  '/register',
  '/broker/onboarding',
  '/waitlist',
  '/auth/callback',
  '/terms',
  '/privacy',
  '/grievance',
  '/property-disclaimer',
]);

function isAllowedDuringPrelaunch(pathname: string): boolean {
  if (PRELAUNCH_PAGES.has(pathname)) return true;
  if (pathname === '/api/health' || pathname === '/api/auth') return true;
  if (pathname.startsWith('/api/auth/')) return true;
  if (pathname.startsWith('/api/media/')) return true;
  return false;
}

export function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const isOwnerPropertyForm = pathname === '/seeker/requirements/new' && request.nextUrl.searchParams.get('mode') === 'sell';
  if (!PRELAUNCH_MODE || isAllowedDuringPrelaunch(pathname) || isOwnerPropertyForm) {
    return NextResponse.next();
  }

  if (pathname === '/api/requirements' && request.method === 'POST') {
    return NextResponse.next();
  }

  if (pathname === '/api/upload' && request.method === 'POST') {
    return NextResponse.next();
  }

  if (request.nextUrl.pathname.startsWith('/api/')) {
    return NextResponse.json(
      { error: 'Hemlo is in pre-launch. Join the waitlist for early access.' },
      { status: 503 }
    );
  }

  return NextResponse.redirect(new URL('/', request.url));
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|woff2?)$).*)',
  ],
};
