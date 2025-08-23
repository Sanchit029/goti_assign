import { useState } from 'react'
import { useSignInEmailPassword } from '../../lib/mock-nhost.jsx'

const ChatIcon = () => (
  <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M8 10C8 8.89543 8.89543 8 10 8H22C23.1046 8 24 8.89543 24 10V18C24 19.1046 23.1046 20 22 20H12L8 24V10Z" 
          stroke="currentColor" strokeWidth="2" fill="none"/>
    <circle cx="12" cy="14" r="1" fill="currentColor"/>
    <circle cx="16" cy="14" r="1" fill="currentColor"/>
    <circle cx="20" cy="14" r="1" fill="currentColor"/>
  </svg>
)

export default function LoginForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const { signInEmailPassword, isLoading, error } = useSignInEmailPassword()

  const handleSubmit = async (e) => {
    e.preventDefault()
    await signInEmailPassword(email, password)
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        {/* Logo and Branding */}
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <div style={{ 
            display: 'flex', 
            justifyContent: 'center', 
            marginBottom: '16px' 
          }}>
            <div style={{
              background: 'linear-gradient(to right, #2563eb, #9333ea)',
              padding: '12px',
              borderRadius: '50%',
              color: 'white'
            }}>
              <ChatIcon />
            </div>
          </div>
          <h1 style={{
            fontSize: '32px',
            fontWeight: 'bold',
            background: 'linear-gradient(to right, #2563eb, #9333ea)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            marginBottom: '8px'
          }}>
            ChatBot AI
          </h1>
        </div>
        
        <h2 className="auth-title">
          Sign in to your account
        </h2>
        
        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email" className="form-label">
              Email address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              className="auth-input"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="password" className="form-label">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              className="auth-input"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && (
            <div className="error-message">
              {error.message}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="auth-submit"
          >
            {isLoading ? (
              <>
                <div className="loading-spinner" style={{marginRight: '8px'}}></div>
                Signing in...
              </>
            ) : (
              'Sign in'
            )}
          </button>

          <div className="auth-link">
            <p>
              Don't have an account?{' '}
              <a href="/signup">
                Sign up
              </a>
            </p>
          </div>
        </form>
      </div>
    </div>
  )
}
