'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function UploadPage() {
    const router = useRouter()
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    const handleUpload = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        setLoading(true)
        setError('')

        const formData = new FormData(e.currentTarget)

        try {
            const res = await fetch('/api/admin/upload', {
                method: 'POST',
                body: formData,
            })

            if (!res.ok) {
                const data = await res.json()
                throw new Error(data.error || 'Upload failed')
            }

            router.push('/admin')
            router.refresh()
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : 'Upload failed')
            setLoading(false)
        }
    }

    return (
        <div className="upload-layout">
            <header className="admin-header">
                <div className="header-content">
                    <Link href="/admin" className="back-link">← Back to Dashboard</Link>
                    <h1>Upload Novel</h1>
                </div>
            </header>

            <main className="upload-main">
                <form onSubmit={handleUpload} className="upload-form">
                    {error && <div className="error-message">{error}</div>}

                    <div className="form-group">
                        <label htmlFor="title">Novel Title <span className="required">*</span></label>
                        <input type="text" id="title" name="title" required placeholder="e.g. The Beginning After The End" />
                    </div>

                    <div className="form-group">
                        <label htmlFor="summary">Summary</label>
                        <textarea id="summary" name="summary" rows={4} placeholder="Brief description of the novel..."></textarea>
                    </div>

                    <div className="form-group">
                        <label htmlFor="coverImageUrl">Cover Image URL (Optional)</label>
                        <input type="url" id="coverImageUrl" name="coverImageUrl" placeholder="https://..." />
                    </div>

                    <div className="form-group file-group">
                        <label htmlFor="file">Novel File (.txt or .docx) <span className="required">*</span></label>
                        <input
                            type="file"
                            id="file"
                            name="file"
                            accept=".txt,.docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
                            required
                        />
                        <p className="help-text">
                            Upload a single file containing all chapters.                         The system will attempt to split it by looking for headings like &quot;Chapter X&quot;.
                        </p>
                    </div>

                    <button type="submit" className="btn-upload" disabled={loading}>
                        {loading ? 'Processing...' : 'Upload & Process'}
                    </button>
                </form>
            </main>

            <style jsx>{`
        .upload-layout {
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
          max-width: 800px;
          margin: 0 auto;
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .back-link {
          color: #64748b;
          text-decoration: none;
          font-weight: 500;
        }

        .back-link:hover {
          color: #0f172a;
        }

        .header-content h1 {
          font-size: 1.25rem;
          font-weight: 600;
        }

        .upload-main {
          max-width: 800px;
          margin: 2rem auto;
          padding: 0 2rem;
        }

        .upload-form {
          background: white;
          padding: 2rem;
          border-radius: 0.5rem;
          border: 1px solid #e2e8f0;
          box-shadow: 0 1px 3px rgba(0,0,0,0.05);
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .form-group {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        label {
          font-weight: 500;
          color: #334155;
          font-size: 0.875rem;
        }

        .required {
          color: #ef4444;
        }

        input[type="text"],
        input[type="url"],
        textarea {
          width: 100%;
          padding: 0.75rem 1rem;
          border-radius: 0.375rem;
          border: 1px solid #cbd5e1;
          font-family: inherit;
          font-size: 1rem;
          transition: border-color 0.2s;
        }

        input:focus, textarea:focus {
          outline: none;
          border-color: #4f46e5;
          box-shadow: 0 0 0 2px rgba(79, 70, 229, 0.1);
        }

        .file-group {
          background: #f8fafc;
          padding: 1.5rem;
          border: 1px dashed #cbd5e1;
          border-radius: 0.375rem;
        }

        .help-text {
          font-size: 0.75rem;
          color: #64748b;
          margin-top: 0.5rem;
        }

        input[type="file"] {
          font-size: 0.875rem;
        }

        .btn-upload {
          background: #4f46e5;
          color: white;
          padding: 0.875rem;
          border: none;
          border-radius: 0.375rem;
          font-weight: 600;
          font-size: 1rem;
          cursor: pointer;
          transition: background 0.2s;
          margin-top: 1rem;
        }

        .btn-upload:hover:not(:disabled) {
          background: #4338ca;
        }

        .btn-upload:disabled {
          background: #94a3b8;
          cursor: not-allowed;
        }

        .error-message {
          background: #fef2f2;
          color: #b91c1c;
          padding: 1rem;
          border-radius: 0.375rem;
          border: 1px solid #fee2e2;
          font-size: 0.875rem;
        }
      `}</style>
        </div>
    )
}
