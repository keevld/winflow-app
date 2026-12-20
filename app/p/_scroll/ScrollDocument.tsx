import './scroll.css'
import ScrollShell from './ScrollShell'
import { parseIntroText } from '@/lib/intro'
import { buildSlides, type Slide } from '@/lib/deck'
import { contrast, inkColor, mix, onColor } from '@/lib/color'
import { makeRng, type World } from '@/lib/art'
import type { Ctx, ScrollProps, Style, WorldDef } from './parts'
import { bank } from './worlds/bank'
import { retail } from './worlds/retail'
import { hospitality } from './worlds/hospitality'
import { construction } from './worlds/construction'
import { health } from './worlds/health'
import { KIT_WORLDS } from './worlds/kit-worlds'

export const WORLD_MAP: Record<World, WorldDef> = { bank, retail, hospitality, construction, health, ...KIT_WORLDS } as Record<World, WorldDef>

/** Color de fondo de la portada del mundo elegido (el logo se adapta a él). */
export function coverSurface(art: { world: World; seed: string }, brand: string): string {
  return WORLD_MAP[art.world].surface(art.seed, brand)
}

/** Versión del color de marca apta para texto sobre fondos oscuros (contraste ≥ 6). */
export function liftColor(brand: string, bg = '#111317'): string {
  let c = brand
  for (let i = 0; i < 12 && contrast(c, bg) < 6; i++) c = mix(c, '#ffffff', 0.16)
  return c
}

export default function ScrollDocument(p: ScrollProps) {
  const parsed = parseIntroText(p.text, p.bookingUrl)
  const slides = buildSlides(parsed)
  const forWhom = p.prospectCompany || p.prospectName
  const first = p.prospectName.split(/\s+/)[0]
  const world = WORLD_MAP[p.art.world]
  const rnd = makeRng(p.art.seed)

  const cta = p.bookingUrl ? (
    <a href={p.bookingUrl} target="_blank" rel="noopener noreferrer" className="sx-btn">
      Agendar una llamada
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M5 12h14M13 6l6 6-6 6" /></svg>
    </a>
  ) : null
  const contact = (p.contact?.email || p.contact?.phone) ? (
    <p className="sx-contact">
      {p.contact?.name && <strong>{p.contact.name}</strong>}
      {p.contact?.email && <a href={`mailto:${p.contact.email}`}>{p.contact.email}</a>}
      {p.contact?.phone && <a href={`tel:${p.contact.phone.replace(/[^+\d]/g, '')}`}>{p.contact.phone}</a>}
    </p>
  ) : null

  // Si la propuesta no trae frase de cierre pero sí hay botón o contacto, se agrega una sección final mínima.
  const needsEnd = !slides.some(s => s.kind === 'closing') && (cta || contact)
  const all: Slide[] = needsEnd ? [...slides, { kind: 'closing', text: first ? `${first}, ¿hablamos?` : '¿Hablamos?' }] : slides

  const c: Ctx = { p, rnd, first, forWhom, total: all.length + 1, kinds: all.map(x => x.kind), cta, contact }

  const kindCount: Record<string, number> = {}
  const style = {
    '--brand': p.color,
    '--on-brand': onColor(p.color),
    '--brand-ink': inkColor(p.color),
    '--brand-lift': liftColor(p.color),
    ...world.vars(p.art.seed, p.color),
  } as Style

  return (
    <ScrollShell
      className={`sx-w-${p.art.world}${world.root ? ` ${world.root}` : ''}`}
      attrs={{ 'data-world': p.art.world, 'data-motion': p.motion, 'data-print': p.isPrint ? '' : undefined }}
      style={style}
      motion={p.motion}
      isPrint={p.isPrint}
      pdfHref={p.pdfHref}
      bookingUrl={p.bookingUrl}
      agencyName={p.agencyName}
    >
      {p.isPrint && <style>{'@page{size:190mm 338mm;margin:0}'}</style>}
      {p.preview && <div className="sx-preview">Vista previa — así la verá tu cliente.</div>}
      <world.Cover c={c} />
      {all.map((s, i) => {
        const k = kindCount[s.kind] ?? 0
        kindCount[s.kind] = k + 1
        return <world.Section key={i} s={s} i={i + 1} k={k} c={c} />
      })}
    </ScrollShell>
  )
}
