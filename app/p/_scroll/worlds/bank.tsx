import type { ReactNode } from 'react'
import CountUp from '../CountUp'
import { LogoMark, RingText, Words, d, inline, longDate, pad, roman, splitValue, type Ctx, type Style, type WorldDef } from '../parts'
import { makeRng, pick } from '@/lib/art'
import { rosette, weave } from '@/lib/gfx'
import './bank.css'

// MUNDO BANCA — carta de banca privada: serif de revista, filetes finos, guilloché de billete, libro mayor y sello.
// Pensado para finanzas, seguros, inversión y todo lo que deba sentirse sólido, sobrio y de largo plazo.

const PALETTES = [
  { dark: '#0d1b2a', dark2: '#14293e', paper: '#f4efe4', paper2: '#ebe4d3', ink: '#13202e', rule: '#cdc3ab', muted: '#5d6572' }, // marino
  { dark: '#0b2420', dark2: '#12352e', paper: '#f2eee2', paper2: '#e8e3d1', ink: '#10231f', rule: '#c9c4aa', muted: '#5b6a64' }, // bosque
  { dark: '#2a0f17', dark2: '#3b1a25', paper: '#f6efe7', paper2: '#ede2d6', ink: '#2a1319', rule: '#d3c1b0', muted: '#6d5a5c' }, // borgoña
  { dark: '#14161a', dark2: '#1f2229', paper: '#f2f0eb', paper2: '#e8e5de', ink: '#16181c', rule: '#cfcac0', muted: '#62656b' }, // grafito
]

function palette(seed: string) {
  return pick(makeRng(seed + ':pal'), PALETTES)
}

function Ros({ seed, layers, pts, cls, delay = 0 }: { seed: string; layers: number; pts: number; cls?: string; delay?: number }) {
  const paths = rosette(makeRng(seed), { layers, pts })
  return (
    <svg className={cls} viewBox="-104 -104 208 208" aria-hidden fill="none" stroke="currentColor" strokeWidth=".2" strokeLinejoin="round">
      {paths.map((p, i) => <path key={i} d={p} pathLength={1} className="sx-draw" style={{ '--d': i * 0.5 + delay, opacity: 0.45 + (i / paths.length) * 0.5 } as Style} />)}
    </svg>
  )
}

function Weave({ seed, w = 1200, h = 64, lines = 9, cls = '' }: { seed: string; w?: number; h?: number; lines?: number; cls?: string }) {
  const paths = weave(makeRng(seed), w, h, lines)
  return (
    <svg className={`bk-weave ${cls}`} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" aria-hidden fill="none" stroke="currentColor" strokeWidth=".7" vectorEffect="non-scaling-stroke">
      {paths.map((p, i) => <path key={i} d={p} pathLength={1} className="sx-draw" style={{ '--d': i * 0.4 } as Style} vectorEffect="non-scaling-stroke" />)}
    </svg>
  )
}

function Cover({ c }: { c: Ctx }) {
  const { p, forWhom } = c
  const pal = palette(p.art.seed)
  const flip = makeRng(p.art.seed + ':flip')() < 0.5
  return (
    <header className={`sx-sec sx-cover bk-cover${flip ? ' is-flip' : ''}`}>
      <div className="sx-bg" aria-hidden>
        <Ros seed={p.art.seed + ':cover'} layers={9} pts={520} cls="bk-ros" />
        <Ros seed={p.art.seed + ':cover2'} layers={4} pts={260} cls="bk-ros bk-ros--s" delay={2} />
        <i className="bk-vig" />
      </div>
      <div className="sx-in bk-cover-in">
        <div className="bk-top">
          <LogoMark p={p} surface={pal.dark} />
          <span className="bk-doctype sx-r" style={d(0)}>Propuesta de servicios</span>
        </div>
        <div className="bk-cover-main">
          <p className="bk-label sx-r" style={d(2)}>Preparada para</p>
          <h1 className={`bk-title${forWhom.length > 14 ? ' bk-title--long' : forWhom.length <= 6 ? ' bk-title--short' : ''}`}><Words text={forWhom} /></h1>
          <span className="bk-rule sx-r" style={d(6)} aria-hidden />
          {p.product && <p className="bk-product sx-r" style={d(7)}>{p.product}</p>}
        </div>
        <dl className="bk-ledger sx-r" style={d(8)}>
          {p.prospectName && <div><dt>Atención</dt><dd>{p.prospectName}{p.prospectTitle ? <small>{p.prospectTitle}</small> : null}</dd></div>}
          {p.agencyName && <div><dt>Preparada por</dt><dd>{p.agencyName}</dd></div>}
          {p.issuedAt && <div><dt>Fecha</dt><dd>{longDate(p.issuedAt)}</dd></div>}
        </dl>
        <span className="bk-scroll" aria-hidden><i /></span>
      </div>
    </header>
  )
}

type SecProps = { s: Parameters<WorldDef['Section']>[0]['s']; i: number; k: number; c: Ctx }

function Side({ i, label }: { i: number; label?: string }) {
  return (
    <aside className="bk-side sx-r" style={d(0)}>
      <span className="bk-numeral" aria-hidden>{roman(i)}</span>
      <span className="bk-tag num">§ {pad(i)}{label ? ` · ${label}` : ''}</span>
    </aside>
  )
}

