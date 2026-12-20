import { NextRequest, NextResponse } from 'next/server'
import { createHash } from 'node:crypto'
import { createServiceClient } from '@/lib/supabase/server'
import { rateLimit, clientIp, tooMany } from '@/lib/rate-limit'
import { appOrigin } from '@/lib/app-url'
import { resolveArt } from '@/lib/art'

export const maxDuration = 60

// PDF de la propuesta comercial: PDFShift abre la misma página pública en modo impresión
// (/p/[slug]?print=1). El resultado se guarda en Storage con un hash del contenido, así que
// solo se vuelve a generar cuando la propuesta, los precios o la marca cambian.
export async function GET(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const apiKey = process.env.PDFSHIFT_API_KEY
  if (!apiKey) return NextResponse.json({ error: 'PDF no configurado' }, { status: 501 })
  if (!/^[A-Za-z0-9_-]{6,80}$/.test(slug)) return NextResponse.json({ error: 'No encontrada' }, { status: 404 })
  if (!(await rateLimit(await createServiceClient(), `pdf:${clientIp(req)}`, 30, 3600))) return tooMany()

  const sb = await createServiceClient()
  const { data: p } = await sb
    .from('proposals')
    .select('id, client_id, proposal_type, commercial, proposal_text, valid_until, prospect_company, prospect_name, prospect_title, prospect_industry, prospect_website, design_theme, design_motion, design_format, design_world, design_seed')
    .eq('public_slug', slug)
    .maybeSingle()
  const isIntro = p?.proposal_type !== 'commercial'
  if (!p || (isIntro && !p.proposal_text?.trim())) return NextResponse.json({ error: 'No encontrada' }, { status: 404 })

  const [{ data: items }, { data: brand }, { data: agency }] = await Promise.all([
    sb.from('proposal_price_items')
      .select('option_key, option_label, is_recommended, position, description, quantity, unit_price, currency, billing_period, discount_pct, notes')
      .eq('proposal_id', p.id)
      .order('position'),
    sb.from('brand_voice').select('primary_color, logo_base64, about_agency').eq('client_id', p.client_id).maybeSingle(),
    sb.from('clients').select('company_name, industry, website, design_basis, booking_url, calendly_url, contact_name, contact_email, contact_phone').eq('id', p.client_id).maybeSingle(),
  ])

  // Diseño por industria: mismo cálculo que la página pública, para que el PDF salga con el mismo mundo y variante.
  // Intro y comercial usan el mismo mundo por industria cuando la propuesta es nueva (formato «scroll»).
  const art = p.design_format === 'scroll'
    ? resolveArt({
        id: p.id, basis: agency?.design_basis, world: p.design_world, seed: p.design_seed,
        prospect: { industry: p.prospect_industry, company: p.prospect_company, website: p.prospect_website },
        sender: { industry: agency?.industry, company: agency?.company_name, website: agency?.website },
      })
    : null

  const hash = createHash('sha1')
    .update(JSON.stringify([p.commercial, p.proposal_text, p.valid_until, items, brand, agency, p.design_theme, p.design_format, art, p.prospect_title, p.prospect_name, 'v10']))
    .digest('hex')
    .slice(0, 16)
  const path = `commercial-pdf/${p.id}/${hash}.pdf`
  const name = `Propuesta - ${p.prospect_company || p.prospect_name || (isIntro ? 'inicial' : 'comercial')}`.replace(/[^\w .-]/g, '').trim()

  let bytes: Buffer
  const { data: cached } = await sb.storage.from('proposals').download(path)
  if (cached) {
    bytes = Buffer.from(await cached.arrayBuffer())
  } else {
    const origin = appOrigin(new URL(req.url).origin)
    // Diapositivas: una por página en formato 16:9 horizontal. Si PDFShift rechaza el tamaño a medida, se reintenta en Letter horizontal
    // (las diapositivas se ajustan solas a la hoja). Documento: Letter vertical, como siempre.
    const isDeck = isIntro && !art && p.design_format !== 'document'
    const convert = (opts: Record<string, unknown>) => fetch('https://api.pdfshift.io/v3/convert/pdf', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Basic ${Buffer.from(`api:${apiKey}`).toString('base64')}`,
      },
      body: JSON.stringify({ source: `${origin}/p/${slug}?print=1`, use_print: true, delay: 1500, ...opts }),
    })
    // Diseño por industria: hoja vertical 190 × 338 mm (la portada ocupa una hoja y las secciones no se cortan). Si PDFShift rechaza el tamaño, A4.
    let res = await convert(art ? { format: '190mmx338mm', margin: 0 } : isDeck ? { format: '338mmx190mm', margin: 0 } : { landscape: false, format: 'Letter' })
    if (!res.ok && art) res = await convert({ landscape: false, format: 'A4', margin: 0 })
    if (!res.ok && isDeck) res = await convert({ landscape: true, format: 'Letter', margin: 0 })
    if (!res.ok) return NextResponse.json({ error: 'No se pudo generar el PDF' }, { status: 502 })
    bytes = Buffer.from(await res.arrayBuffer())
    await sb.storage.from('proposals').upload(path, bytes, { contentType: 'application/pdf', upsert: true })
  }

  return new NextResponse(new Uint8Array(bytes), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${name}.pdf"`,
      'Cache-Control': 'private, max-age=300',
    },
  })
}
