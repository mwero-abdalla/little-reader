import { NextRequest, NextResponse } from 'next/server';
import { decrypt } from '@/lib/auth';

// Paths that don't require authentication
const publicPaths = ['/', '/login', '/api/v1/auth/login', '/api/v1/sync'];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 1. Check if the path is public
  if (publicPaths.includes(pathname)) {
    return NextResponse.next();
  }

  // 2. Get the session from cookies
  const session = request.cookies.get('session')?.value;

  if (!session) {
    // Redirect to login if accessing protected route without session
    if (pathname.startsWith('/dashboard') || pathname.startsWith('/admin')) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
    return NextResponse.next();
  }

  // 3. Decrypt and verify session
  try {
    const payload = await decrypt(session);
    const user = payload.user as any;
    
    // Authorization checks
    if (pathname.startsWith('/admin') && user?.type !== 'ngo' && user?.type !== 'school') {
       // Only NGOs and Schools can access admin
       return NextResponse.redirect(new URL('/dashboard', request.url));
    }

    return NextResponse.next();
  } catch (err) {
    console.error('Middleware session verification failed:', err);
    return NextResponse.redirect(new URL('/login', request.url));
  }
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
