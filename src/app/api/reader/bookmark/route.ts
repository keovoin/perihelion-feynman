import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'

export async function POST(request: Request) {
    try {
        const session = await getSession()
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const { novelId, chapterId } = await request.json()

        if (!novelId || !chapterId) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
        }

        const bookmark = await prisma.bookmark.upsert({
            where: {
                userId_novelId: {
                    userId: session.userId,
                    novelId: novelId,
                }
            },
            update: {
                chapterId: chapterId,
            },
            create: {
                userId: session.userId,
                novelId: novelId,
                chapterId: chapterId,
            }
        })

        return NextResponse.json({ success: true, bookmark })

    } catch (error: unknown) {
        console.error('Bookmark Error:', error)
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}
