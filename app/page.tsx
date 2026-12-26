import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import Nueva from './nueva/Nueva'
import { outfit } from './_landing/font'

export const metadata: Metadata = {
  metadataBase: new URL('https://www.winflowapp.com'),
  alternates: { canonical: '/', languages: { 'es-MX': '/', en: '/en' } },
  title: 'Winflow: propuestas con la voz de tu empresa y seguimiento automático',
  description:
    'Winflow aprende cómo habla tu empresa y convierte la nota de tu llamada en una propuesta personalizada, con afirmaciones verificadas, página propia y seguimiento automático. Piloto fundador para negocios en LATAM.',
  openGraph: {
    title: 'Winflow: propuestas que suenan a tu marca, y un seguimiento que no se olvida',
    description: 'Propuestas personalizadas con tu marca, afirmaciones verificadas y seguimiento automático, para negocios que venden con propuesta.',
    url: 'https://www.winflowapp.com',
    siteName: 'Winflow',
    locale: 'es_MX',
    type: 'website',
    images: [{ url: '/brand/og.jpg', width: 1200, height: 630, alt: 'Winflow' }],
  },
  twitter: { card: 'summary_large_image', images: ['/brand/og.jpg'] },
}

export default async function Home() {
  // La landing es siempre la landing. Si hay sesión iniciada, la barra ofrece «Ir a mi panel» en vez de «Entrar».
  const sb = await createClient()
  const {
    data: { user },
  } = await sb.auth.getUser()

  return (
    <div className={outfit.variable}>
      <Nueva loggedIn={!!user} />
    </div>
  )
}
