import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import mammoth from 'mammoth'

export async function POST(request: Request) {
    try {
        const session = await getSession()
        if (!session || session.role !== 'ADMIN') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const formData = await request.formData()
        const title = formData.get('title') as string
        const summary = formData.get('summary') as string
        const coverImageUrl = formData.get('coverImageUrl') as string
        const file = formData.get('file') as File

        if (!title || !file) {
            return NextResponse.json({ error: 'Title and file are required' }, { status: 400 })
        }

        const arrayBuffer = await file.arrayBuffer()
        let fullText = ''

        if (file.name.endsWith('.docx')) {
            // Parse DOCX using Mammoth
            const buffer = Buffer.from(arrayBuffer)
            const result = await mammoth.extractRawText({ buffer })
            fullText = result.value
        } else if (file.name.endsWith('.txt')) {
            // Parse TXT natively using TextDecoder
            const decoder = new TextDecoder('utf-8')
            fullText = decoder.decode(arrayBuffer)
        } else {
            return NextResponse.json({ error: 'Unsupported file type. Use .txt or .docx' }, { status: 400 })
        }

        if (!fullText.trim()) {
            return NextResponse.json({ error: 'File appears to be empty or unreadable.' }, { status: 400 })
        }

        // Rough chapter splitting algorithm
        // Assumes chapters start with "Chapter X" or "chapter X" on a new line
        const chapterRegex = /(?:\n|^)\s*(Chapter\s+\d+.*?)\s*\n/ig;
        const splitContent = fullText.split(chapterRegex)

        // If no chapters found, treat the whole file as a single prologue/chapter 1
        const chapters: { title: string; content: string }[] = []

        if (splitContent.length <= 1) {
            chapters.push({ title: 'Chapter 1', content: fullText.trim() })
        } else {
            // splitContent will look like:
            // ["intro text", "Chapter 1 title", "chapter 1 content", "Chapter 2 title", "chapter 2 content"]
            let contentIndex = splitContent[0].trim() ? 0 : 1;

            if (splitContent[0].trim()) {
                chapters.push({ title: 'Prologue', content: splitContent[0].trim() })
            }

            for (let i = 1; i < splitContent.length; i += 2) {
                const chapTitle = splitContent[i].trim()
                const chapContent = splitContent[i + 1] ? splitContent[i + 1].trim() : ''
                if (chapTitle || chapContent) {
                    chapters.push({ title: chapTitle, content: chapContent })
                }
            }
        }

        // Save to database transactionally
        const novel = await prisma.novel.create({
            data: {
                title,
                summary,
                coverImageUrl,
                chapters: {
                    create: chapters.map((chap, index) => ({
                        chapterNumber: index + 1,
                        title: chap.title,
                        content: chap.content,
                    }))
                }
            }
        })

        return NextResponse.json({ success: true, novelId: novel.id, chapterCount: chapters.length })

    } catch (error: any) {
        console.error('Upload Error:', error)
        return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 })
    }
}
