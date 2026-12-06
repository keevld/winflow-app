import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { outfit } from '../_landing/font'
import Nueva from './Nueva'

// Vista previa privada de la landing nueva. Mientras no se promueva a «/», no se indexa.
export const metadata: Metadata = {
  title: 'Winflow: propuestas con la voz de tu agencia y seguimiento automático',
  robots: { index: false, follow: false },
}

export default async function Page() {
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
