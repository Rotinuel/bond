'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

const AVATARS = ['🌸', '🌹', '🦋', '✨', '🌙', '☀️', '🌊', '🍃', '🐝', '🦚', '🌺', '💫']

export default function SettingsClient({ profile, couple, email }) {
  const supabase = createClient()
  const router = useRouter()

  const [displayName, setDisplayName] = useState(profile?.display_name || '')
  const [avatar, setAvatar] = useState(profile?.avatar_emoji || '🌸')
  const [coupleName, setCoupleName] = useState(couple?.couple_name || '')
  const [anniversary, setAnniversary] = useState(couple?.anniversary_date || '')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [signingOut, setSigningOut] = useState(false)

  async function handleSave(e) {
    e.preventDefault()
    setSaving(true)

    await supabase
      .from('profiles')
      .update({ display_name: displayName, avatar_emoji: avatar })
      .eq('id', profile.id)

    if (couple) {
      await supabase
        .from('couples')
        .update({
          couple_name: coupleName || null,
          anniversary_date: anniversary || null,
        })
        .eq('id', couple.id)
    }

    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
    router.refresh()
  }

  async function handleSignOut() {
    setSigningOut(true)
    await supabase.auth.signOut()
    window.location.href = '/login'
  }

  return (
    <div>
      <div className="animate-fade-up" style={{ marginBottom: '2rem' }}>
        <h1 style={{
          fontFamily: "'Playfair Display', Georgia, serif",
          fontSize: '1.75rem', fontWeight: 500, color: '#2d1f1f', letterSpacing: '-0.02em',
        }}>
          Settings
        </h1>
        <p style={{ color: '#9e7878', fontSize: '0.875rem', marginTop: '0.25rem' }}>
          Manage your profile and relationship details
        </p>
      </div>

      <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        {/* Profile */}
        <Section title="Your profile">
          <div style={{ marginBottom: '1.25rem' }}>
            <label style={labelStyle}>Display name</label>
            <input
              value={displayName}
              onChange={e => setDisplayName(e.target.value)}
              style={inputStyle}
              placeholder="Your first name"
              onFocus={e => e.target.style.borderColor = '#c97b7b'}
              onBlur={e => e.target.style.borderColor = '#f7e1e1'}
            />
          </div>
          <div>
            <label style={labelStyle}>Email</label>
            <input value={email} disabled style={{ ...inputStyle, opacity: 0.6, cursor: 'not-allowed' }} />
          </div>
          <div style={{ marginTop: '1.25rem' }}>
            <label style={labelStyle}>Your avatar</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.5rem' }}>
              {AVATARS.map(em => (
                <button
                  key={em}
                  type="button"
                  onClick={() => setAvatar(em)}
                  style={{
                    width: '44px', height: '44px', fontSize: '1.375rem',
                    background: avatar === em ? '#fdf0f0' : 'transparent',
                    border: `2px solid ${avatar === em ? '#c97b7b' : '#f7e1e1'}`,
                    borderRadius: '50%', cursor: 'pointer',
                    transition: 'all 0.15s',
                  }}
                >
                  {em}
                </button>
              ))}
            </div>
          </div>
        </Section>

        {/* Relationship */}
        {couple && (
          <Section title="Your relationship">
            <div style={{ marginBottom: '1.25rem' }}>
              <label style={labelStyle}>Couple name (optional)</label>
              <input
                value={coupleName}
                onChange={e => setCoupleName(e.target.value)}
                style={inputStyle}
                placeholder="e.g. Sofia & Marco"
                onFocus={e => e.target.style.borderColor = '#c97b7b'}
                onBlur={e => e.target.style.borderColor = '#f7e1e1'}
              />
            </div>
            <div>
              <label style={labelStyle}>Anniversary date (optional)</label>
              <input
                type="date"
                value={anniversary}
                onChange={e => setAnniversary(e.target.value)}
                style={inputStyle}
                onFocus={e => e.target.style.borderColor = '#c97b7b'}
                onBlur={e => e.target.style.borderColor = '#f7e1e1'}
              />
            </div>
          </Section>
        )}

        {/* Save */}
        <button
          type="submit"
          disabled={saving}
          style={{
            padding: '0.875rem',
            background: saved ? '#7b9c7b' : saving ? '#edc8c8' : 'linear-gradient(135deg, #c97b7b, #a85858)',
            color: 'white', border: 'none', borderRadius: '0.875rem',
            fontSize: '0.9375rem', fontWeight: 500,
            cursor: saving ? 'not-allowed' : 'pointer',
            transition: 'background 0.3s',
            boxShadow: '0 4px 16px rgba(169,88,88,0.2)',
          }}
        >
          {saved ? 'Saved ✓' : saving ? 'Saving…' : 'Save changes'}
        </button>
      </form>

      {/* Sign out */}
      <div style={{ marginTop: '2rem', paddingTop: '2rem', borderTop: '1px solid #f7e1e1' }}>
        <button
          onClick={handleSignOut}
          disabled={signingOut}
          style={{
            padding: '0.75rem 1.5rem',
            background: 'transparent',
            color: '#9e7878', border: '1.5px solid #edc8c8',
            borderRadius: '0.875rem', fontSize: '0.875rem',
            cursor: 'pointer', transition: 'all 0.2s',
          }}
          onMouseEnter={e => { e.target.style.borderColor = '#c97b7b'; e.target.style.color = '#a85858' }}
          onMouseLeave={e => { e.target.style.borderColor = '#edc8c8'; e.target.style.color = '#9e7878' }}
        >
          {signingOut ? 'Signing out…' : 'Sign out'}
        </button>
      </div>
    </div>
  )
}

function Section({ title, children }) {
  return (
    <div className="animate-fade-up stagger-1" style={{
      background: 'white',
      border: '1px solid #f7e1e1',
      borderRadius: '1.25rem',
      padding: '1.75rem',
      boxShadow: '0 4px 20px rgba(180,100,100,0.06)',
    }}>
      <h2 style={{
        fontFamily: "'Playfair Display', serif",
        fontSize: '1.0625rem', color: '#2d1f1f', fontWeight: 500, marginBottom: '1.25rem',
      }}>
        {title}
      </h2>
      {children}
    </div>
  )
}

const labelStyle = {
  display: 'block', fontSize: '0.8125rem', color: '#5c4040',
  marginBottom: '0.375rem', fontWeight: 500,
}

const inputStyle = {
  width: '100%', padding: '0.75rem 1rem',
  background: '#fffaf8', border: '1.5px solid #f7e1e1',
  borderRadius: '0.75rem', fontSize: '0.9375rem',
  color: '#2d1f1f', outline: 'none',
  transition: 'border-color 0.2s',
  fontFamily: 'inherit',
}
