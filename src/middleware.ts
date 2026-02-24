import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Simplified middleware since we can't easily verify jsonwebtoken in Edge runtime (it uses Node crypto).
// For a real app, we'd use 'jose' or just rely on API route checks.
// Here we'll just check for the presence of the cookie for simple protected routes 
// and do real verification in the Server Actions/API routes.

export function middleware(request: NextRequest) {
    const token = request.cookies.get('session_token')?.value

    if (request.nextUrl.pathname.startsWith('/admin')) {
        if (!token) {
            return NextResponse.redirect(new URL('/login', request.url))
        }
    }

    return NextResponse.next()
}

export const config = {
    matcher: ['/admin/:path*'],
}
