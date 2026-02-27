import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import Image from 'next/image'
import { getSession } from '@/lib/auth'

export default async function Home() {
  const session = await getSession()
  const novels = await prisma.novel.findMany({
    orderBy: { createdAt: 'desc' },
    include: { _count: { select: { chapters: true } } }
  })

  // We fetch bookmarks mapping if user is logged in
  const bookmarkMap: Record<string, string> = {}
  if (session) {
    const marks = await prisma.bookmark.findMany({
      where: { userId: session.userId }
    })
    marks.forEach((m: { novelId: string; chapterId: string }) => {
      bookmarkMap[m.novelId] = m.chapterId
    })
  }

  return (
    <div className="home-container">
      <header className="home-header">
        <div className="header-content">
          <div className="logo">📖 NovelReader</div>
          <nav>
            {session?.role === 'ADMIN' ? (
              <Link href="/admin" className="login-link dashboard-link">Admin Dashboard</Link>
            ) : (
              <Link href="/login" className="login-link">Admin Login</Link>
            )}
          </nav>
        </div>
      </header>

      <main className="home-main">
        <section className="hero">
          <h1>Discover Your Next Story</h1>
          <p>Read seamlessly without turning pages. Just scroll and enjoy.</p>
        </section>

        <section className="library-section">
          <h2>Latest Additions</h2>

          <div className="novels-grid">
            {novels.length === 0 ? (
              <div className="empty-state">
                <p>No novels available yet.</p>
                <div className="glass-icon">📚</div>
              </div>
            ) : (
              novels.map((novel: { id: string; title: string; coverImageUrl: string | null; summary: string | null; _count: { chapters: number } }) => {
                const bookmarkedChapterId = bookmarkMap[novel.id]
                const href = bookmarkedChapterId ? `/reader/${novel.id}?chapter=${bookmarkedChapterId}` : `/novel/${novel.id}`

                return (
                  <Link href={href} key={novel.id} className="novel-card-link">
                    <article className="novel-card user-card">
                      <div className="cover-wrapper">
                        {novel.coverImageUrl ? (
                          <Image src={novel.coverImageUrl} alt={novel.title} className="cover-img" fill unoptimized />
                        ) : (
                          <div className="cover-placeholder">
                            <span>{novel.title.charAt(0)}</span>
                          </div>
                        )}

                        <div className="badges-container">
                          <div className="chapter-badge">{novel._count.chapters} Ch</div>
                          {bookmarkedChapterId && <div className="progress-badge">In Progress</div>}
                        </div>
                      </div>
                      <div className="novel-content">
                        <h3 className="novel-title">{novel.title}</h3>
                        <p className="novel-summary">{novel.summary || 'No summary available.'}</p>
                      </div>
                    </article>
                  </Link>
                )
              })
            )}
          </div>
        </section>
      </main>

      <style>{`
        .home-container {
          min-height: 100vh;
          background-color: #0d0f1a;
          color: #e2e8f0;
        }

        .home-header {
          padding: 1.5rem 2rem;
          background: rgba(13, 15, 26, 0.8);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          position: sticky;
          top: 0;
          z-index: 100;
          border-bottom: 1px solid rgba(255,255,255,0.05);
        }

        .header-content {
          max-width: 1200px;
          margin: 0 auto;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .logo {
          font-size: 1.5rem;
          font-weight: 700;
          background: linear-gradient(90deg, #ff4b82 0%, #ff7b54 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .login-link {
          font-size: 0.875rem;
          color: #94a3b8;
          transition: color 0.2s;
        }

        .login-link:hover {
          color: #f8fafc;
        }

        .dashboard-link {
          color: #ff4b82;
          font-weight: 600;
        }

        .dashboard-link:hover {
           color: #ff7b54;
        }

        .home-main {
          max-width: 1200px;
          margin: 0 auto;
          padding: 2rem;
        }

        .hero {
          text-align: center;
          padding: 4rem 1rem;
          margin-bottom: 2rem;
        }

        .hero h1 {
          font-size: 3rem;
          font-weight: 800;
          margin-bottom: 1rem;
          color: #fff;
          letter-spacing: -0.02em;
        }

        .hero p {
          font-size: 1.25rem;
          color: #94a3b8;
          max-width: 600px;
          margin: 0 auto;
        }

        .library-section h2 {
          font-size: 1.5rem;
          font-weight: 600;
          margin-bottom: 2rem;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .novels-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 2rem;
        }

        .novel-card-link {
          display: block;
          text-decoration: none;
          color: inherit;
        }

        .user-card {
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: 1rem;
          overflow: hidden;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          height: 100%;
          display: flex;
          flex-direction: column;
        }

        .user-card:hover {
          transform: translateY(-8px);
          background: rgba(255, 255, 255, 0.05);
          border-color: rgba(255, 75, 130, 0.3);
          box-shadow: 0 12px 40px rgba(0, 0, 0, 0.4), 0 0 20px rgba(255, 75, 130, 0.1);
        }

        .cover-wrapper {
          position: relative;
          width: 100%;
          aspect-ratio: 2 / 3;
          background: #1a1c2c;
          overflow: hidden;
        }

        .cover-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.5s ease;
        }

        .user-card:hover .cover-img {
          transform: scale(1.05);
        }

        .cover-placeholder {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          background: linear-gradient(135deg, #2a1b38 0%, #1a1c2c 100%);
          font-size: 5rem;
          color: rgba(255,255,255,0.1);
          font-weight: 800;
          text-transform: uppercase;
        }

        .badges-container {
          position: absolute;
          bottom: 1rem;
          right: 1rem;
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          align-items: flex-end;
        }

        .chapter-badge, .progress-badge {
          background: rgba(0, 0, 0, 0.75);
          backdrop-filter: blur(4px);
          color: white;
          padding: 0.25rem 0.75rem;
          border-radius: 2rem;
          font-size: 0.75rem;
          font-weight: 600;
          border: 1px solid rgba(255,255,255,0.1);
        }

        .progress-badge {
          background: rgba(255, 75, 130, 0.8);
          border-color: rgba(255, 75, 130, 0.4);
        }

        .novel-content {
          padding: 1.5rem;
          flex: 1;
          display: flex;
          flex-direction: column;
        }

        .novel-title {
          font-size: 1.25rem;
          font-weight: 700;
          color: white;
          margin-bottom: 0.5rem;
          line-height: 1.4;
        }

        .novel-summary {
          font-size: 0.875rem;
          color: #94a3b8;
          line-height: 1.6;
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .empty-state {
          grid-column: 1 / -1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 6rem 2rem;
          background: rgba(255, 255, 255, 0.02);
          border-radius: 1rem;
          border: 1px dashed rgba(255, 255, 255, 0.1);
        }

        .glass-icon {
          font-size: 4rem;
          margin-top: 1rem;
          opacity: 0.5;
        }

        @media (max-width: 768px) {
          .hero {
            padding: 2rem 1rem;
          }
          .hero h1 {
            font-size: 2.25rem;
          }
          .novels-grid {
            grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
            gap: 1.5rem;
          }
        }
      `}</style>
    </div>
  )
}
