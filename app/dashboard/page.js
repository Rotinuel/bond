import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'

const CATEGORY_META = {
  physical:     { emoji: '🌹', label: 'Physical',      color: '#c97b7b', bg: '#fdf0f0' },
  emotional:    { emoji: '💬', label: 'Emotional',     color: '#7b9cc9', bg: '#f0f4fd' },
  quality_time: { emoji: '✨', label: 'Quality Time',  color: '#9c8f5e', bg: '#fdf8f0' },
}

function formatDate(dateStr) {
  const d = new Date(dateStr)
  const now = new Date()
  const diff = Math.floor((now - d) / 86400000)
  if (diff === 0) return 'Today'
  if (diff === 1) return 'Yesterday'
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  // Find couple
  const { data: coupleA } = await supabase
    .from('couples')
    .select('*')
    .eq('partner_a', user.id)
    .maybeSingle()

  const { data: coupleB } = await supabase
    .from('couples')
    .select('*')
    .eq('partner_b', user.id)
    .maybeSingle()

  const couple = coupleA || coupleB

  let entries = []
  let partnerProfile = null

  if (couple) {
    const { data: e } = await supabase
      .from('entries')
      .select('*, profiles(display_name, avatar_emoji)')
      .eq('couple_id', couple.id)
      .order('occurred_at', { ascending: false })
      .limit(20)
    entries = e || []

    const partnerId = couple.partner_a === user.id ? couple.partner_b : couple.partner_a
    if (partnerId) {
      const { data: pp } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', partnerId)
        .maybeSingle()
      partnerProfile = pp
    }
  }

  // Stats
  const physical = entries.filter(e => e.category === 'physical').length
  const emotional = entries.filter(e => e.category === 'emotional').length
  const quality = entries.filter(e => e.category === 'quality_time').length

  const displayName = profile?.display_name || user.email?.split('@')[0] || 'there'
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  return (
    <div>
      {/* Header */}
      <div className="animate-fade-up" style={{ marginBottom: '2.5rem' }}>
        <p style={{ color: '#9e7878', fontSize: '0.875rem', marginBottom: '0.25rem' }}>
          {greeting}, {displayName} {profile?.avatar_emoji || '🌸'}
        </p>
        <h1 style={{
          fontFamily: "'Playfair Display', Georgia, serif",
          fontSize: '2rem',
          fontWeight: 500,
          color: '#2d1f1f',
          letterSpacing: '-0.02em',
          lineHeight: 1.2,
        }}>
          {couple ? `Your bond with ${partnerProfile?.display_name || 'your partner'}` : 'Welcome to Bond'}
        </h1>
      </div>

      {/* No couple CTA */}
      {!couple && (
        <div className="animate-fade-up stagger-1" style={{
          background: 'linear-gradient(135deg, #fdf0f0, #faf6f2)',
          border: '1.5px dashed #edc8c8',
          borderRadius: '1.25rem',
          padding: '2.5rem',
          textAlign: 'center',
          marginBottom: '2rem',
        }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>💕</div>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: '1.375rem', color: '#2d1f1f', marginBottom: '0.5rem' }}>
            Connect with your partner
          </h2>
          <p style={{ color: '#9e7878', fontSize: '0.9375rem', marginBottom: '1.5rem' }}>
            Share your invite code so you can start tracking together.
          </p>
          <Link href="/partner" style={{
            display: 'inline-block',
            background: 'linear-gradient(135deg, #c97b7b 0%, #a85858 100%)',
            color: 'white',
            padding: '0.75rem 2rem',
            borderRadius: '9999px',
            textDecoration: 'none',
            fontSize: '0.9375rem',
            fontWeight: 500,
          }}>
            Connect a partner →
          </Link>
        </div>
      )}

      {/* Stats row */}
      {couple && (
        <div className="animate-fade-up stagger-1" style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '1rem',
          marginBottom: '2rem',
        }}>
          {Object.entries(CATEGORY_META).map(([key, meta], i) => {
            const count = key === 'physical' ? physical : key === 'emotional' ? emotional : quality
            return (
              <div key={key} style={{
                background: 'white',
                border: '1px solid #f7e1e1',
                borderRadius: '1rem',
                padding: '1.25rem 1.5rem',
                boxShadow: '0 4px 20px rgba(180,100,100,0.06)',
              }}>
                <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>{meta.emoji}</div>
                <div style={{ fontSize: '2rem', fontWeight: 600, color: meta.color, lineHeight: 1 }}>
                  {count}
                </div>
                <div style={{ fontSize: '0.8125rem', color: '#9e7878', marginTop: '0.25rem' }}>
                  {meta.label} moments
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Quick log button */}
      {couple && (
        <div className="animate-fade-up stagger-2" style={{ marginBottom: '2rem' }}>
          <Link href="/journal/new" style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            background: 'linear-gradient(135deg, #c97b7b 0%, #a85858 100%)',
            color: 'white',
            padding: '1rem 1.5rem',
            borderRadius: '1rem',
            textDecoration: 'none',
            boxShadow: '0 4px 20px rgba(169,88,88,0.25)',
          }}>
            <span style={{ fontSize: '1.25rem' }}>+</span>
            <span style={{ fontWeight: 500 }}>Log a new moment</span>
          </Link>
        </div>
      )}

      {/* Recent entries */}
      {couple && entries.length > 0 && (
        <div className="animate-fade-up stagger-3">
          <h2 style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: '1.125rem',
            color: '#2d1f1f',
            marginBottom: '1rem',
            fontWeight: 500,
          }}>
            Recent moments
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {entries.slice(0, 8).map((entry) => {
              const meta = CATEGORY_META[entry.category]
              return (
                <div key={entry.id} style={{
                  background: 'white',
                  border: '1px solid #f7e1e1',
                  borderRadius: '1rem',
                  padding: '1rem 1.25rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1rem',
                  boxShadow: '0 2px 12px rgba(180,100,100,0.05)',
                }}>
                  <div style={{
                    width: '40px', height: '40px',
                    background: meta.bg,
                    borderRadius: '50%',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '1.125rem', flexShrink: 0,
                  }}>
                    {meta.emoji}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 500, color: '#2d1f1f', fontSize: '0.9375rem' }}>
                      {entry.activity}
                    </div>
                    {entry.note && (
                      <div style={{
                        color: '#9e7878', fontSize: '0.8125rem', marginTop: '0.125rem',
                        whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                      }}>
                        {entry.note}
                      </div>
                    )}
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <div style={{ fontSize: '0.75rem', color: '#9e7878' }}>
                      {formatDate(entry.occurred_at)}
                    </div>
                    {entry.rating && (
                      <div style={{ color: '#c97b7b', fontSize: '0.75rem', marginTop: '0.125rem' }}>
                        {'♥'.repeat(entry.rating)}
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {couple && entries.length === 0 && (
        <div className="animate-fade-up stagger-3" style={{
          textAlign: 'center',
          padding: '3rem 2rem',
          color: '#9e7878',
        }}>
          <div style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>🌷</div>
          <p style={{ fontFamily: "'Playfair Display', serif", fontSize: '1.125rem', color: '#5c4040' }}>
            No moments logged yet
          </p>
          <p style={{ fontSize: '0.875rem', marginTop: '0.25rem' }}>
            Start by logging your first moment together
          </p>
        </div>
      )}
    </div>
  )
}
