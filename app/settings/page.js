import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import SettingsClient from '@/components/SettingsClient'

export default async function SettingsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles').select('*').eq('id', user.id).single()

  const { data: coupleA } = await supabase
    .from('couples').select('*').eq('partner_a', user.id).maybeSingle()
  const { data: coupleB } = await supabase
    .from('couples').select('*').eq('partner_b', user.id).maybeSingle()
  const couple = coupleA || coupleB

  return <SettingsClient profile={profile} couple={couple} email={user.email} />
}
