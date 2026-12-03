import type { CSSProperties, ReactNode } from 'react'
import DeckShell from './DeckShell'
import CountUp from './CountUp'
import { parseIntroText } from '@/lib/intro'
import { buildSlides, type Slide } from '@/lib/deck'
import { brandAlt, inkColor, luminance, onColor } from '@/lib/color'
import type { MotionMode, ThemeId } from '@/lib/themes'
import './deck.css'

export interface DeckDocumentProps {
  text: string
  color: string
  logo: string | null
  logoLum: number | null
  logoBg?: string | null
  logoLight?: string | null
  /** Color de la superficie de la portada según el tema (para decidir cómo se ve el logo). */
  coverSurface: string
  theme: ThemeId
  motion: MotionMode
  isPrint: boolean
  agencyName: string
  prospectName: string
  prospectTitle: string
  prospectCompany: string
  product: string
  issuedAt: string | null
  bookingUrl: string | null
  contact?: { name: string | null; email: string | null; phone: string | null }
  preview: boolean
  pdfHref: string | null
}

const longDate = (iso: string) =>
  new Date(`${iso.slice(0, 10)}T12:00:00`).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' })

type Style = CSSProperties & Record<`--${string}`, string | number>

// **negritas** del texto generado → <strong>, partido en palabras para poder animarlas una por una.
// La puntuación pegada a una palabra viaja con ella (si no, un ":" podría quedar solo al inicio de la línea).
type Tok = { text: string; bold: boolean; trail: string } | null
function Words({ text, start = 0 }: { text: string; start?: number }): ReactNode {
  const toks: Tok[] = []
  for (const part of text.split(/(\*\*[^*]+\*\*)/g).filter(Boolean)) {
    const bold = part.startsWith('**')
    const pieces = (bold ? part.slice(2, -2) : part).split(/(\s+)/).filter(Boolean)
    pieces.forEach((w, k) => {
      if (/^\s+$/.test(w)) { toks.push(null); return }
      const prev = toks[toks.length - 1]
      if (k === 0 && prev && !bold) prev.trail += w
      else toks.push({ text: w, bold, trail: '' })
    })
  }
  let n = start
  return toks.map((t, i) => t === null
    ? ' '
    : <span key={i} className="dk-w" style={{ '--i': n++ } as Style}>{t.bold ? <strong>{t.text}</strong> : t.text}{t.trail}</span>)
}

function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*)/g).filter(Boolean).map((part, i) =>
    part.startsWith('**') ? <strong key={i}>{part.slice(2, -2)}</strong> : part,
  )
}

const d = (n: number): Style => ({ '--d': n })
const pad = (n: number) => String(n).padStart(2, '0')

