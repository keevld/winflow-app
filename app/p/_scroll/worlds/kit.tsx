import type { ReactNode } from 'react'
import CountUp from '../CountUp'
import { LogoMark, Words, d, inline, longDate, pad, splitValue, type Ctx, type Style, type WorldDef } from '../parts'
import { makeRng, type World } from '@/lib/art'
import { hyphenateEs } from '@/lib/hyphen-es'
import './kit.css'

// KIT DE MUNDOS — una sola estructura (portada, frase, texto, dúo, tarjetas, cifras, cierre) con variantes de composición,
// que cada mundo viste con su paleta, tipografía, gráficos y detalles (kit-worlds.css y kit-worlds.tsx).
// Así se pueden tener muchos estilos distintos sin repetir el mismo trabajo por cada uno.

type Rnd = () => number

export interface KitCfg {
  id: World
  /** Paleta (colores en hex) según la semilla y el color de marca. */
  pal: (seed: string, brand: string) => Record<string, string>
  /** Color de fondo de la portada (para adaptar el logo). */
  surface: (pal: Record<string, string>, brand: string) => string
  cover: 'left' | 'center' | 'split' | 'bottom' | 'poster'
  coverTone: 'light' | 'dark'
  statement: 'side' | 'center' | 'huge'
  text: 'split' | 'stack'
  cards: 'rows' | 'grid' | 'tiles'
  duo: 'split' | 'cards'
  metrics: 'row' | 'stack' | 'band'
  closeTone: 'light' | 'dark'
  /** Etiqueta numerada de cada sección («01», «§ 01», «KM 03»…). */
  label: (i: number) => string
  /** Corta las palabras largas por sílabas (títulos enormes). */
  hyphen?: boolean
  /** Texto pequeño sobre la portada («Propuesta»). */
  kicker?: string
  /** Gráficos generados; `where` dice en qué lugar se pintan. */
  decor?: (a: { seed: string; rnd: Rnd; where: 'cover' | 'dark' | 'close' | 'band' }) => ReactNode
}

