import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import ScrollDocument from '../../_scroll/ScrollDocument'
import { FIXTURES } from '../../_scroll/fixtures'
import { WORLDS, WORLD_LABEL, isWorld } from '@/lib/art'
import { isHex } from '@/lib/color'

// Prototipos de diseño de las propuestas en scroll: un mundo por sector, con datos de prueba (nada de esto toca propuestas reales).
// Parámetros: ?seed=xyz (otra variante), ?brand=ff5500 (color de marca de la agencia), ?print=1 (versión estática), ?motion=serious.
export const metadata: Metadata = { title: 'Vista de diseño', robots: { index: false, follow: false } }

const SEEDS = ['a1', 'b2', 'c3', 'd4', 'zz9']

export default async function PreviewPage({ params, searchParams }: {
  params: Promise<{ world: string }>
  searchParams: Promise<{ seed?: string; brand?: string; print?: string; motion?: string }>
}) {
  const { world } = await params
  const sp = await searchParams
  if (!isWorld(world)) notFound()
  const f = FIXTURES[world]
  const seed = sp.seed || 'a1'
  const brand = sp.brand && isHex(`#${sp.brand}`) ? `#${sp.brand}` : f.color
  const isPrint = sp.print === '1'
  const q = (w: string, s: string) => `/p/preview/${w}?seed=${s}${sp.brand ? `&brand=${sp.brand}` : ''}`

  return (
    <>
      {!isPrint && (
        <div style={{ position: 'sticky', top: 0, zIndex: 80, background: '#111', color: '#fff', font: '13px/1.4 system-ui, sans-serif', padding: '8px 16px', display: 'flex', flexWrap: 'wrap', gap: '6px 18px', alignItems: 'center' }}>
          <strong>Vista de diseño · datos de prueba</strong>
          <span style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {WORLDS.map(w => (
              <Link key={w} href={q(w, seed)} style={{ color: w === world ? '#ffd23f' : '#fff', textDecoration: w === world ? 'underline' : 'none' }}>{WORLD_LABEL[w]}</Link>
            ))}
          </span>
          <span style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            Variante:
            {SEEDS.map((s, i) => (
              <Link key={s} href={q(world, s)} style={{ color: s === seed ? '#ffd23f' : '#fff', textDecoration: s === seed ? 'underline' : 'none' }}>{i + 1}</Link>
            ))}
          </span>
          <span style={{ opacity: 0.6 }}>{f.label}</span>
        </div>
      )}
      <ScrollDocument
        text={f.text}
        color={brand}
        logo={null}
        logoLum={null}
        art={{ world, seed }}
        motion={sp.motion === 'serious' ? 'serious' : 'dynamic'}
        isPrint={isPrint}
        agencyName={f.agencyName}
        prospectName={f.prospectName}
        prospectTitle={f.prospectTitle}
        prospectCompany={f.prospectCompany}
        product={f.product}
        issuedAt="2026-12-06"
        bookingUrl="https://calendly.com/"
        contact={{ name: 'Kevin Loyo', email: 'hola@winflowapp.com', phone: null }}
        preview={false}
        pdfHref={null}
        demo
      />
    </>
  )
}
