import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import ScrollDocument from '../../_scroll/ScrollDocument'
import CommercialScroll from '../../_scroll/commercial/CommercialScroll'
import { COMMERCIAL_FIXTURES } from '../../_scroll/commercial/fixtures'
import { FIXTURES } from '../../_scroll/fixtures'
import { SECTOR_WORLDS, NEUTRAL_WORLDS, WORLD_LABEL, isWorld } from '@/lib/art'
import { isHex } from '@/lib/color'

// Prototipos de diseño de las propuestas en scroll: un mundo por sector, con datos de prueba (nada de esto toca propuestas reales).
// Parámetros: ?general=1 (salud sin muela, para otras especialidades), ?kind=commercial (propuesta comercial con precios), ?seed=xyz (otra variante), ?brand=ff5500 (color de marca de la agencia), ?print=1 (versión estática), ?motion=serious.
export const metadata: Metadata = { title: 'Vista de diseño', robots: { index: false, follow: false } }

const SEEDS = ['a1', 'b2', 'c3', 'd4', 'zz9']

export default async function PreviewPage({ params, searchParams }: {
  params: Promise<{ world: string }>
  searchParams: Promise<{ general?: string; kind?: string; seed?: string; brand?: string; print?: string; motion?: string }>
}) {
  const { world } = await params
  const sp = await searchParams
  if (!isWorld(world)) notFound()
  const f = FIXTURES[world]
  const seed = sp.seed || 'a1'
  const brand = sp.brand && isHex(`#${sp.brand}`) ? `#${sp.brand}` : f.color
  const isPrint = sp.print === '1'
  const commercial = sp.kind === 'commercial'
  const cf = COMMERCIAL_FIXTURES[world]
  const q = (w: string, s: string) => `/p/preview/${w}?seed=${s}${sp.brand ? `&brand=${sp.brand}` : ''}${commercial ? '&kind=commercial' : ''}`

  return (
    <>
      {!isPrint && (
        <div style={{ position: 'sticky', top: 0, zIndex: 80, background: '#111', color: '#fff', font: '13px/1.4 system-ui, sans-serif', padding: '8px 16px', display: 'flex', flexWrap: 'wrap', gap: '6px 18px', alignItems: 'center' }}>
          <strong>Vista de diseño · datos de prueba</strong>
          <span style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {SECTOR_WORLDS.map(w => (
              <Link key={w} href={q(w, seed)} style={{ color: w === world ? '#ffd23f' : '#fff', textDecoration: w === world ? 'underline' : 'none' }}>{WORLD_LABEL[w]}</Link>
            ))}
            <span style={{ opacity: 0.5 }}>|</span>
            {NEUTRAL_WORLDS.map(w => (
              <Link key={w} href={q(w, seed)} style={{ color: w === world ? '#ffd23f' : '#9fd8ff', textDecoration: w === world ? 'underline' : 'none' }}>{WORLD_LABEL[w]}</Link>
            ))}
          </span>
          <span style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            Variante:
            {SEEDS.map((s, i) => (
              <Link key={s} href={q(world, s)} style={{ color: s === seed ? '#ffd23f' : '#fff', textDecoration: s === seed ? 'underline' : 'none' }}>{i + 1}</Link>
            ))}
          </span>
          <span style={{ display: 'flex', gap: 10 }}>
            <Link href={`/p/preview/${world}?seed=${seed}${sp.brand ? `&brand=${sp.brand}` : ''}`} style={{ color: commercial ? '#fff' : '#ffd23f' }}>Inicial</Link>
            <Link href={`/p/preview/${world}?seed=${seed}${sp.brand ? `&brand=${sp.brand}` : ''}&kind=commercial`} style={{ color: commercial ? '#ffd23f' : '#fff' }}>Comercial</Link>
          </span>
          <span style={{ opacity: 0.6 }}>{commercial ? 'Propuesta comercial · datos de prueba' : f.label}</span>
        </div>
      )}
      {commercial ? (
        <CommercialScroll
          slug="demo"
          content={cf.content}
          options={cf.options}
          mode="packages"
          art={{ world, seed, dental: world === 'health' && sp.general !== '1' }}
          color={sp.brand && isHex(`#${sp.brand}`) ? `#${sp.brand}` : cf.color}
          logo={null}
          logoLum={null}
          motion={sp.motion === 'serious' ? 'serious' : 'dynamic'}
          isPrint={isPrint}
          about="Somos un estudio pequeño que ayuda a equipos comerciales a responder más rápido y con mejor tono."
          agencyName={cf.agencyName}
          prospectName={cf.prospectName}
          prospectTitle={cf.prospectTitle}
          prospectCompany={cf.prospectCompany}
          issuedAt="2026-12-20"
          validUntil="2027-01-20"
          bookingUrl="https://calendly.com/"
          contact={{ name: 'Kevin Loyo', email: 'hola@winflowapp.com', phone: null }}
          preview
          canAccept={false}
          expired={false}
          acceptedBy={null}
          acceptedAt={null}
          pdfHref={null}
        />
      ) : (
      <ScrollDocument
        text={f.text}
        color={brand}
        logo={null}
        logoLum={null}
        art={{ world, seed, dental: world === 'health' && sp.general !== '1' }}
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
      )}
    </>
  )
}
