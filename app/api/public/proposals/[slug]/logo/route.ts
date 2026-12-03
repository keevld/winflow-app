import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import { logoOnDark } from '@/lib/logo'

// Logo de la agencia como imagen con dirección pública, para el correo de la propuesta.
// Gmail y otros clientes no muestran imágenes en base64. ?v=light devuelve la versión en blanco (para fondos oscuros).
// Se entrega por el slug de la propuesta (largo y no adivinable), igual que la página pública.
export async function GET(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  if (!/^[A-Za-z0-9_-]{6,80}$/.test(slug)) return new NextResponse('Not found', { status: 404 })

  const sb = await createServiceClient()
  const { data: p } = await sb.from('proposals').select('client_id').eq('public_slug', slug).maybeSingle()
  if (!p) return new NextResponse('Not found', { status: 404 })
  const { data: brand } = await sb.from('brand_voice').select('logo_base64').eq('client_id', p.client_id).maybeSingle()

  const uri = brand?.logo_base64
  const m = typeof uri === 'string' ? /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=]+)$/.exec(uri) : null
  if (!uri || !m) return new NextResponse('Not found', { status: 404 })

  let type = `image/${m[1]}`
  let bytes = Buffer.from(m[2], 'base64')
  if (req.nextUrl.searchParams.get('v') === 'light') {
    const light = await logoOnDark(uri)
    const lm = light ? /^data:image\/png;base64,(.+)$/.exec(light) : null
    if (lm) { type = 'image/png'; bytes = Buffer.from(lm[1], 'base64') }
  }
  return new NextResponse(new Uint8Array(bytes), {
    headers: { 'Content-Type': type, 'Cache-Control': 'public, max-age=3600, s-maxage=3600', 'X-Content-Type-Options': 'nosniff' },
  })
}
