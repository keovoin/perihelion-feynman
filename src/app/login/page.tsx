export default async function LoginPage({
    searchParams,
}: {
    searchParams: Promise<{ error?: string }>
}) {
    const { error } = await searchParams

    return (
        <div className="login-container">
            <div className="login-card">
                <h1>Admin Login</h1>
                {error && (
                    <div className="error-banner" role="alert">
                        {decodeURIComponent(error)}
                    </div>
                )}
                <form action="/api/auth/login" method="POST" className="login-form">
                    <div className="input-group">
                        <label htmlFor="username">Username</label>
                        <input type="text" id="username" name="username" required />
                    </div>
                    <div className="input-group">
                        <label htmlFor="password">Password</label>
                        <input type="password" id="password" name="password" required />
                    </div>
                    <button type="submit" className="login-btn">Login</button>
                </form>
            </div>

            <style>{`
        .login-container {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: linear-gradient(135deg, #1a1c2c 0%, #4a192c 100%);
          font-family: 'Inter', system-ui, sans-serif;
        }

        .login-card {
          background: rgba(255, 255, 255, 0.05);
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.1);
          padding: 3rem;
          border-radius: 1rem;
          width: 100%;
          max-width: 400px;
          box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.37);
        }

        h1 {
          color: white;
          text-align: center;
          margin-bottom: 2rem;
          font-weight: 600;
          letter-spacing: 0.5px;
        }

        .error-banner {
          background: rgba(239, 68, 68, 0.15);
          border: 1px solid rgba(239, 68, 68, 0.4);
          color: #fca5a5;
          padding: 0.75rem 1rem;
          border-radius: 0.5rem;
          font-size: 0.875rem;
          margin-bottom: 1.5rem;
          text-align: center;
        }

        .login-form {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .input-group {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        label {
          color: rgba(255, 255, 255, 0.8);
          font-size: 0.875rem;
          font-weight: 500;
        }

        input {
          padding: 0.75rem 1rem;
          border-radius: 0.5rem;
          border: 1px solid rgba(255, 255, 255, 0.2);
          background: rgba(0, 0, 0, 0.2);
          color: white;
          font-size: 1rem;
          transition: all 0.2s ease;
        }

        input:focus {
          outline: none;
          border-color: #ff4b82;
          box-shadow: 0 0 0 2px rgba(255, 75, 130, 0.2);
        }

        .login-btn {
          margin-top: 1rem;
          padding: 0.875rem;
          border-radius: 0.5rem;
          border: none;
          background: linear-gradient(90deg, #ff4b82 0%, #ff7b54 100%);
          color: white;
          font-weight: 600;
          font-size: 1rem;
          cursor: pointer;
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }

        .login-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(255, 75, 130, 0.4);
        }
      `}</style>
        </div>
    )
}
