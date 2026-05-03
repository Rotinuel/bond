import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'

const CATEGORY_META = {
  physical:     { emoji: '🌹', label: 'Physical',     color: '#c97b7b', bg: '#fdf0f0' },
  emotional:    { emoji: '💬', label: 'Emotional',    color: '#7b9cc9', bg: '#f0f4fd' },
  quality_time: { emoji: '✨', label: 'Quality Time', color: '#9c8f5e', bg: '#fdf8f0' },
}

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric',
  })
}

export default async function JournalPage({ searchParams }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const params = await searchParams
  const filter = params?.category || 'all'

  const { data: coupleA } = await supabase
    .from('couples').select('*').eq('partner_a', user.id).maybeSingle()
  const { data: coupleB } = await supabase
    .from('couples').select('*').eq('partner_b', user.id).maybeSingle()
  const couple = coupleA || coupleB

  let entries = []
  if (couple) {
    let query = supabase
      .from('entries')
      .select('*, profiles(display_name, avatar_emoji)')
      .eq('couple_id', couple.id)
      .order('occurred_at', { ascending: false })

    if (filter !== 'all') query = query.eq('category', filter)
    const { data } = await query
    entries = data || []
  }

  return (
    <div>
      <div className="animate-fade-up" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem' }}>
        <div>
          <h1 style={{
            fontFamily: "'Playfair Display', Georgia, serif",
            fontSize: '1.75rem', fontWeight: 500, color: '#2d1f1f', letterSpacing: '-0.02em',
          }}>
            Our journal
          </h1>
          <p style={{ color: '#9e7878', fontSize: '0.875rem', marginTop: '0.25rem' }}>
            {entries.length} moment{entries.length !== 1 ? 's' : ''} logged
          </p>
        </div>
        <Link href="/journal/new" style={{
          background: 'linear-gradient(135deg, #c97b7b 0%, #a85858 100%)',
          color: 'white',
          padding: '0.625rem 1.25rem',
          borderRadius: '9999px',
          textDecoration: 'none',
          fontSize: '0.875rem',
          fontWeight: 500,
          boxShadow: '0 4px 16px rgba(169,88,88,0.2)',
        }}>
          + Log moment
        </Link>
      </div>

      {/* Filter tabs */}
      <div className="animate-fade-up stagger-1" style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.75rem', flexWrap: 'wrap' }}>
        {[{ id: 'all', label: 'All', emoji: '💕' }, ...Object.entries(CATEGORY_META).map(([k,v]) => ({ id: k, ...v }))].map(tab => (
          <Link
            key={tab.id}
            href={tab.id === 'all' ? '/journal' : `/journal?category=${tab.id}`}
            style={{
              display: 'flex', alignItems: 'center', gap: '0.375rem',
              padding: '0.5rem 1rem',
              borderRadius: '9999px',
              textDecoration: 'none',
              fontSize: '0.8125rem',
              fontWeight: filter === tab.id ? 500 : 400,
              background: filter === tab.id ? 'white' : 'transparent',
              color: filter === tab.id ? '#a85858' : '#9e7878',
              border: filter === tab.id ? '1.5px solid #edc8c8' : '1.5px solid transparent',
              boxShadow: filter === tab.id ? '0 2px 12px rgba(180,100,100,0.1)' : 'none',
              transition: 'all 0.2s',
            }}
          >
            {tab.emoji} {tab.label}
          </Link>
        ))}
      </div>

      {/* Entries */}
      {!couple && (
        <div style={{ textAlign: 'center', padding: '3rem 2rem', color: '#9e7878' }}>
          <p>Connect a partner to start logging moments together.</p>
          <Link href="/partner" style={{ color: '#c97b7b', textDecoration: 'none', fontWeight: 500 }}>
            Connect now →
          </Link>
        </div>
      )}

      {couple && entries.length === 0 && (
        <div style={{ textAlign: 'center', padding: '3rem 2rem', color: '#9e7878' }}>
          <div style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>🌷</div>
          <p>No moments yet{filter !== 'all' ? ` in this category` : ''}.</p>
        </div>
      )}

      <div className="animate-fade-up stagger-2" style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
        {entries.map((entry) => {
          const meta = CATEGORY_META[entry.category]
          return (
            <div key={entry.id} style={{
              background: 'white',
              border: '1px solid #f7e1e1',
              borderRadius: '1rem',
              padding: '1.25rem 1.5rem',
              boxShadow: '0 2px 16px rgba(180,100,100,0.05)',
            }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
                <div style={{
                  width: '44px', height: '44px', flexShrink: 0,
                  background: meta.bg, borderRadius: '50%',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '1.25rem',
                }}>
                  {meta.emoji}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 500, color: '#2d1f1f', fontSize: '0.9375rem' }}>
                      {entry.activity}
                    </span>
                    <span style={{
                      fontSize: '0.6875rem', padding: '0.2rem 0.6rem',
                      background: meta.bg, color: meta.color,
                      borderRadius: '9999px', fontWeight: 500,
                    }}>
                      {meta.label}
                    </span>
                  </div>
                  {entry.note && (
                    <p style={{ color: '#9e7878', fontSize: '0.875rem', marginTop: '0.375rem', lineHeight: 1.5 }}>
                      {entry.note}
                    </p>
                  )}
                  {entry.mood_tags?.length > 0 && (
                    <div style={{ display: 'flex', gap: '0.375rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
                      {entry.mood_tags.map(tag => (
                        <span key={tag} style={{
                          fontSize: '0.6875rem', padding: '0.2rem 0.6rem',
                          background: '#fdf0f0', color: '#9e7878', borderRadius: '9999px',
                        }}>
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '0.75rem' }}>
                    <span style={{ fontSize: '0.75rem', color: '#9e7878' }}>
                      {entry.profiles?.avatar_emoji || '🌸'} {entry.profiles?.display_name || 'Partner'} · {formatDate(entry.occurred_at)}
                    </span>
                    {entry.rating && (
                      <span style={{ color: '#c97b7b', fontSize: '0.75rem' }}>
                        {'♥'.repeat(entry.rating)}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
