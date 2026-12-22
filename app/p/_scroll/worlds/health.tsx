import type { ReactNode } from 'react'
import CountUp from '../CountUp'
import { LogoMark, Words, d, inline, longDate, pad, splitValue, type Ctx, type Style, type WorldDef } from '../parts'
import { hash32, makeRng, pick } from '@/lib/art'
import './health.css'

// MUNDO SALUD / CLÍNICAS — consultorio luminoso: aqua, menta y blanco, formas orgánicas y esquinas muy redondeadas,
// una muela de trazo suave, destellos y anillos de progreso. Para dentistas, clínicas, bienestar, estética y todo lo que cuida a las personas.

const PALETTES = [
  { dark: '#0a3a40', paper: '#f6fafa', paper2: '#e6f0ef', acc: '#0e9a98', ink: '#0b2a2f', muted: '#4a6a6e' }, // quirófano
  { dark: '#0f3d2c', paper: '#f6faf7', paper2: '#e5efe9', acc: '#1a9566', ink: '#0f2a20', muted: '#4c6a5c' }, // verde clínico
  { dark: '#10345a', paper: '#f5f9fc', paper2: '#e3edf5', acc: '#2184c9', ink: '#0e2840', muted: '#4a647d' }, // azul hospital
]
const palette = (seed: string) => pick(makeRng(seed + ':pal'), PALETTES)

const TOOTH = 'M100 22C72 6 30 14 25 62c-3 34 17 54 20 88 3 36 10 62 27 60 17-2 17-46 28-46s11 44 28 46c17 2 24-24 27-60 3-34 23-54 20-88C170 14 128 6 100 22Z'

/** Silueta orgánica cerrada, determinista. Devuelve el trazo en un cuadro de -100…100. */
function blob(rnd: () => number, n = 8, wobble = 0.16): string {
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2
    const r = 88 * (1 - wobble + rnd() * wobble * 2)
    return [Math.cos(a) * r, Math.sin(a) * r] as const
  })
  const f = (v: number) => v.toFixed(1)
  let s = `M${f((pts[0][0] + pts[n - 1][0]) / 2)} ${f((pts[0][1] + pts[n - 1][1]) / 2)}`
  for (let i = 0; i < n; i++) {
    const p = pts[i], q = pts[(i + 1) % n]
    s += `Q${f(p[0])} ${f(p[1])} ${f((p[0] + q[0]) / 2)} ${f((p[1] + q[1]) / 2)}`
  }
  return s + 'Z'
}

const Sparkle = ({ cls = '', style }: { cls?: string; style?: Style }) => (
  <svg className={`hl-sparkle ${cls}`} style={style} viewBox="-12 -12 24 24" aria-hidden>
    <path d="M0-11C1-4 4-1 11 0 4 1 1 4 0 11-1 4-4 1-11 0-4-1-1-4 0-11Z" fill="currentColor" />
  </svg>
)

