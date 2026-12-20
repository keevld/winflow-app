import type { ReactNode } from 'react'
import CountUp from '../CountUp'
import { LogoMark, Words, d, inline, longDate, pad, splitValue, type Ctx, type Style, type WorldDef } from '../parts'
import { hash32, makeRng, pick } from '@/lib/art'
import './health.css'

// MUNDO SALUD / CLÍNICAS — consultorio luminoso: aqua, menta y blanco, formas orgánicas y esquinas muy redondeadas,
// una muela de trazo suave, destellos y anillos de progreso. Para dentistas, clínicas, bienestar, estética y todo lo que cuida a las personas.

const PALETTES = [
  { dark: '#0b3b43', paper: '#f1fbf9', paper2: '#e1f4f0', acc: '#12a3a0', ink: '#0c2a31', muted: '#4b6a70' }, // aqua
  { dark: '#12402f', paper: '#f2faf5', paper2: '#e1f2e8', acc: '#1f9d6b', ink: '#10291f', muted: '#4e6b5d' }, // menta
  { dark: '#12355c', paper: '#f1f7fc', paper2: '#e0edf7', acc: '#2b8fd6', ink: '#0f2740', muted: '#4c6580' }, // cielo
  { dark: '#2f2a63', paper: '#f5f3fc', paper2: '#e8e4f7', acc: '#6b5bd6', ink: '#1f1b3a', muted: '#5b5779' }, // lavanda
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

/** Muela de trazo suave dentro de una mancha orgánica con anillos. Todo generado. */
function Hero({ seed, cls = '', tooth = true }: { seed: string; cls?: string; tooth?: boolean }) {
  const rnd = makeRng(seed)
  const b1 = blob(rnd, 8, 0.14)
  const b2 = blob(rnd, 7, 0.2)
  const id = 'hl-' + hash32(seed).toString(36)
  const tilt = Math.round((rnd() - 0.5) * 14)
  return (
    <svg className={`hl-hero ${cls}`} viewBox="-120 -120 240 240" aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="var(--hl-blob1)" /><stop offset="1" stopColor="var(--hl-blob2)" /></linearGradient>
      </defs>
      <circle r="112" fill="none" stroke="var(--hl-line)" strokeWidth="1" strokeDasharray="2 7" className="hl-ring" />
      <path d={b2} fill="var(--hl-blob3)" opacity=".55" transform="rotate(24) scale(1.12)" className="hl-b2" />
      <path d={b1} fill={`url(#${id})`} className="hl-b1" />
      <circle r="74" fill="none" stroke="var(--hl-paper)" strokeOpacity=".5" strokeWidth="1.2" />
      {tooth && (
        <g transform={`translate(-52 -58) scale(.52) rotate(${tilt} 100 110)`} className="hl-tooth">
          <path d={TOOTH} fill="var(--hl-paper)" />
          <path d={TOOTH} fill="none" stroke="var(--hl-acc)" strokeWidth="5" strokeLinejoin="round" opacity=".9" />
          <path d="M58 44c-14 6-22 18-22 34" fill="none" stroke="var(--hl-acc)" strokeWidth="5" strokeLinecap="round" opacity=".45" />
        </g>
      )}
      {tooth
        ? <path d="M-34 66Q0 92 34 66" fill="none" stroke="var(--hl-paper)" strokeWidth="4" strokeLinecap="round" opacity=".9" />
        : (
          <g className="hl-tooth" transform={`rotate(${tilt})`}>
            <polygon points="-15,-46 15,-46 15,-15 46,-15 46,15 15,15 15,46 -15,46 -15,15 -46,15 -46,-15 -15,-15" transform="translate(0 -2)" fill="var(--hl-paper)" stroke="var(--hl-acc)" strokeWidth="6" strokeLinejoin="round" />
          </g>
        )}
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
  const flip = makeRng(p.art.seed + ':flip')() < 0.5
  return (
    <header className={`sx-sec sx-cover hl-cover${flip ? ' is-flip' : ''}`}>
      <div className="sx-bg" aria-hidden>
        <i className="hl-wash hl-wash--a" /><i className="hl-wash hl-wash--b" />
      </div>
      <div className="sx-in hl-cover-in">
        <div className="hl-cover-text">
          <div className="hl-top"><LogoMark p={p} surface={pal.paper} /></div>
          <h1 className={`hl-title${forWhom.length > 14 ? ' hl-title--long' : ''}`}><Words text={forWhom} /></h1>
          {p.product && <p className="hl-product sx-r" style={d(6)}>{p.product}</p>}
          <dl className="hl-meta sx-r" style={d(8)}>
            {p.prospectName && <div><dt>Para</dt><dd>{p.prospectName}</dd></div>}
            {p.agencyName && <div><dt>De parte de</dt><dd>{p.agencyName}</dd></div>}
            {p.issuedAt && <div><dt>Fecha</dt><dd>{longDate(p.issuedAt)}</dd></div>}
          </dl>
        </div>
        <div className="hl-cover-art sx-r" style={d(3)}>
          <Hero seed={p.art.seed + ':cover'} tooth={!!p.art.dental} />
          <Sparkle cls="hl-sp hl-sp--a" /><Sparkle cls="hl-sp hl-sp--b" /><Sparkle cls="hl-sp hl-sp--c" />
        </div>
      </div>
      <Wave cls="hl-cover-wave" />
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
          <i className="hl-bgblob" style={{ '--r': `${Math.round(makeRng(seed)() * 60)}deg` } as Style} aria-hidden />
          <div className="sx-in hl-center">
            <Sparkle cls="hl-sparkle--big sx-r" />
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
              <p className="hl-chip hl-chip--soft num"><i aria-hidden />Punto {pad(i)}</p>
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
          <div className="sx-in">
            <p className="hl-chip hl-chip--dark sx-r" style={d(0)}><i aria-hidden />La propuesta en números</p>
            <div className={`hl-rings hl-rings--${s.items.length}`}>
              {s.items.map((m, j) => {
                const v = splitValue(m.value)
                return (
                  <div key={j} className="hl-ring-wrap sx-r" style={d(2 + j * 2)}>
                    <div className="hl-disc">
                      <svg viewBox="-100 -100 200 200" aria-hidden fill="none" strokeLinecap="round">
                        <circle r="88" stroke="var(--hl-line)" strokeWidth="6" />
                        <circle r="88" stroke="var(--hl-acc2)" strokeWidth="6" pathLength={1} strokeDasharray={`${0.58 + j * 0.13} 1`} transform="rotate(-90)" />
                        <circle r="70" stroke="var(--hl-line)" strokeWidth="1" strokeDasharray="1.5 6" className="hl-spin" />
                      </svg>
                      <span className="hl-fig num"><CountUp value={v.num} animate={p.motion === 'dynamic' && !p.isPrint} />{v.unit && <small>{v.unit}</small>}</span>
                    </div>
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
              <Sparkle cls="hl-sparkle--big sx-r" />
              <p className="hl-statement hl-statement--close"><Words text={s.text} /></p>
              <div className="hl-close-row sx-r" style={d(8)}>{c.cta}{c.contact}</div>
            </div>
            <div className="hl-close-art sx-r" style={d(3)}><Hero seed={seed + ':a'} cls="hl-hero--close" tooth={!!p.art.dental} /></div>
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
