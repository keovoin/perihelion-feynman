import { getSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { redirect } from 'next/navigation'
import Link from 'next/link'

export default async function AdminDashboard() {
    const session = await getSession()
    if (!session || session.role !== 'ADMIN') {
        redirect('/login')
    }

    const novels = await prisma.novel.findMany({
        orderBy: { createdAt: 'desc' },
        include: { _count: { select: { chapters: true } } }
    })

    return (
        <div className="admin-layout">
            <header className="admin-header">
                <div className="header-content">
                    <h1>Admin Dashboard</h1>
                    <nav>
                        <Link href="/" className="nav-link">View Site</Link>
                        <a href="/api/auth/logout" className="nav-link logout">Logout</a>
                    </nav>
                </div>
            </header>

            <main className="admin-main">
                <div className="dashboard-header">
                    <h2>Novels Library</h2>
                    <Link href="/admin/upload" className="btn-primary">
                        + Upload Novel
                    </Link>
                </div>

                <div className="novels-grid">
                    {novels.length === 0 ? (
                        <div className="empty-state">No novels uploaded yet.</div>
                    ) : (
                        novels.map(novel => (
                            <div key={novel.id} className="novel-card">
                                <div className="novel-info">
                                    <h3>{novel.title}</h3>
                                    <p className="chapter-count">{novel._count.chapters} chapters</p>
                                </div>
                                <div className="novel-actions">
                                    <Link href={`/admin/novel/${novel.id}`} className="btn-secondary">
                                        Manage
                                    </Link>
                                </div>
                            </div>
                        ))
                    )}
                </div>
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
          justify-content: space-between;
          align-items: center;
        }

        .header-content h1 {
          font-size: 1.25rem;
          font-weight: 600;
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
          transition: color 0.2s;
        }
        
        .nav-link:hover {
          color: #0f172a;
        }

        .logout {
          color: #ef4444;
        }

        .admin-main {
          max-width: 1200px;
          margin: 2rem auto;
          padding: 0 2rem;
        }

        .dashboard-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
        }

        .dashboard-header h2 {
          font-size: 1.5rem;
          font-weight: 600;
        }

        .btn-primary {
          background: #4f46e5;
          color: white;
          padding: 0.5rem 1rem;
          border-radius: 0.375rem;
          font-weight: 500;
          transition: background 0.2s;
        }

        .btn-primary:hover {
          background: #4338ca;
        }

        .btn-secondary {
          background: #f1f5f9;
          color: #475569;
          padding: 0.5rem 1rem;
          border-radius: 0.375rem;
          font-weight: 500;
          transition: background 0.2s;
          border: 1px solid #e2e8f0;
        }

        .btn-secondary:hover {
          background: #e2e8f0;
        }

        .novels-grid {
          display: grid;
          gap: 1.5rem;
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
        }

        .novel-card {
          background: white;
          border-radius: 0.5rem;
          padding: 1.5rem;
          border: 1px solid #e2e8f0;
          box-shadow: 0 1px 3px rgba(0,0,0,0.05);
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .novel-info h3 {
          font-size: 1.125rem;
          font-weight: 600;
          margin-bottom: 0.25rem;
        }

        .chapter-count {
          color: #64748b;
          font-size: 0.875rem;
        }

        .empty-state {
          grid-column: 1 / -1;
          background: white;
          border: 1px dashed #cbd5e1;
          border-radius: 0.5rem;
          padding: 4rem;
          text-align: center;
          color: #64748b;
          font-size: 1.125rem;
        }
      `}</style>
        </div>
    )
}
