import { getSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'

export default async function AdminNovelPage({ params }: { params: Promise<{ id: string }> }) {
    const session = await getSession()
    if (!session || session.role !== 'ADMIN') {
        redirect('/login')
    }

    const { id } = await params

    const novel = await prisma.novel.findUnique({
        where: { id },
        include: {
            chapters: {
                orderBy: { chapterNumber: 'asc' },
                select: { id: true, title: true, chapterNumber: true, createdAt: true }
            },
            _count: { select: { chapters: true } }
        }
    })

    if (!novel) return notFound()

    async function deleteNovel() {
        'use server'
        await prisma.novel.delete({ where: { id } })
        redirect('/admin')
    }

    return (
        <div className="admin-layout">
            <header className="admin-header">
                <div className="header-content">
                    <Link href="/admin" className="back-link">← Dashboard</Link>
                    <h1>Manage Novel</h1>
                    <nav>
                        <Link href="/" className="nav-link">View Site</Link>
                        <form action="/api/auth/logout" method="POST" style={{ display: 'inline' }}>
                            <button type="submit" className="nav-link logout logout-btn">Logout</button>
                        </form>
                    </nav>
                </div>
            </header>

            <main className="admin-main">
                <div className="novel-header">
                    <div className="novel-meta">
                        <h2>{novel.title}</h2>
                        <span className="chapter-count">{novel._count.chapters} chapters</span>
                    </div>
                    <div className="actions">
                        <Link href={`/novel/${novel.id}`} className="btn-secondary" target="_blank">
                            View Public Page
                        </Link>
                        <form action={deleteNovel}>
                            <button
                                type="submit"
                                className="btn-danger"
                                onClick={() => { /* confirmation handled by browser */ }}
                            >
                                Delete Novel
                            </button>
                        </form>
                    </div>
                </div>

                {novel.summary && (
                    <div className="summary-box">
                        <h3>Synopsis</h3>
                        <p>{novel.summary}</p>
                    </div>
                )}

                <section className="chapters-section">
                    <h3>Chapters ({novel._count.chapters})</h3>
                    {novel.chapters.length === 0 ? (
                        <p className="empty">No chapters found.</p>
                    ) : (
                        <div className="chapter-list">
                            {novel.chapters.map((chapter: { id: string; title: string | null; chapterNumber: number; createdAt: Date }) => (
                                <div key={chapter.id} className="chapter-row">
                                    <span className="chapter-num">{chapter.chapterNumber}</span>
                                    <span className="chapter-title">
                                        {chapter.title || `Chapter ${chapter.chapterNumber}`}
                                    </span>
                                    <Link
                                        href={`/reader/${novel.id}?chapter=${chapter.id}`}
                                        className="read-link"
                                        target="_blank"
                                    >
                                        Read
                                    </Link>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </main>

            <style>{`
        .admin-layout {
          min-height: 100vh;
          background-color: #f8fafc;
          color: #1e293b;
        }

        .admin-header {
          background: white;
          border-bottom: 1px solid #e2e8f0;
          padding: 1rem 2rem;
        }

        .header-content {
          max-width: 1200px;
          margin: 0 auto;
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .header-content h1 {
          font-size: 1.25rem;
          font-weight: 600;
          flex: 1;
        }

        .back-link {
          color: #64748b;
          font-weight: 500;
          white-space: nowrap;
        }

        .back-link:hover {
          color: #0f172a;
        }

        nav {
          display: flex;
          gap: 1.5rem;
          align-items: center;
        }

        .nav-link {
          color: #64748b;
          font-weight: 500;
        }

        .nav-link:hover {
          color: #0f172a;
        }

        .logout {
          color: #ef4444;
        }

        .logout-btn {
          background: none;
          border: none;
          padding: 0;
          cursor: pointer;
          font-size: inherit;
          font-family: inherit;
        }

        .admin-main {
          max-width: 1200px;
          margin: 2rem auto;
          padding: 0 2rem;
          display: flex;
          flex-direction: column;
          gap: 2rem;
        }

        .novel-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          flex-wrap: wrap;
          gap: 1rem;
        }

        .novel-meta h2 {
          font-size: 1.75rem;
          font-weight: 700;
        }

        .chapter-count {
          font-size: 0.875rem;
          color: #64748b;
        }

        .actions {
          display: flex;
          gap: 0.75rem;
          align-items: center;
          flex-wrap: wrap;
        }

        .btn-secondary {
          background: #f1f5f9;
          color: #475569;
          padding: 0.5rem 1rem;
          border-radius: 0.375rem;
          font-weight: 500;
          border: 1px solid #e2e8f0;
          font-size: 0.875rem;
          white-space: nowrap;
        }

        .btn-secondary:hover {
          background: #e2e8f0;
        }

        .btn-danger {
          background: #fef2f2;
          color: #b91c1c;
          padding: 0.5rem 1rem;
          border-radius: 0.375rem;
          font-weight: 500;
          border: 1px solid #fecaca;
          font-size: 0.875rem;
          cursor: pointer;
          white-space: nowrap;
        }

        .btn-danger:hover {
          background: #fee2e2;
        }

        .summary-box {
          background: white;
          border-radius: 0.5rem;
          padding: 1.5rem;
          border: 1px solid #e2e8f0;
        }

        .summary-box h3 {
          font-size: 1rem;
          font-weight: 600;
          margin-bottom: 0.5rem;
        }

        .summary-box p {
          color: #64748b;
          line-height: 1.6;
        }

        .chapters-section {
          background: white;
          border-radius: 0.5rem;
          padding: 1.5rem;
          border: 1px solid #e2e8f0;
        }

        .chapters-section h3 {
          font-size: 1.125rem;
          font-weight: 600;
          margin-bottom: 1rem;
          padding-bottom: 0.75rem;
          border-bottom: 1px solid #e2e8f0;
        }

        .empty {
          color: #64748b;
          font-size: 0.875rem;
        }

        .chapter-list {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .chapter-row {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 0.75rem;
          border-radius: 0.375rem;
          background: #f8fafc;
          border: 1px solid #e2e8f0;
        }

        .chapter-num {
          background: #e0e7ff;
          color: #4338ca;
          width: 2rem;
          height: 2rem;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 0.25rem;
          font-weight: 700;
          font-size: 0.75rem;
          flex-shrink: 0;
        }

        .chapter-title {
          flex: 1;
          font-size: 0.9375rem;
          color: #1e293b;
        }

        .read-link {
          color: #4f46e5;
          font-size: 0.875rem;
          font-weight: 500;
          white-space: nowrap;
        }

        .read-link:hover {
          color: #4338ca;
          text-decoration: underline;
        }
      `}</style>
        </div>
    )
}
