'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [mode, setMode] = useState('login') // 'login' | 'signup' | 'magic'
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState(null)
  const [error, setError] = useState(null)

  const supabase = createClient()

  async function handleLogin(e) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      setError(error.message)
    } else {
      window.location.href = '/dashboard'
    }
    setLoading(false)
  }

  async function handleSignup(e) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { display_name: displayName } },
    })
    if (error) {
      setError(error.message)
    } else {
      setMessage('Check your email to confirm your account!')
    }
    setLoading(false)
  }

  async function handleMagicLink(e) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const { error } = await supabase.auth.signInWithOtp({ email })
    if (error) {
      setError(error.message)
    } else {
      setMessage('Magic link sent! Check your inbox.')
    }
    setLoading(false)
  }

  return (
    <div style={{
      minHeight: '100dvh',
      background: 'linear-gradient(160deg, #fdf0f0 0%, #faf6f2 60%, #f7e1e1 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '1.5rem',
    }}>
      <div className="animate-fade-up" style={{ width: '100%', maxWidth: '420px' }}>
        {/* Logo mark */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div className="animate-heartbeat" style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>♡</div>
          <h1 style={{
            fontFamily: "'Playfair Display', Georgia, serif",
            fontSize: '2rem',
            fontWeight: 500,
            color: '#2d1f1f',
            letterSpacing: '-0.02em',
          }}>Bond</h1>
          <p style={{ color: '#9e7878', fontSize: '0.875rem', marginTop: '0.25rem' }}>
            Your private space to nurture connection
          </p>
        </div>

        {/* Card */}
        <div style={{
          background: 'white',
          borderRadius: '1.25rem',
          border: '1px solid #f7e1e1',
          boxShadow: '0 8px 40px rgba(180,100,100,0.10)',
          padding: '2rem',
        }}>
          {/* Mode tabs */}
          <div style={{
            display: 'flex',
            gap: '0.25rem',
            background: '#fdf0f0',
            borderRadius: '0.75rem',
            padding: '0.25rem',
            marginBottom: '1.75rem',
          }}>
            {[
              { id: 'login', label: 'Sign in' },
              { id: 'signup', label: 'Sign up' },
              { id: 'magic', label: 'Magic link' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => { setMode(tab.id); setError(null); setMessage(null) }}
                style={{
                  flex: 1,
                  padding: '0.5rem',
                  borderRadius: '0.5rem',
                  border: 'none',
                  background: mode === tab.id ? 'white' : 'transparent',
                  color: mode === tab.id ? '#a85858' : '#9e7878',
                  fontWeight: mode === tab.id ? 500 : 400,
                  fontSize: '0.8125rem',
                  cursor: 'pointer',
                  boxShadow: mode === tab.id ? '0 1px 6px rgba(180,100,100,0.12)' : 'none',
                  transition: 'all 0.2s',
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <form onSubmit={mode === 'login' ? handleLogin : mode === 'signup' ? handleSignup : handleMagicLink}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {mode === 'signup' && (
                <InputField
                  label="Your name"
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="e.g. Sofia"
                  required
                />
              )}
              <InputField
                label="Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
              {(mode === 'login' || mode === 'signup') && (
                <InputField
                  label="Password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                />
              )}
            </div>

            {error && (
              <p style={{ color: '#c97b7b', fontSize: '0.8125rem', marginTop: '1rem', textAlign: 'center' }}>
                {error}
              </p>
            )}
            {message && (
              <p style={{ color: '#7b9c7b', fontSize: '0.8125rem', marginTop: '1rem', textAlign: 'center' }}>
                {message}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              style={{
                marginTop: '1.5rem',
                width: '100%',
                padding: '0.875rem',
                background: loading ? '#edc8c8' : 'linear-gradient(135deg, #c97b7b 0%, #a85858 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '0.75rem',
                fontSize: '0.9375rem',
                fontWeight: 500,
                cursor: loading ? 'not-allowed' : 'pointer',
                letterSpacing: '0.01em',
                transition: 'opacity 0.2s, transform 0.15s',
              }}
            >
              {loading ? '…' : mode === 'login' ? 'Sign in' : mode === 'signup' ? 'Create account' : 'Send magic link'}
            </button>
          </form>
        </div>

        <p style={{ textAlign: 'center', color: '#9e7878', fontSize: '0.75rem', marginTop: '1.5rem' }}>
          Private & encrypted. Just for the two of you.
        </p>
      </div>
    </div>
  )
}

function InputField({ label, ...props }) {
  return (
    <div>
      <label style={{ display: 'block', fontSize: '0.8125rem', color: '#5c4040', marginBottom: '0.375rem', fontWeight: 500 }}>
        {label}
      </label>
      <input
        {...props}
        style={{
          width: '100%',
          padding: '0.75rem 1rem',
          background: '#fffaf8',
          border: '1.5px solid #f7e1e1',
          borderRadius: '0.75rem',
          fontSize: '0.9375rem',
          color: '#2d1f1f',
          outline: 'none',
          transition: 'border-color 0.2s',
        }}
        onFocus={(e) => e.target.style.borderColor = '#c97b7b'}
        onBlur={(e) => e.target.style.borderColor = '#f7e1e1'}
      />
    </div>
  )
}