function Section({ s, i, k, c }: SecProps): ReactNode {
  const { p } = c
  const seed = p.art.seed + ':s' + i
  const alt = i % 2 ? 'bk-paper' : 'bk-paper2'
  switch (s.kind) {
    case 'statement': {
      const near = [c.kinds[i - 2], c.kinds[i]]
      const dark = k > 0 && !near.includes('metrics')
      return (
        <section className={`sx-sec bk-sec ${dark ? 'bk-dark' : alt}`}>
          {dark && <div className="sx-bg" aria-hidden><Ros seed={seed} layers={6} pts={360} cls="bk-ros bk-ros--corner" /></div>}
          <div className="sx-in bk-grid">
            <Side i={i} label={k === 0 ? 'Carta' : undefined} />
            <p className={`bk-statement${s.text.length > 170 ? ' is-long' : ''}`}><Words text={s.text} /></p>
          </div>
          {!dark && <Weave seed={seed} cls="bk-weave--foot" />}
        </section>
      )
    }
    case 'text':
      return (
        <section className={`sx-sec bk-sec ${alt}`}>
          <div className={`sx-in bk-text${s.headline ? '' : ' bk-text--nohead'}`}>
            <header className="bk-text-head">
              <Side i={i} />
              {s.headline && <h2 className={`bk-h${s.headline.length > 100 ? ' is-long' : ''}`}><Words text={s.headline} /></h2>}
            </header>
            <div className={`bk-body sx-r${s.body.length > 520 ? ' bk-cols' : ''}`} style={d(3)}>
              <p>{inline(s.body)}</p>
            </div>
          </div>
        </section>
      )
    case 'duo':
      return (
        <section className={`sx-sec bk-sec ${alt}`}>
          <div className="sx-in bk-duo">
            {s.items.map((it, j) => (
              <article key={j} className="bk-col sx-r" style={d(j * 3)}>
                <span className="bk-numeral bk-numeral--sm" aria-hidden>{roman(j + 1)}</span>
                <h3 className="bk-h3">{inline(it.headline || it.body)}</h3>
                {it.headline && it.body && <p className="bk-p">{inline(it.body)}</p>}
              </article>
            ))}
          </div>
        </section>
      )
    case 'cards':
      return (
        <section className={`sx-sec bk-sec ${alt}`}>
          <div className="sx-in bk-cards">
            <header className="bk-cards-head">
              <Side i={i} />
              {s.heading && <h2 className="bk-h bk-h--sm"><Words text={s.heading} /></h2>}
            </header>
            <ol className="bk-rows">
              {s.items.map((it, j) => (
                <li key={j} className="bk-row sx-r" style={d(2 + j * 2)}>
                  <span className="bk-row-no num">{pad(j + 1)}</span>
                  <h3 className="bk-h3">{it.title ? inline(it.title) : inline(it.body.split(/(?<=[.!?])\s/)[0])}</h3>
                  <p className="bk-p">{it.title ? inline(it.body) : inline(it.body.split(/(?<=[.!?])\s/).slice(1).join(' '))}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )
    case 'metrics':
      return (
        <section className="sx-sec bk-sec bk-dark bk-metrics">
          <div className="sx-bg" aria-hidden><Weave seed={seed} w={1600} h={420} lines={16} cls="bk-weave--bg" /></div>
          <div className="sx-in">
            <p className="bk-label sx-r" style={d(0)}>La propuesta en cifras</p>
            <div className={`bk-figs bk-figs--${s.items.length}`}>
              {s.items.map((m, j) => (
                <div key={j} className="bk-fig sx-r" style={d(2 + j * 2)}>
                  <span className={`bk-fig-v num${m.value.length > 9 ? ' is-long' : ''}`}><CountUp value={splitValue(m.value).num} animate={p.motion === 'dynamic' && !p.isPrint} />{splitValue(m.value).unit && <small>{splitValue(m.value).unit}</small>}</span>
                  <span className="bk-fig-l">{m.label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )
    case 'closing': {
      const ring = `${(c.forWhom || '').toUpperCase()} · ${(p.agencyName || '').toUpperCase()} · `
      let seal = ring
      while (seal.length < 58) seal += ring
      return (
        <section className="sx-sec bk-sec bk-paper bk-closing">
          <Weave seed={seed} cls="bk-weave--top" />
          <div className="sx-in bk-close-grid">
            <div className="bk-close-text">
              <Side i={i} />
              <p className="bk-statement bk-statement--close"><Words text={s.text} /></p>
              <div className="bk-close-row sx-r" style={d(8)}>
                {c.cta}
                {c.contact}
              </div>
            </div>
            <figure className="bk-seal sx-r" style={d(4)} aria-hidden>
              <svg viewBox="-120 -120 240 240">
                <circle r="116" fill="none" stroke="currentColor" strokeWidth=".5" />
                <circle r="84" fill="none" stroke="currentColor" strokeWidth=".5" />
                <g className="bk-seal-ring"><RingText id={`seal-${i}`} text={seal.slice(0, 64)} r={100} size={9.5} spacing={0.6} /></g>
                <g transform="scale(.7)" fill="none" stroke="currentColor" strokeWidth=".24">
                  {rosette(makeRng(seed + ':seal'), { layers: 6, pts: 320 }).map((pp, j) => <path key={j} d={pp} />)}
                </g>
              </svg>
            </figure>
          </div>
          <footer className="bk-foot"><span>{p.agencyName}</span>{p.issuedAt && <span>{longDate(p.issuedAt)}</span>}</footer>
        </section>
      )
    }
  }
}

function bankVars(seed: string): Style {
  const pal = palette(seed)
  return {
    '--b-dark': pal.dark, '--b-dark2': pal.dark2, '--b-paper': pal.paper, '--b-paper2': pal.paper2,
    '--b-ink': pal.ink, '--b-rule': pal.rule, '--b-muted': pal.muted,
  } as Style
}

export const bank: WorldDef = { vars: bankVars, Cover, Section: props => Section(props) }
