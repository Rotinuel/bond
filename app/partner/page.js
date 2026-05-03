import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import PartnerClient from '@/components/PartnerClient'

export default async function PartnerPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  // Check existing couple
  const { data: coupleA } = await supabase
    .from('couples').select('*, profiles!couples_partner_b_fkey(display_name, avatar_emoji)')
    .eq('partner_a', user.id).maybeSingle()
  const { data: coupleB } = await supabase
    .from('couples').select('*, profiles!couples_partner_a_fkey(display_name, avatar_emoji)')
    .eq('partner_b', user.id).maybeSingle()
  const couple = coupleA || coupleB

  // Generate invite code if no couple yet and no pending invite
  let inviteCode = null
  if (!couple) {
    const { data: existing } = await supabase
      .from('couples')
      .select('invite_code')
      .eq('partner_a', user.id)
      .maybeSingle()

    if (existing) {
      inviteCode = existing.invite_code
    } else {
      const { data: created } = await supabase
        .from('couples')
        .insert({ partner_a: user.id })
        .select('invite_code')
        .single()
      inviteCode = created?.invite_code
    }
  }

  return (
    <PartnerClient
      profile={profile}
      couple={couple}
      inviteCode={inviteCode}
      userId={user.id}
    />
  )
}
