'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function PartnerClient({ profile, couple, inviteCode, userId }) {
  const [joinCode, setJoinCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState(null)
  const [error, setError] = useState(null)
  const [copied, setCopied] = useState(false)
  const supabase = createClient()

  const partnerProfile = couple?.profiles_partner_b_fkey || couple?.profiles_partner_a_fkey

  async function handleJoin(e) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    // Find the couple with this invite code
    const { data: target, error: findErr } = await supabase
      .from('couples')
      .select('*')
      .eq('invite_code', joinCode.trim().toLowerCase())
      .maybeSingle()

    if (findErr || !target) {
      setError('Invite code not found. Double-check and try again.')
      setLoading(false)
      return
    }

    if (target.partner_a === userId) {
      setError("That's your own invite code!")
      setLoading(false)
      return
    }

    if (target.partner_b) {
      setError('This couple is already full.')
      setLoading(false)
      return
    }

    const { error: updateErr } = await supabase
      .from('couples')
      .update({ partner_b: userId })
      .eq('id', target.id)

    if (updateErr) {
      setError(updateErr.message)
    } else {
      setMessage('You\'re now connected! 💕')
      setTimeout(() => { window.location.href = '/dashboard' }, 1500)
    }
    setLoading(false)
  }

  function copyCode() {
    navigator.clipboard.writeText(inviteCode)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div>
      <div className="animate-fade-up" style={{ marginBottom: '2rem' }}>
        <h1 style={{
          fontFamily: "'Playfair Display', Georgia, serif",
          fontSize: '1.75rem', fontWeight: 500, color: '#2d1f1f', letterSpacing: '-0.02em',
        }}>
          Your partner
        </h1>
        <p style={{ color: '#9e7878', fontSize: '0.875rem', marginTop: '0.25rem' }}>
          Connect with your partner to share your bond
        </p>
      </div>

      {/* Connected state */}
      {couple && partnerProfile && (
        <div className="animate-fade-up stagger-1" style={{
          background: 'white',
          border: '1px solid #f7e1e1',
          borderRadius: '1.25rem',
          padding: '2rem',
          textAlign: 'center',
          boxShadow: '0 4px 24px rgba(180,100,100,0.08)',
        }}>
          <div style={{ fontSize: '3rem', marginBottom: '0.75rem' }}>
            {profile?.avatar_emoji || '🌸'} 💕 {partnerProfile?.avatar_emoji || '🌸'}
          </div>
          <h2 style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: '1.375rem', color: '#2d1f1f', fontWeight: 500, marginBottom: '0.5rem',
          }}>
            {profile?.display_name || 'You'} & {partnerProfile?.display_name || 'Partner'}
          </h2>
          <p style={{ color: '#9e7878', fontSize: '0.875rem' }}>
            Connected and growing together ♡
          </p>
          {couple.anniversary_date && (
            <p style={{ color: '#c97b7b', fontSize: '0.8125rem', marginTop: '0.5rem' }}>
              Together since {new Date(couple.anniversary_date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
            </p>
          )}
        </div>
      )}

      {/* Not connected yet */}
      {!couple && (
        <div className="animate-fade-up stagger-1" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* Your invite code */}
          {inviteCode && (
            <div style={{
              background: 'white',
              border: '1px solid #f7e1e1',
              borderRadius: '1.25rem',
              padding: '1.75rem',
              boxShadow: '0 4px 20px rgba(180,100,100,0.07)',
            }}>
              <h2 style={{
                fontFamily: "'Playfair Display', serif",
                fontSize: '1.125rem', color: '#2d1f1f', fontWeight: 500, marginBottom: '0.5rem',
              }}>
                Share your invite code
              </h2>
              <p style={{ color: '#9e7878', fontSize: '0.875rem', marginBottom: '1.25rem' }}>
                Send this to your partner so they can join your bond.
              </p>
              <div style={{
                display: 'flex', alignItems: 'center', gap: '0.75rem',
                background: '#fdf0f0', borderRadius: '0.875rem', padding: '1rem 1.25rem',
              }}>
                <span style={{
                  flex: 1, fontSize: '1.5rem', fontWeight: 600,
                  letterSpacing: '0.15em', color: '#a85858',
                  fontFamily: 'monospace',
                }}>
                  {inviteCode}
                </span>
                <button
                  onClick={copyCode}
                  style={{
                    padding: '0.5rem 1rem',
                    background: copied ? '#7b9c7b' : 'linear-gradient(135deg, #c97b7b, #a85858)',
                    color: 'white', border: 'none', borderRadius: '0.625rem',
                    fontSize: '0.8125rem', fontWeight: 500, cursor: 'pointer',
                    transition: 'background 0.2s',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {copied ? 'Copied!' : 'Copy'}
                </button>
              </div>
            </div>
          )}

          {/* Join with code */}
          <div style={{
            background: 'white',
            border: '1px solid #f7e1e1',
            borderRadius: '1.25rem',
            padding: '1.75rem',
            boxShadow: '0 4px 20px rgba(180,100,100,0.07)',
          }}>
            <h2 style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: '1.125rem', color: '#2d1f1f', fontWeight: 500, marginBottom: '0.5rem',
            }}>
              Join with a code
            </h2>
            <p style={{ color: '#9e7878', fontSize: '0.875rem', marginBottom: '1.25rem' }}>
              Enter the invite code your partner shared with you.
            </p>
            <form onSubmit={handleJoin} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <input
                value={joinCode}
                onChange={e => setJoinCode(e.target.value)}
                placeholder="Enter invite code"
                style={{
                  width: '100%', padding: '0.875rem 1rem',
                  background: '#fffaf8', border: '1.5px solid #f7e1e1',
                  borderRadius: '0.875rem', fontSize: '1.125rem',
                  color: '#2d1f1f', outline: 'none',
                  letterSpacing: '0.1em', fontFamily: 'monospace',
                  textAlign: 'center',
                }}
                onFocus={e => e.target.style.borderColor = '#c97b7b'}
                onBlur={e => e.target.style.borderColor = '#f7e1e1'}
              />
              {error && <p style={{ color: '#c97b7b', fontSize: '0.8125rem', textAlign: 'center' }}>{error}</p>}
              {message && <p style={{ color: '#7b9c7b', fontSize: '0.8125rem', textAlign: 'center' }}>{message}</p>}
              <button
                type="submit"
                disabled={loading || !joinCode}
                style={{
                  padding: '0.875rem',
                  background: (loading || !joinCode) ? '#edc8c8' : 'linear-gradient(135deg, #c97b7b, #a85858)',
                  color: 'white', border: 'none', borderRadius: '0.875rem',
                  fontSize: '0.9375rem', fontWeight: 500,
                  cursor: (loading || !joinCode) ? 'not-allowed' : 'pointer',
                  transition: 'background 0.2s',
                }}
              >
                {loading ? 'Connecting…' : 'Connect with partner 💕'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
