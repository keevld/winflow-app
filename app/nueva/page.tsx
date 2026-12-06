import type { Metadata } from 'next'
import { League_Gothic, Newsreader } from 'next/font/google'
import { createClient } from '@/lib/supabase/server'
import Nueva from './Nueva'

// Vista previa privada de la nueva landing: no se indexa y no está enlazada desde ninguna parte.
export const metadata: Metadata = {
  title: 'Winflow: propuestas que suenan a tu agencia',
  description: 'Winflow escribe tus propuestas con tu voz, las diseña con tu marca y les da seguimiento. Piloto fundador para agencias en LATAM.',
  robots: { index: false, follow: false },
}

const league = League_Gothic({ weight: '400', subsets: ['latin'], variable: '--font-league', display: 'swap' })
const newsreader = Newsreader({ subsets: ['latin'], variable: '--font-newsreader', style: ['normal', 'italic'], axes: ['opsz'], display: 'swap' })

export default async function NuevaPage() {
  const sb = await createClient()
  const { data: { user } } = await sb.auth.getUser()
  return (
    <div className={`${league.variable} ${newsreader.variable}`}>
      <Nueva loggedIn={!!user} />
    </div>
  )
}
