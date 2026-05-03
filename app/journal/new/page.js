'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

const CATEGORIES = [
  {
    id: 'physical',
    emoji: '🌹',
    label: 'Physical',
    color: '#c97b7b',
    bg: '#fdf0f0',
    activities: ['Made love', 'Cuddled', 'Kissed', 'Held hands', 'Gave a massage', 'Danced together', 'Other'],
  },
  {
    id: 'emotional',
    emoji: '💬',
    label: 'Emotional',
    color: '#7b9cc9',
    bg: '#f0f4fd',
    activities: ['Deep conversation', 'Shared feelings', 'Resolved conflict', 'Expressed gratitude', 'Supported each other', 'Laughed together', 'Other'],
  },
  {
    id: 'quality_time',
    emoji: '✨',
    label: 'Quality Time',
    color: '#9c8f5e',
    bg: '#fdf8f0',
    activities: ['Date night', 'Cooked together', 'Watched something', 'Went for a walk', 'Traveled', 'Tried something new', 'Other'],
  },
]

const MOOD_OPTIONS = ['connected', 'playful', 'loving', 'vulnerable', 'passionate', 'peaceful', 'adventurous', 'grateful']

export default function NewEntryPage() {
  const router = useRouter()
  const supabase = createClient()

  const [step, setStep] = useState(1) // 1: category, 2: activity, 3: details
  const [category, setCategory] = useState(null)
  const [activity, setActivity] = useState('')
  const [customActivity, setCustomActivity] = useState('')
  const [rating, setRating] = useState(3)
  const [moods, setMoods] = useState([])
  const [note, setNote] = useState('')
  const [occurredAt, setOccurredAt] = useState(new Date().toISOString().slice(0, 16))
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const selectedCat = CATEGORIES.find(c => c.id === category)

  function toggleMood(mood) {
    setMoods(prev => prev.includes(mood) ? prev.filter(m => m !== mood) : [...prev, mood])
  }

  async function handleSubmit() {
    setLoading(true)
    setError(null)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/login'); return }

    // Get couple
    const { data: coupleA } = await supabase.from('couples').select('id').eq('partner_a', user.id).maybeSingle()
    const { data: coupleB } = await supabase.from('couples').select('id').eq('partner_b', user.id).maybeSingle()
    const couple = coupleA || coupleB

    if (!couple) {
      setError('Please connect a partner first.')
      setLoading(false)
      return
    }

    const finalActivity = activity === 'Other' ? customActivity : activity

    const { error: insertError } = await supabase.from('entries').insert({
      couple_id: couple.id,
      logged_by: user.id,
      category,
      activity: finalActivity,
      rating,
      mood_tags: moods,
      note: note || null,
      occurred_at: new Date(occurredAt).toISOString(),
    })

    if (insertError) {
      setError(insertError.message)
      setLoading(false)
    } else {
      router.push('/journal')
    }
  }

  const progressW = step === 1 ? '33%' : step === 2 ? '66%' : '100%'

  return (
    <div>
      {/* Header */}
      <div className="animate-fade-up" style={{ marginBottom: '2rem' }}>
        <button
          onClick={() => step > 1 ? setStep(s => s - 1) : router.push('/journal')}
          style={{ background: 'none', border: 'none', color: '#9e7878', cursor: 'pointer', fontSize: '0.875rem', padding: 0, marginBottom: '1rem' }}
        >
          ← Back
        </button>
        <h1 style={{
          fontFamily: "'Playfair Display', Georgia, serif",
          fontSize: '1.75rem', fontWeight: 500, color: '#2d1f1f', letterSpacing: '-0.02em',
        }}>
          Log a moment
        </h1>

        {/* Progress bar */}
        <div style={{ marginTop: '1rem', height: '4px', background: '#f7e1e1', borderRadius: '9999px', overflow: 'hidden' }}>
          <div style={{
            height: '100%', width: progressW,
            background: 'linear-gradient(90deg, #c97b7b, #a85858)',
            borderRadius: '9999px',
            transition: 'width 0.4s ease',
          }} />
        </div>
        <p style={{ color: '#9e7878', fontSize: '0.75rem', marginTop: '0.5rem' }}>Step {step} of 3</p>
      </div>

      {/* Step 1: Category */}
      {step === 1 && (
        <div className="animate-fade-up stagger-1">
          <p style={{ color: '#5c4040', marginBottom: '1.25rem', fontWeight: 500 }}>
            What kind of moment was it?
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {CATEGORIES.map(cat => (
              <button
                key={cat.id}
                onClick={() => { setCategory(cat.id); setActivity(''); setStep(2) }}
                style={{
                  display: 'flex', alignItems: 'center', gap: '1rem',
                  padding: '1.25rem 1.5rem',
                  background: 'white',
                  border: `1.5px solid ${category === cat.id ? cat.color : '#f7e1e1'}`,
                  borderRadius: '1rem',
                  cursor: 'pointer',
                  textAlign: 'left',
                  boxShadow: '0 2px 12px rgba(180,100,100,0.05)',
                  transition: 'border-color 0.2s, box-shadow 0.2s',
                }}
              >
                <div style={{
                  width: '48px', height: '48px', flexShrink: 0,
                  background: cat.bg, borderRadius: '50%',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '1.375rem',
                }}>
                  {cat.emoji}
                </div>
                <div>
                  <div style={{ fontWeight: 500, color: '#2d1f1f', fontSize: '1rem' }}>{cat.label}</div>
                  <div style={{ color: '#9e7878', fontSize: '0.8125rem', marginTop: '0.125rem' }}>
                    {cat.id === 'physical' && 'Touch, affection, intimacy'}
                    {cat.id === 'emotional' && 'Connection, vulnerability, support'}
                    {cat.id === 'quality_time' && 'Shared experiences & memories'}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Step 2: Activity */}
      {step === 2 && selectedCat && (
        <div className="animate-fade-up stagger-1">
          <p style={{ color: '#5c4040', marginBottom: '1.25rem', fontWeight: 500 }}>
            What did you do?
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {selectedCat.activities.map(act => (
              <button
                key={act}
                onClick={() => { setActivity(act); if (act !== 'Other') setStep(3) }}
                style={{
                  padding: '0.875rem 1.25rem',
                  background: activity === act ? selectedCat.bg : 'white',
                  border: `1.5px solid ${activity === act ? selectedCat.color : '#f7e1e1'}`,
                  borderRadius: '0.875rem',
                  cursor: 'pointer',
                  textAlign: 'left',
                  color: activity === act ? selectedCat.color : '#2d1f1f',
                  fontWeight: activity === act ? 500 : 400,
                  fontSize: '0.9375rem',
                  transition: 'all 0.15s',
                }}
              >
                {act}
              </button>
            ))}
          </div>
          {activity === 'Other' && (
            <div style={{ marginTop: '1rem' }}>
              <input
                value={customActivity}
                onChange={e => setCustomActivity(e.target.value)}
                placeholder="Describe the activity…"
                style={{
                  width: '100%', padding: '0.75rem 1rem',
                  background: '#fffaf8', border: '1.5px solid #edc8c8',
                  borderRadius: '0.75rem', fontSize: '0.9375rem',
                  color: '#2d1f1f', outline: 'none',
                }}
              />
              <button
                onClick={() => customActivity && setStep(3)}
                disabled={!customActivity}
                style={{
                  marginTop: '0.75rem', width: '100%',
                  padding: '0.75rem', background: selectedCat.color,
                  color: 'white', border: 'none', borderRadius: '0.75rem',
                  fontSize: '0.9375rem', fontWeight: 500, cursor: 'pointer',
                }}
              >
                Continue →
              </button>
            </div>
          )}
        </div>
      )}

      {/* Step 3: Details */}
      {step === 3 && (
        <div className="animate-fade-up stagger-1">
          {/* Rating */}
          <div style={{ marginBottom: '1.75rem' }}>
            <p style={{ color: '#5c4040', fontWeight: 500, marginBottom: '1rem' }}>How connected did it feel?</p>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              {[1,2,3,4,5].map(r => (
                <button
                  key={r}
                  onClick={() => setRating(r)}
                  style={{
                    fontSize: '1.75rem', background: 'none', border: 'none',
                    cursor: 'pointer', opacity: r <= rating ? 1 : 0.3,
                    transition: 'opacity 0.15s, transform 0.1s',
                    transform: r <= rating ? 'scale(1.1)' : 'scale(1)',
                  }}
                >
                  ♥
                </button>
              ))}
            </div>
          </div>

          {/* Mood tags */}
          <div style={{ marginBottom: '1.75rem' }}>
            <p style={{ color: '#5c4040', fontWeight: 500, marginBottom: '0.75rem' }}>How did you feel? (optional)</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              {MOOD_OPTIONS.map(mood => (
                <button
                  key={mood}
                  onClick={() => toggleMood(mood)}
                  style={{
                    padding: '0.375rem 0.875rem',
                    borderRadius: '9999px',
                    border: `1.5px solid ${moods.includes(mood) ? '#c97b7b' : '#f7e1e1'}`,
                    background: moods.includes(mood) ? '#fdf0f0' : 'white',
                    color: moods.includes(mood) ? '#a85858' : '#9e7878',
                    fontSize: '0.8125rem', fontWeight: moods.includes(mood) ? 500 : 400,
                    cursor: 'pointer', transition: 'all 0.15s',
                  }}
                >
                  {mood}
                </button>
              ))}
            </div>
          </div>

          {/* Note */}
          <div style={{ marginBottom: '1.75rem' }}>
            <p style={{ color: '#5c4040', fontWeight: 500, marginBottom: '0.75rem' }}>Add a note (optional)</p>
            <textarea
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder="What made this moment special…"
              rows={3}
              style={{
                width: '100%', padding: '0.875rem 1rem',
                background: '#fffaf8', border: '1.5px solid #f7e1e1',
                borderRadius: '0.875rem', fontSize: '0.9375rem',
                color: '#2d1f1f', outline: 'none', resize: 'vertical',
                fontFamily: 'inherit',
              }}
              onFocus={e => e.target.style.borderColor = '#c97b7b'}
              onBlur={e => e.target.style.borderColor = '#f7e1e1'}
            />
          </div>

          {/* When */}
          <div style={{ marginBottom: '2rem' }}>
            <p style={{ color: '#5c4040', fontWeight: 500, marginBottom: '0.75rem' }}>When did this happen?</p>
            <input
              type="datetime-local"
              value={occurredAt}
              onChange={e => setOccurredAt(e.target.value)}
              style={{
                padding: '0.75rem 1rem',
                background: '#fffaf8', border: '1.5px solid #f7e1e1',
                borderRadius: '0.875rem', fontSize: '0.875rem',
                color: '#2d1f1f', outline: 'none',
              }}
            />
          </div>

          {error && <p style={{ color: '#c97b7b', fontSize: '0.875rem', marginBottom: '1rem' }}>{error}</p>}

          <button
            onClick={handleSubmit}
            disabled={loading}
            style={{
              width: '100%', padding: '1rem',
              background: loading ? '#edc8c8' : 'linear-gradient(135deg, #c97b7b 0%, #a85858 100%)',
              color: 'white', border: 'none', borderRadius: '0.875rem',
              fontSize: '1rem', fontWeight: 500, cursor: loading ? 'not-allowed' : 'pointer',
              boxShadow: '0 4px 20px rgba(169,88,88,0.2)',
            }}
          >
            {loading ? 'Saving…' : 'Save this moment ♡'}
          </button>
        </div>
      )}
    </div>
  )
}
