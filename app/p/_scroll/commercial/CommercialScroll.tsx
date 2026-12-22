import { hyphenateEs } from '@/lib/hyphen-es'
import type { CSSProperties, ReactNode } from 'react'
import '../scroll.css'
// Elegir paquete y aceptar son los mismos componentes de la propuesta clásica: traen sus estilos base de aquí y este mundo los viste.
import '../../[slug]/proposal.css'
import './commercial.css'
import ScrollShell from '../ScrollShell'
import { WORLD_MAP, liftColor } from '../ScrollDocument'
import { LogoMark, Words, d, inline, longDate, pad, type Ctx, type ScrollProps, type Style } from '../parts'
import AcceptBox from '../../[slug]/AcceptBox'
import { DockContinue, PickButton, SelectionProvider } from '../../[slug]/Selection'
import { itemTotal, type CommercialContent, type PriceItem, type PriceOption } from '@/lib/commercial'
import { itemsTotalsText, money } from '@/lib/commercial-format'
import { inkColor, onColor } from '@/lib/color'
import { makeRng, type ArtDirection } from '@/lib/art'

// Propuesta COMERCIAL (precios, paquetes, aceptar) con el mismo «mundo» visual que las propuestas por industria:
// la portada y la paleta son las del mundo; el cuerpo usa una estructura común vestida con el estilo de cada mundo.
// Nada de lo funcional cambia: elegir paquete, aceptar, PDF y vencimiento se comportan igual que en el diseño clásico.

export interface CommercialScrollProps {
  slug: string
  content: CommercialContent
  options: PriceOption[]
  mode: string
  art: ArtDirection
  color: string
  logo: string | null
  logoLum: number | null
  logoBg?: string | null
  logoLight?: string | null
  motion: 'serious' | 'dynamic'
  isPrint: boolean
  about: string | null
  agencyName: string
  prospectName: string
  prospectTitle: string
  prospectCompany: string
  issuedAt: string | null
  validUntil: string | null
  bookingUrl: string | null
  contact?: { name: string | null; email: string | null; phone: string | null }
  preview: boolean
  canAccept: boolean
  expired: boolean
  acceptedBy: string | null
  acceptedAt: string | null
  acceptedOption?: string | null
  pdfHref: string | null
}

const SHORT_NOTE = 90

function Tick() {
  return (
    <i className="cx-tick" aria-hidden>
      <svg viewBox="0 0 16 16"><path d="M3.5 8.4l3 2.9 6-6.2" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </i>
  )
}

function Checks({ list, two }: { list: string[]; two?: boolean }) {
  return (
    <ul className={`cx-checks${two && list.length > 4 ? ' is-two' : ''}`}>
      {list.map((x, i) => <li key={i} className="sx-r" style={d(Math.min(i, 6))}><Tick /><span>{inline(x)}</span></li>)}
    </ul>
  )
}

// «$41,000 MXN/mes + $6,500 MXN una sola vez»: lo recurrente va grande y lo de una vez, debajo y más chico.
function PriceText({ text }: { text: string }) {
  const [main, ...rest] = text.split(' + ')
  return (
    <p className="cx-price-v num">
      <span>{main}</span>
      {rest.map((r, i) => <small key={i}>+ {r}</small>)}
    </p>
  )
}

function Lines({ items, compact }: { items: PriceItem[]; compact?: boolean }) {
  return (
    <div className="cx-lines">
      {items.map((it, i) => {
        const t = itemTotal(it)
        const sub = [it.quantity !== 1 ? `${it.quantity} ×` : '', it.billing_period ?? ''].filter(Boolean).join(' ')
        return (
          <div key={i} className="cx-line">
            <span className="cx-line-d">
              {it.description}
              {it.discount_pct > 0 && <em className="cx-line-disc"> −{it.discount_pct}%</em>}
              {sub && <small>{sub}</small>}
              {it.notes && (!compact || it.notes.length <= SHORT_NOTE) && <small>{it.notes}</small>}
            </span>
            <i className="cx-leader" aria-hidden />
            <span className="cx-line-amt num">{t === null ? 'Por definir' : money(t, it.currency)}</span>
          </div>
        )
      })}
    </div>
  )
}

