import type { ReactNode } from 'react'
import CountUp from '../CountUp'
import { LogoMark, RingText, Words, d, inline, pad, splitValue, type Ctx, type Style, type WorldDef } from '../parts'
import { makeRng, pick } from '@/lib/art'
import { starburst } from '@/lib/gfx'
import { onColor } from '@/lib/color'
import './retail.css'

// MUNDO CALZADO / MODA — drop de temporada: color a bloques, tipografía condensada enorme, stickers, etiquetas de precio,
// costuras y suela. Pensado para retail, moda, consumo y marcas con actitud.

const POPS = [
  { a: '#ffd23f', b: '#ff4d2e' }, // amarillo + rojo
  { a: '#b6ff3b', b: '#7a3cff' }, // lima + violeta
  { a: '#ff8fb1', b: '#1f3bff' }, // rosa + azul
  { a: '#6ef2d0', b: '#ff5a1f' }, // menta + naranja
]

const dist = (x: string, y: string) => {
  const v = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))
  const A = v(x), B = v(y)
  return Math.abs(A[0] - B[0]) + Math.abs(A[1] - B[1]) + Math.abs(A[2] - B[2])
}

/** Paleta de stickers según la semilla, evitando que se parezca demasiado al color de marca. */
function pop(seed: string, brand: string) {
  const rnd = makeRng(seed + ':pop')
  const start = Math.floor(rnd() * POPS.length)
  for (let i = 0; i < POPS.length; i++) {
    const p = POPS[(start + i) % POPS.length]
    if (dist(p.a, brand) > 150 && dist(p.b, brand) > 150) return p
  }
  return POPS[start]
}

function Burst({ n, o, i, cls, fill }: { n: number; o: number; i: number; cls?: string; fill?: string }) {
  const s = o * 1.04
  return (
    <svg className={cls} viewBox={`${-s} ${-s} ${2 * s} ${2 * s}`} aria-hidden>
      <polygon points={starburst(n, o, i)} fill={fill ?? 'currentColor'} stroke="var(--r-ink)" strokeWidth={o * 0.028} strokeLinejoin="round" />
    </svg>
  )
}

function Marquee({ items, cls = '' }: { items: string[]; cls?: string }) {
  const row = items.filter(Boolean)
  const seq = Array.from({ length: 4 }, () => row).flat()
  return (
    <div className={`rt-marq ${cls}`} aria-hidden>
      <div className="rt-track">
        {[0, 1].map(k => (
          <div key={k} className="rt-run">
            {seq.map((t, i) => <span key={i}>{t}<b>✦</b></span>)}
          </div>
        ))}
      </div>
    </div>
  )
}

const Tread = ({ cls = '' }: { cls?: string }) => <i className={`rt-tread ${cls}`} aria-hidden />

function Cover({ c }: { c: Ctx }) {
  const { p, forWhom } = c
  const rnd = makeRng(p.art.seed + ':cv')
  const nb = 14 + Math.floor(rnd() * 8)
  const words = forWhom.trim().split(/\s+/)
  const mirror = rnd() < 0.5
  const stickerText = `PROPUESTA ★ ${(p.agencyName || '').toUpperCase()} ★ `
  let ring = stickerText
  while (ring.length < 40) ring += stickerText
  return (
    <header className={`sx-sec sx-cover rt-cover${mirror ? ' is-mirror' : ''}`}>
      <div className="sx-bg" aria-hidden>
        <Burst n={nb} o={100} i={84} cls="rt-burst rt-burst--xl" fill="var(--r-a)" />
        <Tread cls="rt-tread--cover" />
      </div>
      <div className="sx-in rt-cover-in">
        <div className="rt-top">
          <LogoMark p={p} surface={p.color} />
          <span className="rt-chip sx-r" style={d(0)}>Propuesta para {c.first || forWhom}</span>
        </div>
        <h1 className={`rt-title${forWhom.length > 12 ? ' rt-title--long' : forWhom.length <= 8 && words.length === 1 ? ' rt-title--short' : ''}`}>
          {words.map((w, j) => <span key={j} className="rt-line"><Words text={w} start={j * 3} /></span>)}
        </h1>
        {p.product && <p className="rt-product sx-r" style={d(6)}>{p.product}</p>}
        <svg className="rt-sticker sx-r" style={d(5)} viewBox="-100 -100 200 200" aria-hidden>
          <polygon points={starburst(16, 96, 82)} fill="var(--r-b)" stroke="var(--r-ink)" strokeWidth="3" strokeLinejoin="round" />
          <g className="rt-spin"><RingText id="rt-ring" text={ring.slice(0, 44)} r={64} size={13.5} spacing={1} /></g>
          <text x="0" y="14" textAnchor="middle" fontSize="40" fontWeight="800" className="sx-ringtext">★</text>
        </svg>
      </div>
      <Marquee items={[p.product, forWhom, p.agencyName]} cls="rt-marq--cover" />
    </header>
  )
}

