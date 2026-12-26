import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import NuevaEn from '../nueva/NuevaEn'
import { outfit } from '../_landing/font'

// Versión en inglés de la landing («/»). Solo cubre la página pública: la app y las propuestas siguen en español.
export const metadata: Metadata = {
  metadataBase: new URL('https://www.winflowapp.com'),
  title: 'Winflow: proposals in your company’s voice, with automatic follow-up',
  description:
    'Winflow learns how your company talks and turns your call notes into a personalized proposal, with verified claims, its own page and automatic follow-up. Founding pilot for businesses in Latin America.',
  alternates: {
    canonical: '/en',
    languages: { 'es-MX': '/', en: '/en' },
  },
  openGraph: {
    title: 'Winflow: proposals that sound like your brand, and a follow-up that never slips',
    description: 'Personalized proposals with your brand, verified claims and automatic follow-up, for businesses that sell with proposals.',
    url: 'https://www.winflowapp.com/en',
    siteName: 'Winflow',
    locale: 'en_US',
    type: 'website',
    images: [{ url: '/brand/og.jpg', width: 1200, height: 630, alt: 'Winflow' }],
  },
  twitter: { card: 'summary_large_image', images: ['/brand/og.jpg'] },
}

export default async function HomeEn() {
  const sb = await createClient()
  const {
    data: { user },
  } = await sb.auth.getUser()

  return (
    <div className={outfit.variable}>
      <NuevaEn loggedIn={!!user} />
    </div>
  )
}