export function makeKitWorld(cfg: KitCfg): WorldDef {
  const tone = (i: number) => (i % 2 ? 'kt-a' : 'kt-b')
  const hy = (t: string) => (cfg.hyphen ? hyphenateEs(t) : t)

  function Cover({ c }: { c: Ctx }) {
    const { p, forWhom } = c
    const pal = cfg.pal(p.art.seed, p.color)
    const dark = cfg.coverTone === 'dark'
    const rnd = makeRng(p.art.seed + ':cover')
    return (
      <header className={`sx-sec sx-cover kt-cover kt-cover--${cfg.cover} ${dark ? 'kt-d' : 'kt-a'}`}>
        <div className="sx-bg" aria-hidden>{cfg.decor?.({ seed: p.art.seed + ':c', rnd, where: 'cover' })}</div>
        <div className="sx-in kt-cover-in">
          <div className="kt-top">
            <LogoMark p={p} surface={cfg.surface(pal, p.color)} />
            {cfg.kicker && <span className="kt-kicker">{cfg.kicker}</span>}
          </div>
          <div className="kt-cover-main">
            <h1 className={`kt-title${forWhom.length > 16 ? ' kt-title--long' : forWhom.length <= 7 ? ' kt-title--short' : ''}`}><Words text={hy(forWhom)} /></h1>
            {p.product && <p className="kt-product sx-r" style={d(6)}>{p.product}</p>}
          </div>
          <dl className="kt-meta sx-r" style={d(8)}>
            {p.prospectName && <div><dt>Para</dt><dd>{p.prospectName}{p.prospectTitle ? <small>{p.prospectTitle}</small> : null}</dd></div>}
            {p.agencyName && <div><dt>De parte de</dt><dd>{p.agencyName}</dd></div>}
            {p.issuedAt && <div><dt>Fecha</dt><dd>{longDate(p.issuedAt)}</dd></div>}
          </dl>
        </div>
      </header>
    )
  }

  const Label = ({ i }: { i: number }) => <span className="kt-label num sx-r" style={d(0)}>{cfg.label(i)}</span>

  function Section({ s, i, k, c }: { s: Parameters<WorldDef['Section']>[0]['s']; i: number; k: number; c: Ctx }): ReactNode {
    const { p } = c
    const seed = p.art.seed + ':s' + i
    const rnd = makeRng(seed)
    switch (s.kind) {
      case 'statement': {
        const near = [c.kinds[i - 2], c.kinds[i]]
        const dark = k > 0 && !near.includes('metrics')
        return (
          <section className={`sx-sec kt-sec ${dark ? 'kt-d' : tone(i)}`}>
            {dark && <div className="sx-bg" aria-hidden>{cfg.decor?.({ seed, rnd, where: 'dark' })}</div>}
            <div className={`sx-in kt-st kt-st--${cfg.statement}`}>
              <Label i={i} />
              <p className={`kt-statement${s.text.length > 170 ? ' is-long' : ''}`}><Words text={s.text} /></p>
            </div>
          </section>
        )
      }
      case 'text':
        return (
          <section className={`sx-sec kt-sec ${tone(i)}`}>
            <div className={`sx-in kt-text kt-text--${cfg.text}${s.headline ? '' : ' kt-text--nohead'}`}>
              <header className="kt-text-head">
                <Label i={i} />
                {s.headline && <h2 className={`kt-h${s.headline.length > 100 ? ' is-long' : ''}`}><Words text={hy(s.headline)} /></h2>}
              </header>
              <div className="kt-body sx-r" style={d(3)}><p>{inline(s.body)}</p></div>
            </div>
          </section>
        )
      case 'duo':
        return (
          <section className={`sx-sec kt-sec ${tone(i)}`}>
            <div className={`sx-in kt-duo kt-duo--${cfg.duo}`}>
              {s.items.map((it, j) => (
                <article key={j} className="kt-col sx-r" style={d(j * 3)}>
                  <span className="kt-num num">{pad(j + 1)}</span>
                  <h3 className="kt-h3">{inline(it.headline || it.body)}</h3>
                  {it.headline && it.body && <p className="kt-p">{inline(it.body)}</p>}
                </article>
              ))}
            </div>
          </section>
        )
      case 'cards':
        return (
          <section className={`sx-sec kt-sec ${tone(i)}`}>
            <div className={`sx-in kt-cards kt-cards--${cfg.cards}`}>
              <header className="kt-cards-head">
                <Label i={i} />
                {s.heading && <h2 className="kt-h kt-h--sm"><Words text={hy(s.heading)} /></h2>}
              </header>
              <ol className="kt-list">
                {s.items.map((it, j) => (
                  <li key={j} className="kt-item sx-r" style={d(2 + j * 2)}>
                    <span className="kt-num num">{pad(j + 1)}</span>
                    <h3 className="kt-h3">{it.title ? inline(it.title) : inline(it.body.split(/(?<=[.!?])\s/)[0])}</h3>
                    <p className="kt-p">{it.title ? inline(it.body) : inline(it.body.split(/(?<=[.!?])\s/).slice(1).join(' '))}</p>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        )
      case 'metrics':
        return (
          <section className="sx-sec kt-sec kt-d kt-metrics">
            <div className="sx-bg" aria-hidden>{cfg.decor?.({ seed, rnd, where: 'band' })}</div>
            <div className="sx-in">
              <p className="kt-label num sx-r" style={d(0)}>La propuesta en cifras</p>
              <div className={`kt-figs kt-figs--${cfg.metrics} kt-figs--n${s.items.length}`}>
                {s.items.map((m, j) => {
                  const v = splitValue(m.value)
                  return (
                    <div key={j} className="kt-fig sx-r" style={d(2 + j * 2)}>
                      <span className={`kt-fig-v num${m.value.length > 9 ? ' is-long' : ''}`}><CountUp value={v.num} animate={p.motion === 'dynamic' && !p.isPrint} />{v.unit && <small>{v.unit}</small>}</span>
                      <span className="kt-fig-l">{m.label}</span>
                    </div>
                  )
                })}
              </div>
            </div>
          </section>
        )
      case 'closing':
        return (
          <section className={`sx-sec kt-sec kt-closing ${cfg.closeTone === 'dark' ? 'kt-d' : 'kt-a'}`}>
            <div className="sx-bg" aria-hidden>{cfg.decor?.({ seed, rnd, where: 'close' })}</div>
            <div className="sx-in kt-close">
              <Label i={i} />
              <p className="kt-statement kt-statement--close"><Words text={s.text} /></p>
              <div className="kt-close-row sx-r" style={d(8)}>{c.cta}{c.contact}</div>
            </div>
            <footer className="kt-foot"><span>{p.agencyName}</span>{p.issuedAt && <span>{longDate(p.issuedAt)}</span>}</footer>
          </section>
        )
    }
  }

  return {
    root: 'kt',
    vars: (seed, brand) => cfg.pal(seed, brand) as Style,
    surface: (seed, brand) => cfg.surface(cfg.pal(seed, brand), brand),
    Cover,
    Section: props => Section(props),
  }
}