/** Línea de electrocardiograma que cruza el ancho completo; es la firma de este mundo. */
function Ecg({ cls = '', beats = 3 }: { cls?: string; beats?: number }) {
  let x = 0
  let path = 'M0 60'
  const seg = 1200 / beats
  for (let b = 0; b < beats; b++) {
    path += `H${x + seg * 0.28}c8 0 12-14 20-14s10 14 18 14h14l8 10 16-92 14 110 8-28h${seg * 0.2}c14 0 20-18 36-18s20 18 34 18`
    x += seg
  }
  path += 'H1200'
  return (
    <svg className={`hl-ecg ${cls}`} viewBox="0 -40 1200 200" preserveAspectRatio="none" aria-hidden fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke">
      <path d={path} pathLength={1} className="sx-draw" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

/** Símbolo de trazo fino: muela (dentistas) o cruz (medicina general). */
function Mark({ cls = '', tooth = true }: { seed?: string; cls?: string; tooth?: boolean }) {
  return (
    <svg className={`hl-mark ${cls}`} viewBox="0 0 200 240" aria-hidden fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
      {tooth
        ? <path d={TOOTH} />
        : <polygon points="70,20 130,20 130,90 200,90 200,150 130,150 130,220 70,220 70,150 0,150 0,90 70,90" transform="translate(0 0) scale(.92) translate(8 6)" />}
    </svg>
  )
}

const ICONS = [
  <path key="c" d="M5 12.5l4.5 4.5L19 7.5" />,
  <path key="p" d="M12 5v14M5 12h14" />,
  <path key="h" d="M3 12h4l2.5-6 4 12 2.5-6H21" />,
  <g key="d"><rect x="4" y="5.5" width="16" height="14" rx="3.5" /><path d="M8 3.5v4M16 3.5v4M4 10.5h16" /></g>,
]
const Icon = ({ n }: { n: number }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{ICONS[n % ICONS.length]}</svg>
)

const Wave = ({ cls = '' }: { cls?: string }) => (
  <svg className={`hl-wave ${cls}`} viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden><path d="M0 28C180 60 340 0 560 24S980 62 1180 30 1360 6 1440 24V60H0Z" fill="currentColor" /></svg>
)

function Cover({ c }: { c: Ctx }) {
  const { p, forWhom } = c
  const pal = palette(p.art.seed)
  return (
    <header className="sx-sec sx-cover hl-cover">
      <div className="sx-bg" aria-hidden><Ecg cls="hl-ecg--cover" beats={3} /></div>
      <div className="sx-in hl-cover-in">
        <div className="hl-top"><LogoMark p={p} surface={pal.paper} /></div>
        <div className="hl-cover-main">
          <h1 className={`hl-title${forWhom.length > 14 ? ' hl-title--long' : ''}`}><Words text={forWhom} /></h1>
          {p.product && <p className="hl-product sx-r" style={d(6)}>{p.product}</p>}
        </div>
        <Mark cls="hl-cover-mark sx-r" tooth={!!p.art.dental} />
        <dl className="hl-meta sx-r" style={d(8)}>
          {p.prospectName && <div><dt>Para</dt><dd>{p.prospectName}</dd></div>}
          {p.agencyName && <div><dt>De parte de</dt><dd>{p.agencyName}</dd></div>}
          {p.issuedAt && <div><dt>Fecha</dt><dd>{longDate(p.issuedAt)}</dd></div>}
        </dl>
      </div>
    </header>
  )
}

function Section({ s, i, k, c }: { s: Parameters<WorldDef['Section']>[0]['s']; i: number; k: number; c: Ctx }): ReactNode {
  const { p } = c
  const seed = p.art.seed + ':s' + i
  const tone = i % 2 ? 'hl-paper' : 'hl-paper2'
  switch (s.kind) {
    case 'statement': {
      const near = [c.kinds[i - 2], c.kinds[i]]
      const dark = k > 0 && !near.includes('metrics') && !near.includes('closing')
      return (
        <section className={`sx-sec hl-sec ${dark ? 'hl-dark' : tone}`}>
          <div className="sx-in hl-center">
            <p className={`hl-statement${s.text.length > 170 ? ' is-long' : ''}`}><Words text={s.text} /></p>
          </div>
        </section>
      )
    }
    case 'text':
      return (
        <section className={`sx-sec hl-sec ${tone}`}>
          <div className="sx-in">
            <article className="hl-card hl-page sx-r" style={d(0)}>
                            {s.headline && <h2 className={`hl-h${s.headline.length > 100 ? ' is-long' : ''}`}><Words text={s.headline} /></h2>}
              <div className="hl-body"><p>{inline(s.body)}</p></div>
            </article>
          </div>
        </section>
      )
    case 'duo':
      return (
        <section className={`sx-sec hl-sec ${tone}`}>
          <div className="sx-in hl-duo">
            {s.items.map((it, j) => (
              <article key={j} className="hl-card hl-duo-card sx-r" style={d(j * 3)}>
                <span className="hl-bubble"><Icon n={j} /></span>
                <h3 className="hl-h3">{inline(it.headline || it.body)}</h3>
                {it.headline && it.body && <p className="hl-p">{inline(it.body)}</p>}
              </article>
            ))}
          </div>
        </section>
      )
    case 'cards':
      return (
        <section className={`sx-sec hl-sec ${tone}`}>
          <div className="sx-in">
            {s.heading && <h2 className="hl-h hl-h--sm sx-r"><Words text={s.heading} /></h2>}
            <ol className={`hl-grid hl-grid--${Math.min(s.items.length, 4)}`}>
              {s.items.map((it, j) => {
                const title = (it.title || it.body.split(/(?<=[.!?])\s/)[0]).replace(/[:：]\s*$/, '')
                const raw = it.title ? it.body : it.body.split(/(?<=[.!?])\s/).slice(1).join(' ')
                const body = raw.replace(/^\s*([a-záéíóúñ])/, (_, ch: string) => ch.toUpperCase())
                return (
                  <li key={j} className="hl-card hl-item sx-r" style={d(2 + j * 2)}>
                    <span className="hl-bubble"><Icon n={j} /></span>
                    <h3 className="hl-h3">{inline(title)}</h3>
                    {body && <p className="hl-p">{inline(body)}</p>}
                  </li>
                )
              })}
            </ol>
          </div>
        </section>
      )
    case 'metrics':
      return (
        <section className="sx-sec hl-sec hl-dark hl-metrics">
          <div className="sx-bg" aria-hidden><Ecg cls="hl-ecg--band" beats={4} /></div>
          <div className="sx-in">
            <div className={`hl-vitals hl-vitals--${s.items.length}`}>
              {s.items.map((m, j) => {
                const v = splitValue(m.value)
                return (
                  <div key={j} className="hl-vital sx-r" style={d(2 + j * 2)}>
                    <span className="hl-fig num"><CountUp value={v.num} animate={p.motion === 'dynamic' && !p.isPrint} />{v.unit && <small>{v.unit}</small>}</span>
                    <p className="hl-fig-l">{m.label}</p>
                  </div>
                )
              })}
            </div>
          </div>
        </section>
      )
    case 'closing':
      return (
        <section className="sx-sec hl-sec hl-dark hl-closing">
          <div className="sx-in hl-close">
            <div className="hl-close-text">
              <p className="hl-statement hl-statement--close"><Words text={s.text} /></p>
              <div className="hl-close-row sx-r" style={d(8)}>{c.cta}{c.contact}</div>
            </div>
            <div className="hl-close-art sx-r" style={d(3)}><Mark cls="hl-close-mark" tooth={!!p.art.dental} /></div>
          </div>
          <footer className="hl-foot"><span>{p.agencyName}</span>{p.issuedAt && <span>{longDate(p.issuedAt)}</span>}</footer>
        </section>
      )
  }
}

function vars(seed: string): Style {
  const pal = palette(seed)
  return {
    '--hl-dark': pal.dark, '--hl-paper': pal.paper, '--hl-paper2': pal.paper2, '--hl-acc': pal.acc, '--hl-ink': pal.ink, '--hl-muted': pal.muted,
  } as Style
}

export const health: WorldDef = { vars, surface: seed => palette(seed).paper, Cover, Section: props => Section(props) }
