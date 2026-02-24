'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { useInView } from 'react-intersection-observer'
import Link from 'next/link'

interface Chapter {
    id: string
    novelId: string
    chapterNumber: number
    title: string | null
    content: string
}

interface ReaderProps {
    initialChapter: Chapter
    novelId: string
    novelTitle: string
}

export default function ReaderClient({ initialChapter, novelId, novelTitle }: ReaderProps) {
    const [chapters, setChapters] = useState<Chapter[]>([initialChapter])
    const [loading, setLoading] = useState(false)
    const [hasMore, setHasMore] = useState(true)
    const [currentChapterTitle, setCurrentChapterTitle] = useState(initialChapter.title)

    const { ref, inView } = useInView({
        rootMargin: '400px', // Trigger load before they hit the very bottom
    })

    // Used to keep track of highest chapter loaded to prevent duplicate fetches
    const highestChapterLoaded = useRef(initialChapter.chapterNumber)

    const loadNextChapter = useCallback(async () => {
        if (loading || !hasMore) return

        setLoading(true)
        try {
            const res = await fetch(`/api/reader/next-chapter?novelId=${novelId}&currentChapterNumber=${highestChapterLoaded.current}`)
            if (!res.ok) throw new Error('Failed to fetch next chapter')

            const data = await res.json()

            if (data.hasMore && data.chapter) {
                setChapters(prev => [...prev, data.chapter])
                highestChapterLoaded.current = data.chapter.chapterNumber
                setHasMore(true)

                // Quietly update bookmark
                fetch('/api/reader/bookmark', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ novelId, chapterId: data.chapter.id })
                }).catch(err => console.error('Failed to save bookmark', err))
            } else {
                setHasMore(false)
            }
        } catch (error) {
            console.error('Failed to load next chapter:', error)
        } finally {
            setLoading(false)
        }
    }, [loading, hasMore, novelId])

    useEffect(() => {
        if (inView) {
            loadNextChapter()
        }
    }, [inView, loadNextChapter])

    // Optional: Update URL and header as user scrolls through chapters
    // In a real implementation we could use IntersectionObserver on chapter wrappers
    // For simplicity, we just keep the header showing the current novel

    return (
        <div className="reader-layout">
            <header className="reader-header">
                <div className="header-content">
                    <Link href={`/novel/${novelId}`} className="back-btn">← Back to Novel</Link>
                    <div className="novel-title">{novelTitle}</div>
                </div>
            </header>

            <main className="reader-main">
                {chapters.map((chapter) => (
                    <article key={chapter.id} className="chapter-content">
                        <h2 className="chapter-title">{chapter.title || `Chapter ${chapter.chapterNumber}`}</h2>
                        <div
                            className="chapter-text"
                            // Assuming content might have simple formatting or paragraphs. 
                            // For a TXT file, we replace newlines with br or p tags via CSS preservation.
                            dangerouslySetInnerHTML={{ __html: formatContent(chapter.content) }}
                        />
                        <hr className="chapter-divider" />
                    </article>
                ))}

                {hasMore && (
                    <div ref={ref} className="loading-trigger">
                        {loading ? <div className="loader">Loading next chapter...</div> : null}
                    </div>
                )}

                {!hasMore && chapters.length > 0 && (
                    <div className="end-of-novel">
                        <h3>You've reached the end!</h3>
                        <p>Thanks for reading.</p>
                        <Link href="/" className="btn-home">Return Home</Link>
                    </div>
                )}
            </main>

            <style jsx>{`
        .reader-layout {
          min-height: 100vh;
          background-color: #121212; /* Darker background for reading */
          color: #d1d5db; /* Softer text color for reduced eye strain */
        }

        .reader-header {
           position: sticky;
           top: 0;
           background: rgba(18, 18, 18, 0.95);
           backdrop-filter: blur(10px);
           border-bottom: 1px solid rgba(255,255,255,0.05);
           padding: 1rem;
           z-index: 50;
        }

        .header-content {
          max-width: 800px;
          margin: 0 auto;
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .back-btn {
          color: #9ca3af;
          font-weight: 500;
          font-size: 0.875rem;
        }

        .back-btn:hover {
          color: white;
        }

        .novel-title {
           font-weight: 600;
           color: #fff;
           white-space: nowrap;
           overflow: hidden;
           text-overflow: ellipsis;
        }

        .reader-main {
           max-width: 800px;
           margin: 0 auto;
           padding: 2rem 1rem;
        }

        .chapter-content {
           margin-bottom: 4rem;
        }

        .chapter-title {
           font-size: 2rem;
           font-weight: 700;
           color: #f3f4f6;
           margin-bottom: 2.5rem;
           text-align: center;
        }

        .chapter-text {
           font-size: 1.125rem;
           line-height: 1.8;
           color: #cbd5e1;
        }
        
        .chapter-text p {
           margin-bottom: 1.5rem;
        }

        .chapter-divider {
           border: none;
           border-top: 1px solid rgba(255,255,255,0.1);
           margin: 4rem auto;
           width: 50%;
        }

        .loading-trigger {
           min-height: 100px;
           display: flex;
           align-items: center;
           justify-content: center;
        }

        .loader {
           color: #6b7280;
           font-size: 0.875rem;
           animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }

        @keyframes pulse {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: .5;
          }
        }

        .end-of-novel {
           text-align: center;
           padding: 4rem 1rem;
           background: rgba(255,255,255,0.02);
           border-radius: 1rem;
           margin-top: 4rem;
        }

        .end-of-novel h3 {
           font-size: 1.5rem;
           color: white;
           margin-bottom: 0.5rem;
        }
        
        .end-of-novel p {
           color: #9ca3af;
           margin-bottom: 2rem;
        }

        .btn-home {
           background: #374151;
           color: white;
           padding: 0.75rem 1.5rem;
           border-radius: 0.5rem;
           font-weight: 500;
           transition: background 0.2s;
        }

        .btn-home:hover {
           background: #4b5563;
        }
      `}</style>
        </div>
    )
}

function formatContent(text: string) {
    if (!text) return '';
    // If it looks like raw HTML, return it
    if (text.includes('<p>') || text.includes('<div>')) return text;

    // Convert plain text newlines to paragraphs
    return text
        .split('\n')
        .filter(paragraph => paragraph.trim().length > 0)
        .map(paragraph => `<p>${paragraph}</p>`)
        .join('');
}
