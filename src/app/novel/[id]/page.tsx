import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import Image from 'next/image'
import { notFound } from 'next/navigation'

export default async function NovelDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;

    const novel = await prisma.novel.findUnique({
        where: { id },
        include: {
            chapters: {
                orderBy: { chapterNumber: 'asc' },
                select: { id: true, title: true, chapterNumber: true }
            },
            _count: { select: { chapters: true } }
        }
    })

    if (!novel) {
        notFound()
    }

    // Find first chapter id to start reading
    const firstChapterId = novel.chapters[0]?.id

    return (
        <div className="detail-layout">
            <header className="detail-header">
                <nav className="header-nav">
                    <Link href="/" className="back-btn">← Library</Link>
                    <div className="logo-small">📖 NovelReader</div>
                </nav>
            </header>

            <main className="detail-main">
                <div className="hero-section">
                    <div className="cover-container">
                        {novel.coverImageUrl ? (
                            <Image src={novel.coverImageUrl} alt={novel.title} className="cover-img" fill unoptimized />
                        ) : (
                            <div className="cover-placeholder">
                                <span>{novel.title.charAt(0)}</span>
                            </div>
                        )}
                    </div>

                    <div className="novel-info">
                        <h1>{novel.title}</h1>
                        <div className="meta-info">
                            <span className="badge">{novel._count.chapters} Chapters</span>
                            <span className="badge">Status: Completed</span>
                        </div>

                        <div className="summary-box">
                            <h3>Synopsis</h3>
                            <p>{novel.summary || 'No synopsis provided.'}</p>
                        </div>

                        <div className="action-buttons">
                            {firstChapterId ? (
                                <Link href={`/reader/${novel.id}?chapter=${firstChapterId}`} className="btn-read-primary">
                                    Start Reading
                                </Link>
                            ) : (
                                <button className="btn-disabled" disabled>No Chapters Available</button>
                            )}
                        </div>
                    </div>
                </div>

                <section className="chapter-list-section">
                    <h2>Table of Contents</h2>
                    <div className="chapter-grid">
                        {novel.chapters.map((chapter: { id: string, title: string | null, chapterNumber: number }) => (
                            <Link
                                href={`/reader/${novel.id}?chapter=${chapter.id}`}
                                key={chapter.id}
                                className="chapter-link"
                            >
                                <div className="chapter-item">
                                    <span className="chapter-number">{chapter.chapterNumber}</span>
                                    <span className="chapter-title">{chapter.title || `Chapter ${chapter.chapterNumber}`}</span>
                                </div>
                            </Link>
                        ))}
                    </div>
                </section>
            </main>

            <style>{`
        .detail-layout {
          min-height: 100vh;
          background-color: #0d0f1a;
          color: #e2e8f0;
        }

        .detail-header {
          padding: 1rem 2rem;
          background: rgba(13, 15, 26, 0.9);
          border-bottom: 1px solid rgba(255,255,255,0.05);
          position: sticky;
          top: 0;
          z-index: 100;
        }

        .header-nav {
          max-width: 1200px;
          margin: 0 auto;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .logo-small {
          font-weight: 700;
          color: #fff;
          opacity: 0.8;
        }

        .back-btn {
          color: #94a3b8;
          font-weight: 500;
          transition: color 0.2s;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .back-btn:hover {
          color: #f8fafc;
        }

        .detail-main {
          max-width: 1000px;
          margin: 0 auto;
          padding: 3rem 2rem;
        }

        .hero-section {
          display: flex;
          gap: 3rem;
          margin-bottom: 4rem;
        }

        .cover-container {
          flex: 0 0 300px;
          border-radius: 1rem;
          overflow: hidden;
          box-shadow: 0 20px 40px rgba(0,0,0,0.5);
          border: 1px solid rgba(255,255,255,0.1);
        }

        .cover-img {
          width: 100%;
          height: auto;
          aspect-ratio: 2/3;
          object-fit: cover;
          display: block;
        }

        .cover-placeholder {
          width: 100%;
          aspect-ratio: 2/3;
          background: linear-gradient(135deg, #2a1b38 0%, #1a1c2c 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 6rem;
          font-weight: 800;
          color: rgba(255,255,255,0.05);
        }

        .novel-info {
          flex: 1;
        }

        .novel-info h1 {
          font-size: 2.5rem;
          font-weight: 800;
          color: white;
          margin-bottom: 1rem;
          line-height: 1.2;
        }

        .meta-info {
          display: flex;
          gap: 1rem;
          margin-bottom: 2rem;
        }

        .badge {
          background: rgba(255,255,255,0.05);
          border: 1px solid rgba(255,255,255,0.1);
          padding: 0.25rem 0.75rem;
          border-radius: 2rem;
          font-size: 0.875rem;
          color: #cbd5e1;
        }

        .summary-box {
          background: rgba(255,255,255,0.02);
          padding: 1.5rem;
          border-radius: 1rem;
          border: 1px solid rgba(255,255,255,0.05);
          margin-bottom: 2rem;
        }

        .summary-box h3 {
          font-size: 1.125rem;
          color: white;
          margin-bottom: 0.75rem;
        }

        .summary-box p {
          color: #94a3b8;
          line-height: 1.7;
          font-size: 1rem;
        }

        .action-buttons {
          display: flex;
          gap: 1rem;
        }

        .btn-read-primary {
          background: linear-gradient(90deg, #ff4b82 0%, #ff7b54 100%);
          color: white;
          padding: 1rem 2rem;
          border-radius: 0.5rem;
          font-weight: 700;
          font-size: 1.125rem;
          transition: all 0.2s;
          box-shadow: 0 4px 15px rgba(255, 75, 130, 0.3);
          border: none;
          display: inline-block;
        }

        .btn-read-primary:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(255, 75, 130, 0.4);
        }

        .btn-disabled {
          background: #334155;
          color: #94a3b8;
          padding: 1rem 2rem;
          border-radius: 0.5rem;
          font-weight: 500;
          border: none;
          cursor: not-allowed;
        }

        .chapter-list-section h2 {
          font-size: 1.5rem;
          color: white;
          margin-bottom: 1.5rem;
          padding-bottom: 0.5rem;
          border-bottom: 1px solid rgba(255,255,255,0.1);
        }

        .chapter-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 1rem;
        }

        .chapter-link {
          text-decoration: none;
        }

        .chapter-item {
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.05);
          padding: 1rem;
          border-radius: 0.5rem;
          display: flex;
          gap: 1rem;
          align-items: center;
          transition: all 0.2s;
        }

        .chapter-item:hover {
          background: rgba(255,255,255,0.08);
          border-color: rgba(255,255,255,0.15);
          transform: translateX(4px);
        }

        .chapter-number {
          background: rgba(255, 75, 130, 0.1);
          color: #ff4b82;
          width: 2rem;
          height: 2rem;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 0.25rem;
          font-weight: 700;
          font-size: 0.875rem;
        }

        .chapter-title {
          color: #cbd5e1;
          font-size: 0.9375rem;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        @media (max-width: 768px) {
          .hero-section {
            flex-direction: column;
            gap: 2rem;
          }
          
          .cover-container {
            max-width: 250px;
            margin: 0 auto;
          }

          .novel-info {
            text-align: center;
          }

          .meta-info {
            justify-content: center;
          }

          .summary-box {
            text-align: left;
          }

          .action-buttons {
            justify-content: center;
          }

          .detail-main {
            padding: 2rem 1.5rem;
          }
        }
      `}</style>
        </div>
    )
}
