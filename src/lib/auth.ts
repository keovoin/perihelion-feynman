import jwt from 'jsonwebtoken'
import { cookies } from 'next/headers'

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key-change-in-prod'

function getJwtSecret(): string {
    if (!process.env.JWT_SECRET && process.env.NODE_ENV === 'production') {
        throw new Error('JWT_SECRET environment variable is required in production')
    }
    return JWT_SECRET
}

export interface SessionPayload {
    userId: string
    role: 'USER' | 'ADMIN'
}

export async function signToken(payload: SessionPayload) {
    return jwt.sign(payload, getJwtSecret(), { expiresIn: '7d' })
}

export async function verifyToken(token: string): Promise<SessionPayload | null> {
    try {
        return jwt.verify(token, getJwtSecret()) as SessionPayload
    } catch {
        return null
    }
}

export async function getSession(): Promise<SessionPayload | null> {
    const cookieStore = await cookies()
    const token = cookieStore.get('session_token')?.value

    if (!token) return null
    return verifyToken(token)
}

export async function clearSession() {
    const cookieStore = await cookies()
    cookieStore.delete('session_token')
}
