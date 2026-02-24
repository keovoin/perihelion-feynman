import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url)
    const novelId = searchParams.get('novelId')
    const currentChapterNumber = parseInt(searchParams.get('currentChapterNumber') || '0', 10)

    if (!novelId || isNaN(currentChapterNumber)) {
        return NextResponse.json({ error: 'Missing parameters' }, { status: 400 })
    }

    try {
        const nextChapter = await prisma.chapter.findFirst({
            where: {
                novelId,
                chapterNumber: {
                    gt: currentChapterNumber
                }
            },
            orderBy: {
                chapterNumber: 'asc'
            }
        })

        if (!nextChapter) {
            return NextResponse.json({ hasMore: false, chapter: null })
        }

        return NextResponse.json({ hasMore: true, chapter: nextChapter })
    } catch (error) {
        console.error('Error fetching next chapter:', error)
        return NextResponse.json({ error: 'Failed to fetch chapter' }, { status: 500 })
    }
}
