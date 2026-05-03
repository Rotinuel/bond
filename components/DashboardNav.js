'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Home',    emoji: '🏠' },
  { href: '/journal',   label: 'Journal', emoji: '📖' },
  { href: '/partner',   label: 'Partner', emoji: '💕' },
  { href: '/settings',  label: 'Settings', emoji: '⚙️' },
]

export default function DashboardNav({ profile }) {
  const pathname = usePathname()

  return (
    <aside style={{
      position: 'fixed',
      top: 0, left: 0, bottom: 0,
      width: '240px',
      background: 'white',
      borderRight: '1px solid #f7e1e1',
      display: 'flex',
      flexDirection: 'column',
      padding: '2rem 1.25rem',
      zIndex: 50,
    }}>
      {/* Logo */}
      <div style={{ marginBottom: '2.5rem', paddingLeft: '0.5rem' }}>
        <div style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>♡</div>
        <span style={{
          fontFamily: "'Playfair Display', Georgia, serif",
          fontSize: '1.375rem', fontWeight: 500, color: '#2d1f1f',
          letterSpacing: '-0.02em',
        }}>
          Bond
        </span>
      </div>

      {/* Nav links */}
      <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
        {NAV_ITEMS.map(item => {
          const active = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href))
          return (
            <Link
              key={item.href}
              href={item.href}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: '0.625rem 0.875rem',
                borderRadius: '0.75rem',
                textDecoration: 'none',
                background: active ? '#fdf0f0' : 'transparent',
                color: active ? '#a85858' : '#9e7878',
                fontWeight: active ? 500 : 400,
                fontSize: '0.9375rem',
                transition: 'all 0.15s',
              }}
            >
              <span style={{ fontSize: '1rem' }}>{item.emoji}</span>
              {item.label}
            </Link>
          )
        })}
      </nav>

      {/* Profile chip */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        padding: '0.75rem',
        background: '#fdf0f0',
        borderRadius: '0.875rem',
        marginTop: '1rem',
      }}>
        <div style={{
          width: '36px', height: '36px',
          background: 'white',
          borderRadius: '50%',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '1.25rem',
          border: '1.5px solid #edc8c8',
        }}>
          {profile?.avatar_emoji || '🌸'}
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{
            fontSize: '0.8125rem', fontWeight: 500, color: '#2d1f1f',
            whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
          }}>
            {profile?.display_name || 'You'}
          </div>
          <div style={{ fontSize: '0.6875rem', color: '#9e7878' }}>Your account</div>
        </div>
      </div>
    </aside>
  )
}
