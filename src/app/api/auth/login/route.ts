import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcrypt'
import { signToken } from '@/lib/auth'
import { cookies } from 'next/headers'

export async function POST(request: Request) {
    try {
        const formData = await request.formData()
        const username = formData.get('username') as string
        const password = formData.get('password') as string

        if (!username || !password) {
            return NextResponse.redirect(new URL('/login?error=Missing+credentials', request.url))
        }

        // Auto-create admin if it's the very first user (for testing/setup)
        const userCount = await prisma.user.count()
        if (userCount === 0) {
            const hashedPassword = await bcrypt.hash(password, 10)
            const newUser = await prisma.user.create({
                data: {
                    username,
                    passwordHash: hashedPassword,
                    role: 'ADMIN',
                },
            })

            const token = await signToken({ userId: newUser.id, role: newUser.role })
            const cookieStore = await cookies()
            cookieStore.set('session_token', token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'lax',
                maxAge: 60 * 60 * 24 * 7, // 1 week
                path: '/',
            })

            return NextResponse.redirect(new URL('/admin', request.url), 303)
        }

        // Normal login flow
        const user = await prisma.user.findUnique({ where: { username } })
        if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
            return NextResponse.redirect(new URL('/login?error=Invalid+credentials', request.url))
        }

        const token = await signToken({ userId: user.id, role: user.role })
        const cookieStore = await cookies()
        cookieStore.set('session_token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 60 * 60 * 24 * 7, // 1 week
            path: '/',
        })

        return NextResponse.redirect(new URL(user.role === 'ADMIN' ? '/admin' : '/', request.url), 303)
    } catch (error) {
        console.error('Login error:', error)
        return NextResponse.redirect(new URL('/login?error=Internal+error', request.url), 303)
    }
}
