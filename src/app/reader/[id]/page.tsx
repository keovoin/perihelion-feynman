import { prisma } from '@/lib/prisma'
import { notFound, redirect } from 'next/navigation'
import ReaderClient from '@/components/ReaderClient'

export default async function ReaderPage({
    params,
    searchParams
}: {
    params: Promise<{ id: string }>,
    searchParams: Promise<{ chapter?: string }>
}) {
    const { id } = await params;
    const { chapter: chapterId } = await searchParams;

    const novel = await prisma.novel.findUnique({
        where: { id },
        select: { id: true, title: true }
    })

    if (!novel) return notFound()

    let initialChapter;

    if (chapterId) {
        initialChapter = await prisma.chapter.findUnique({
            where: { id: chapterId }
        });
    } else {
        // Default to first chapter
        initialChapter = await prisma.chapter.findFirst({
            where: { novelId: id },
            orderBy: { chapterNumber: 'asc' }
        });
    }

    if (!initialChapter) {
        // If novel exists but has absolutely no chapters
        redirect(`/novel/${id}`)
    }

    return (
        <ReaderClient
            initialChapter={initialChapter}
            novelId={novel.id}
            novelTitle={novel.title}
        />
    )
}
