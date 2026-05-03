import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import DashboardNav from '@/components/DashboardNav'

export default async function DashboardLayout({ children }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  // Load profile + couple
  const { data: profile } = await supabase
    .from('profiles')
    .select('*, couples!couples_partner_a_fkey(*), couples!couples_partner_b_fkey(*)')
    .eq('id', user.id)
    .single()

  const couple = profile?.couples_partner_a_fkey?.[0] || profile?.couples_partner_b_fkey?.[0] || null

  return (
    <div style={{ display: 'flex', minHeight: '100dvh', background: '#fffaf8' }}>
      <DashboardNav user={user} profile={profile} couple={couple} />
      <main style={{ flex: 1, paddingLeft: '240px' }}>
        <div style={{ maxWidth: '900px', margin: '0 auto', padding: '2.5rem 2rem' }}>
          {children}
        </div>
      </main>
    </div>
  )
}
