import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { jwtVerify } from 'jose'

const JWT_SECRET = new TextEncoder().encode(
    process.env.JWT_SECRET || 'super-secret-key-change-in-prod'
)

export async function proxy(request: NextRequest) {
    if (request.nextUrl.pathname.startsWith('/admin')) {
        const token = request.cookies.get('session_token')?.value

        if (!token) {
            return NextResponse.redirect(new URL('/login', request.url))
        }

        try {
            const { payload } = await jwtVerify(token, JWT_SECRET)
            if (payload.role !== 'ADMIN') {
                return NextResponse.redirect(new URL('/login', request.url))
            }
        } catch {
            // Token is invalid or expired
            const response = NextResponse.redirect(new URL('/login', request.url))
            response.cookies.delete('session_token')
            return response
        }
    }

    return NextResponse.next()
}

export const config = {
    matcher: ['/admin/:path*'],
}