function Section({ s, i, k, c }: { s: Parameters<WorldDef['Section']>[0]['s']; i: number; k: number; c: Ctx }): ReactNode {
  const { p } = c
  const pp = pop(p.art.seed, p.color)
  const rnd = makeRng(p.art.seed + ':s' + i)
  const tilt = (n: number) => ({ '--t': `${(((rnd() * 1.6 + 0.8) * n)).toFixed(2)}deg` } as Style)
  const nb = 12 + Math.floor(rnd() * 10)
  switch (s.kind) {
    case 'statement': {
      const brand = k > 0
      return (
        <section className={`sx-sec rt-sec ${brand ? 'rt-brand' : 'rt-ink'}`}>
          <div className="sx-bg" aria-hidden>
            <Burst n={nb} o={100} i={80} cls={`rt-burst rt-burst--bg${brand ? '' : ' is-a'}`} fill={brand ? 'var(--r-a)' : 'var(--brand)'} />
          </div>
          <div className="sx-in rt-state">
            <span className="rt-badge sx-r num" style={d(0)}>
              <Burst n={10} o={60} i={50} fill="var(--r-a)" /><em>{pad(i)}</em>
            </span>
            <p className={`rt-statement${s.text.length > 170 ? ' is-long' : ''}`}><Words text={s.text} /></p>
          </div>
          <Tread cls="rt-tread--foot" />
        </section>
      )
    }
    case 'text':
      return (
        <section className="sx-sec rt-sec rt-paper">
          <div className="sx-in rt-text">
            {s.headline && (
              <h2 className={`rt-tagcard sx-r${s.headline.length > 100 ? ' is-long' : ''}`} style={{ ...d(0), ...tilt(-1) }}>
                <i className="rt-tape rt-tape--l" /><i className="rt-tape rt-tape--r" />
                <span><Words text={s.headline} /></span>
              </h2>
            )}
            <div className="rt-card rt-card--body sx-r" style={{ ...d(3), ...tilt(1) }}>
              <span className="rt-no num">{pad(i)}</span>
              <p>{inline(s.body)}</p>
            </div>
          </div>
        </section>
      )
    case 'duo':
      return (
        <section className="sx-sec rt-sec rt-paper rt-paper--stitch">
          <div className="sx-in rt-duo">
            {s.items.map((it, j) => (
              <article key={j} className={`rt-card rt-card--duo rt-card--${j ? 'b' : 'a'} sx-r`} style={{ ...d(j * 3), ...tilt(j ? 1 : -1) }}>
                <span className="rt-big-no num" aria-hidden>{pad(j + 1)}</span>
                <h3 className="rt-h3">{inline(it.headline || it.body)}</h3>
                {it.headline && it.body && <p>{inline(it.body)}</p>}
              </article>
            ))}
          </div>
        </section>
      )
    case 'cards': {
      const cols = [pp.a, '#ffffff', p.color, pp.b]
      return (
        <section className="sx-sec rt-sec rt-paper">
          <div className="sx-in rt-cards">
            {s.heading && <h2 className="rt-h sx-r" style={d(0)}><Words text={s.heading} /></h2>}
            <ul className={`rt-tags rt-tags--${s.items.length}`}>
              {s.items.map((it, j) => {
                const bg = cols[(j + k) % cols.length]
                const fg = onColor(bg)
                const title = it.title || it.body.split(/(?<=[.!?])\s/)[0]
                const body = it.title ? it.body : it.body.split(/(?<=[.!?])\s/).slice(1).join(' ')
                return (
                  <li key={j} className="rt-tag sx-r" style={{ ...d(2 + j), ...tilt(j % 2 ? 1 : -1), '--bg': bg, '--fg': fg } as Style}>
                    <span className="rt-tag-hole" aria-hidden />
                    <span className="rt-tag-no num">{pad(j + 1)}</span>
                    <h3 className="rt-h3">{inline(title)}</h3>
                    {body && <p>{inline(body)}</p>}
                  </li>
                )
              })}
            </ul>
          </div>
        </section>
      )
    }
    case 'metrics':
      return (
        <section className="sx-sec rt-sec rt-pop rt-metrics">
          <div className="sx-in">
            <p className="rt-chip rt-chip--dark sx-r" style={d(0)}>La propuesta en números</p>
            <div className={`rt-figs rt-figs--${s.items.length}`}>
              {s.items.map((m, j) => {
                const v = splitValue(m.value)
                return (
                  <div key={j} className={`rt-fig sx-r${j % 2 ? ' is-fill' : ''}`} style={{ ...d(2 + j * 2), ...tilt(j % 2 ? 1 : -1) }}>
                    <span className={`rt-fig-v num${m.value.length > 9 ? ' is-long' : ''}`}><CountUp value={v.num} animate={p.motion === 'dynamic' && !p.isPrint} />{v.unit && <small>{v.unit}</small>}</span>
                    <span className="rt-fig-l">{m.label}</span>
                  </div>
                )
              })}
            </div>
          </div>
          <Marquee items={s.items.map(m => m.label)} cls="rt-marq--ink" />
        </section>
      )
    case 'closing':
      return (
        <section className="sx-sec rt-sec rt-sticker-bg rt-closing">
          <div className="sx-bg" aria-hidden>
            <Burst n={nb} o={100} i={80} cls="rt-burst rt-burst--close" fill="var(--r-b)" />
          </div>
          <div className="sx-in rt-close">
            <p className="rt-statement rt-statement--close"><Words text={s.text} /></p>
            <div className="rt-close-row sx-r" style={d(7)}>
              {c.cta}
              {c.contact}
            </div>
          </div>
          <Tread cls="rt-tread--foot" />
        </section>
      )
  }
}

function retailVars(seed: string, brand: string): Style {
  const pp = pop(seed, brand)
  return { '--r-a': pp.a, '--r-b': pp.b, '--r-ink': '#0c0c0e', '--r-paper': '#f4efe6', '--r-a-on': onColor(pp.a), '--r-b-on': onColor(pp.b) } as Style
}

export const retail: WorldDef = { vars: retailVars, Cover, Section: props => Section(props) }
void pick