export default function DeckDocument(p: DeckDocumentProps) {
  const parsed = parseIntroText(p.text, p.bookingUrl)
  const slides = buildSlides(parsed)
  const forWhom = p.prospectCompany || p.prospectName
  const first = p.prospectName.split(/\s+/)[0]
  const animated = p.motion === 'dynamic' && !p.isPrint

  const brandStyle = { '--brand': p.color, '--on-brand': onColor(p.color), '--brand-ink': inkColor(p.color), '--brand-alt': brandAlt(p.color) } as Style

  // Logo sobre la superficie de la portada de este tema.
  let logoClass = 'dk-logo-plate'
  if (p.logoLum !== null) {
    const sl = luminance(p.coverSurface)
    const ratio = (Math.max(sl, p.logoLum) + 0.05) / (Math.min(sl, p.logoLum) + 0.05)
    logoClass = ratio >= 3 ? 'dk-logo-direct' : p.logoLum > 0.5 ? 'dk-logo-plate dk-logo-plate--dark' : 'dk-logo-plate'
  }
  if (p.logoBg) logoClass = 'dk-logo-badge'
  const logoSrc = p.logoLight ?? p.logo
  if (p.logoLight) logoClass = 'dk-logo-direct'

  const cta = p.bookingUrl && (
    <a href={p.bookingUrl} target="_blank" rel="noopener noreferrer" className="dk-btn">Agendar una llamada</a>
  )

  const Foot = ({ i, tone }: { i: number; tone?: string }) => (
    <div className={`dk-foot${tone ? ` dk-foot--${tone}` : ''}`}>
      <span>{p.agencyName}{forWhom ? ` · ${forWhom}` : ''}</span>
      <span className="num">{pad(i + 1)}</span>
    </div>
  )

  // Ritmo visual: la primera frase fuerte y el cierre van sobre el color de marca; el resto, sobre la superficie del tema.
  let statementCount = 0
  const render = (s: Slide, idx: number): ReactNode => {
    const i = idx + 1 // la portada es la 0
    switch (s.kind) {
      case 'statement': {
        const tone = statementCount++ === 0 ? 'brand' : 'base'
        return (
          <section key={i} className={`dk-slide dk-s-statement dk-tone-${tone}`}>
            <div className="dk-bg" aria-hidden><i className="dk-d1" /><i className="dk-d2" /></div>
            <div className="dk-in dk-in--center">
              {i === 1 && first && <p className="dk-eyebrow dk-r" style={d(0)}>Hola, {first}</p>}
              <p className={`dk-big${s.text.length > 150 ? ' dk-big--long' : ''}`}><Words text={s.text} /></p>
            </div>
            <Foot i={i} tone={tone} />
          </section>
        )
      }
      case 'text':
        return (
          <section key={i} className="dk-slide dk-s-text dk-tone-base">
            <div className="dk-bg" aria-hidden><i className="dk-d1" /><i className="dk-d2" /></div>
            <div className="dk-in dk-split">
              <h2 className={`dk-h${s.headline.length > 90 ? ' dk-h--long' : ''}`}>{s.headline ? <Words text={s.headline} /> : null}</h2>
              <p className="dk-body dk-r" style={d(4)} data-len={s.body.length > 620 ? 'lg' : s.body.length > 380 ? 'md' : undefined}>{inline(s.body)}</p>
            </div>
            <Foot i={i} />
          </section>
        )
      case 'duo':
        return (
          <section key={i} className="dk-slide dk-s-duo dk-tone-base">
            <div className="dk-bg" aria-hidden><i className="dk-d1" /><i className="dk-d2" /></div>
            <div className="dk-in dk-duo">
              {s.items.map((it, j) => (
                <div key={j} className="dk-col dk-r" style={d(j * 3)}>
                  <span className="dk-num num">{pad(j + 1)}</span>
                  <h3 className="dk-h3">{inline(it.headline || it.body)}</h3>
                  {it.headline && it.body && <p className="dk-body dk-body--sm">{inline(it.body)}</p>}
                </div>
              ))}
            </div>
            <Foot i={i} />
          </section>
        )
      case 'cards':
        return (
          <section key={i} className="dk-slide dk-s-cards dk-tone-base">
            <div className="dk-bg" aria-hidden><i className="dk-d1" /><i className="dk-d2" /></div>
            <div className="dk-in dk-cards-wrap">
              {s.heading && <h2 className="dk-h dk-h--sm"><Words text={s.heading} /></h2>}
              <ul className={`dk-cards dk-cards--${s.items.length}`}>
                {s.items.map((c, j) => (
                  <li key={j} className="dk-card dk-r" style={d(2 + j)}>
                    <span className="dk-num num">{pad(j + 1)}</span>
                    {c.title && <h3 className="dk-h3">{inline(c.title)}</h3>}
                    {c.body && <p className="dk-body dk-body--sm">{inline(c.body)}</p>}
                  </li>
                ))}
              </ul>
            </div>
            <Foot i={i} />
          </section>
        )
      case 'metrics':
        return (
          <section key={i} className="dk-slide dk-s-metrics dk-tone-base">
            <div className="dk-bg" aria-hidden><i className="dk-d1" /><i className="dk-d2" /></div>
            <div className="dk-in dk-metrics-wrap">
              <p className="dk-eyebrow dk-r" style={d(0)}>La propuesta en números</p>
              <div className={`dk-stats dk-stats--${s.items.length}`}>
                {s.items.map((m, j) => (
                  <div key={j} className="dk-stat dk-r" style={d(2 + j * 2)}>
                    <span className={`dk-stat-v num${m.value.length > 7 ? ' dk-stat-v--long' : ''}`}><CountUp value={m.value} animate={animated} /></span>
                    <span className="dk-stat-l">{m.label}</span>
                  </div>
                ))}
              </div>
            </div>
            <Foot i={i} />
          </section>
        )
      case 'closing':
        return (
          <section key={i} className="dk-slide dk-s-closing dk-tone-brand">
            <div className="dk-bg" aria-hidden><i className="dk-d1" /><i className="dk-d2" /><i className="dk-d3" /></div>
            <div className="dk-in dk-closing">
              <p className="dk-big dk-big--closing"><Words text={s.text} /></p>
              <div className="dk-closing-row dk-r" style={d(8)}>
                {cta}
                {(p.contact?.email || p.contact?.phone) && (
                  <p className="dk-contact">
                    {p.contact?.name && <strong>{p.contact.name}</strong>}
                    {p.contact?.email && <a href={`mailto:${p.contact.email}`}>{p.contact.email}</a>}
                    {p.contact?.phone && <a href={`tel:${p.contact.phone.replace(/[^+\d]/g, '')}`}>{p.contact.phone}</a>}
                  </p>
                )}
              </div>
            </div>
            <Foot i={i} tone="brand" />
          </section>
        )
    }
  }

  // Si la propuesta no trae frase de cierre pero sí hay botón o contacto, se agrega una diapositiva final mínima.
  const needsEnd = !slides.some(s => s.kind === 'closing') && (cta || p.contact?.email || p.contact?.phone)
  const finalSlides: Slide[] = needsEnd ? [...slides, { kind: 'closing', text: first ? `${first}, ¿hablamos?` : '¿Hablamos?' }] : slides
  const totalSlides = finalSlides.length + 1

  return (
    <div className="dk" data-theme={p.theme} data-motion={p.motion} data-print={p.isPrint ? '' : undefined} style={brandStyle}>
      {p.isPrint && <style>{'@page{size:338mm 190mm;margin:0}'}</style>}
      {p.preview && <div className="dk-preview pd-noprint">Vista previa — así la verá tu cliente.</div>}
      <DeckShell total={totalSlides} motion={p.motion} isPrint={p.isPrint} pdfHref={p.pdfHref} bookingUrl={p.bookingUrl} agencyName={p.agencyName}>
        <div className="dk-stage">
          <div className="dk-slot">
            <header className="dk-slide dk-s-cover" data-seen="">
              <div className="dk-bg" aria-hidden><i className="dk-d1" /><i className="dk-d2" /><i className="dk-d3" /></div>
              <div className="dk-in dk-cover">
                <div className="dk-brandmark">
                  {p.logo && p.logoLum !== null
                    ? <span className={logoClass}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={logoSrc ?? undefined} alt={p.agencyName} /></span>
                    : p.agencyName && <span className="dk-brandname">{p.agencyName}</span>}
                </div>
                <div className="dk-cover-body">
                  <h1 className={`dk-title${forWhom.length > 26 ? ' dk-title--long' : ''}`}><Words text={forWhom} /></h1>
                  {p.product && <p className="dk-cover-for dk-r" style={d(5)}>{p.product}</p>}
                </div>
                <dl className="dk-meta dk-r" style={d(7)}>
                  {p.prospectName && <div><dt>Preparada para</dt><dd>{p.prospectName}{p.prospectTitle ? ` · ${p.prospectTitle}` : ''}</dd></div>}
                  {p.agencyName && <div><dt>Preparada por</dt><dd>{p.agencyName}</dd></div>}
                  {p.issuedAt && <div><dt>Fecha</dt><dd>{longDate(p.issuedAt)}</dd></div>}
                </dl>
              </div>
            </header>
          </div>
          {finalSlides.map((s, idx) => <div key={idx} className="dk-slot">{render(s, idx)}</div>)}
        </div>
      </DeckShell>
    </div>
  )
}