function Case({ company, result }: { company: string; result: string }) {
  const parts = result.split(/\s*→\s*/).filter(Boolean)
  const labels = parts.length === 2 ? ['El reto', 'El resultado'] : ['El reto', 'Lo que hicimos', 'El resultado']
  return (
    <article className="cx-case sx-r">
      {company && <h3>{company}</h3>}
      {parts.length === 2 || parts.length === 3 ? (
        <dl>
          {parts.map((p, i) => (
            <div key={i} className={i === parts.length - 1 ? 'is-win' : undefined}>
              <dt>{labels[i]}</dt>
              <dd>{p}</dd>
            </div>
          ))}
        </dl>
      ) : <p>{result}</p>}
    </article>
  )
}

export default function CommercialScroll(p: CommercialScrollProps) {
  const { content: c, options } = p
  const world = WORLD_MAP[p.art.world]
  // En el mundo de tipografía gigante las palabras largas se cortan por sílabas, no a media sílaba.
  const hy = (t: string) => (p.art.world === 'manifesto' ? hyphenateEs(t) : t)
  const packages = p.mode === 'packages' && options.length > 1
  const title = c.title || `Propuesta para ${p.prospectCompany || p.prospectName}`
  const forWhom = p.prospectCompany || p.prospectName
  const first = p.prospectName.split(/\s+/)[0]
  const selectable = !p.acceptedAt && !p.expired
  const planOptions = options.map(o => ({ key: o.key, label: o.label, total: itemsTotalsText(o.items) }))
  const acceptedLabel = planOptions.find(o => o.key === p.acceptedOption)?.label ?? null

  // Portada: la del mundo, con los datos de esta propuesta (el título de la propuesta ocupa el lugar del «producto»).
  const cover: ScrollProps = {
    text: '', color: p.color, logo: p.logo, logoLum: p.logoLum, logoBg: p.logoBg, logoLight: p.logoLight, art: p.art, motion: p.motion, isPrint: p.isPrint,
    agencyName: p.agencyName, prospectName: p.prospectName, prospectTitle: p.prospectTitle, prospectCompany: p.prospectCompany, product: title,
    issuedAt: p.issuedAt, bookingUrl: p.bookingUrl, contact: p.contact, preview: p.preview, pdfHref: p.pdfHref,
  }
  const ctx: Ctx = { p: cover, rnd: makeRng(p.art.seed), first, forWhom, total: 1, kinds: [], cta: null, contact: null }

  const style = {
    '--brand': p.color,
    '--on-brand': onColor(p.color),
    '--brand-ink': inkColor(p.color),
    '--brand-lift': liftColor(p.color),
    ...world.vars(p.art.seed, p.color),
  } as Style

  // Numeración y ritmo de superficies: claro, claro alterno… y la inversión siempre sobre fondo oscuro.
  let n = 0
  let flip = !!c.summary
  const tone = () => { flip = !flip; return flip ? 'a' : 'b' }
  // Se llama como función (no como componente) para que numeración y colores sigan el orden del documento.
  const sec = (t: string, children: ReactNode, o: { long?: boolean } = {}) => {
    const num = ++n
    return (
      <section className={`sx-sec cx-s cx-lt cx-s--${tone()}${o.long ? ' is-long' : ''}`}>
        <div className="sx-in cx-in">
          <header className="cx-head sx-r" style={d(0)}>
            <span className="cx-no num">{pad(num)}</span>
            <h2 className="cx-h">{hy(t)}</h2>
          </header>
          <div className="cx-body">{children}</div>
        </div>
      </section>
    )
  }

  const contactBlock = (p.contact?.email || p.contact?.phone) ? (
    <p className="sx-contact">
      {p.contact?.name && <strong>{p.contact.name}</strong>}
      {p.contact?.email && <a href={`mailto:${p.contact.email}`}>{p.contact.email}</a>}
      {p.contact?.phone && <a href={`tel:${p.contact.phone.replace(/[^+\d]/g, '')}`}>{p.contact.phone}</a>}
    </p>
  ) : null

  return (
    <SelectionProvider options={planOptions} needsChoice={packages} initial={p.acceptedOption ?? options.find(o => o.recommended)?.key ?? null}>
      <ScrollShell
        className={`sx-w-${p.art.world} cx-root${world.root ? ` ${world.root}` : ''}`}
        attrs={{ 'data-world': p.art.world, 'data-motion': p.motion, 'data-print': p.isPrint ? '' : undefined }}
        style={style as CSSProperties}
        motion={p.motion}
        isPrint={p.isPrint}
        pdfHref={p.pdfHref}
        bookingUrl={p.bookingUrl}
        agencyName={p.agencyName}
        dockExtra={selectable && !p.isPrint ? <DockContinue /> : undefined}
      >
        {p.isPrint && <style>{'@page{size:190mm 338mm;margin:0}'}</style>}
        {p.preview && <div className="sx-preview">Vista previa — así la verá tu cliente. No se registran visitas ni se puede aceptar desde aquí.</div>}
        <world.Cover c={ctx} />

        {c.summary && (
          <section className="sx-sec cx-s cx-lt cx-s--a cx-lead-sec">
            <div className="sx-in cx-in cx-in--lead">
              <p className="cx-lead"><Words text={c.summary} /></p>
            </div>
          </section>
        )}

        {c.situation && sec('Tu situación', <p className="cx-prose sx-r" style={d(2)}>{c.situation}</p>)}

        {c.objectives.length > 0 && sec('Objetivos', <Checks list={c.objectives} />)}

        {c.solution.length > 0 && (
          sec('Nuestra propuesta', (
            <div className="cx-cards">
              {c.solution.map((x, i) => (
                <article key={i} className="cx-card sx-r" style={d(Math.min(i, 5) * 2)}>
                  <span className="cx-card-no num">{pad(i + 1)}</span>
                  <h3>{inline(x.title)}</h3>
                  <p>{inline(x.body)}</p>
                </article>
              ))}
            </div>
          ), { long: true })
        )}

        {c.deliverables.length > 0 && sec('Entregables', <Checks list={c.deliverables} two />)}

        {c.timeline.length > 0 && (
          sec('Cronograma', (
            <ol className="cx-time">
              {c.timeline.map((x, i) => (
                <li key={i} className="cx-phase sx-r" style={d(Math.min(i, 6) * 2)}>
                  <span className="cx-dot" aria-hidden />
                  <div className="cx-phase-head">
                    <h3>{x.phase}</h3>
                    {x.duration && <span className="cx-tag">{x.duration}</span>}
                  </div>
                  {x.description && <p>{x.description}</p>}
                </li>
              ))}
            </ol>
          ))
        )}

        {options.length > 0 && (() => {
          const num = ++n
          flip = false
          return (
            <section id="inversion" className="sx-sec cx-s cx-dk cx-s--dark cx-price">
              <div className="sx-bg cx-deco" aria-hidden />
              <div className="sx-in cx-in cx-in--price">
                <header className="cx-head sx-r" style={d(0)}>
                  <span className="cx-no num">{pad(num)}</span>
                  <h2 className="cx-h">Inversión</h2>
                </header>
                {packages ? (
                  <div className={`cx-pkgs cx-pkgs--${Math.min(options.length, 4)}`}>
                    {options.map((o, j) => (
                      <article key={o.key} className={`cx-pkg cx-lt sx-r${o.recommended ? ' is-rec' : ''}${p.acceptedOption === o.key ? ' is-chosen' : ''}`} style={d(2 + j * 2)}>
                        {o.recommended && <span className="cx-badge">Recomendada</span>}
                        <h3 className="cx-pkg-name">{hy(o.label)}</h3>
                        <PriceText text={itemsTotalsText(o.items)} />
                        <Lines items={o.items} compact />
                        {selectable && <PickButton optionKey={o.key} />}
                      </article>
                    ))}
                  </div>
                ) : (
                  <div className="cx-table cx-lt sx-r" style={d(2)}>
                    <Lines items={options.flatMap(o => o.items)} />
                    <div className="cx-total"><span>Total</span><span className="num">{itemsTotalsText(options.flatMap(o => o.items))}</span></div>
                  </div>
                )}
                {p.validUntil && <p className="cx-validity sx-r" style={d(6)}>Precios vigentes hasta el {longDate(p.validUntil)}.</p>}
              </div>
            </section>
          )
        })()}

        {c.proof.length > 0 && sec('Resultados con otros clientes', <div className="cx-cases">{c.proof.map((x, i) => <Case key={i} company={x.company} result={x.result} />)}</div>, { long: true })}

        {c.faq.length > 0 && (
          sec('Preguntas frecuentes', <dl className="cx-faq">{c.faq.map((x, i) => <div key={i} className="sx-r" style={d(Math.min(i, 5))}><dt>{x.q}</dt><dd>{x.a}</dd></div>)}</dl>, { long: true })
        )}

        {p.about && sec(p.agencyName ? `Sobre ${p.agencyName}` : 'Quiénes somos', <p className="cx-prose cx-about sx-r" style={d(2)}>{p.about}</p>)}

        {c.terms.length > 0 && (
          sec('Condiciones', <ul className="cx-terms">{c.terms.map((x, i) => <li key={i} className="sx-r" style={d(Math.min(i, 6))}>{x}</li>)}</ul>)
        )}

        {c.next_steps.length > 0 && (
          sec('Siguientes pasos', (
            <>
            <ol className="cx-steps">{c.next_steps.map((x, i) => <li key={i} className="sx-r" style={d(Math.min(i, 6) * 2)}><span className="num">{pad(i + 1)}</span><p>{x}</p></li>)}</ol>
            <p className="cx-note sx-r" style={d(6)}>Continuar con esta propuesta no equivale a un contrato firmado: después te enviaremos el contrato, y el proyecto arranca una vez firmado.</p>
            </>
          ))
        )}

        {(p.canAccept || !!p.acceptedAt || !p.expired || p.preview) && (
          <section id="continuar" className="sx-sec cx-s cx-lt cx-s--b cx-accept-sec pd-noprint">
            <div className="sx-in cx-in cx-in--accept">
              <div className="cx-accept-wrap sx-r" style={d(1)}>
                <AcceptBox
                  slug={p.slug}
                  agencyName={p.agencyName}
                  expired={p.expired}
                  acceptedBy={p.acceptedBy}
                  acceptedAt={p.acceptedAt}
                  acceptedLabel={acceptedLabel}
                  previewOnly={!p.canAccept}
                />
              </div>
              {(p.bookingUrl && !p.acceptedAt) || contactBlock ? (
                <div className="cx-call sx-r" style={d(3)}>
                  {p.bookingUrl && !p.acceptedAt && (
                    <a href={p.bookingUrl} target="_blank" rel="noopener noreferrer" className="sx-btn">
                      ¿Dudas? Agenda una llamada
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                    </a>
                  )}
                  {contactBlock}
                </div>
              ) : null}
            </div>
          </section>
        )}

        <footer className="cx-foot cx-lt">
          <span>{p.agencyName}</span>
          <span>Propuesta para {forWhom}{p.issuedAt ? ` · ${longDate(p.issuedAt)}` : ''}</span>
        </footer>
      </ScrollShell>
    </SelectionProvider>
  )
}
