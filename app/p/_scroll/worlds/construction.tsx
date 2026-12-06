import type { ReactNode } from 'react'
import CountUp from '../CountUp'
import { LogoMark, Words, d, inline, pad, shortDate, splitValue, type Ctx, type Style, type WorldDef } from '../parts'
import { makeRng, pick } from '@/lib/art'
import { isoScene, skyline } from '@/lib/gfx'
import './construction.css'

// MUNDO CONSTRUCCIÓN / INMOBILIARIO — hoja de plano: cuadrícula de dibujo, volúmenes isométricos a trazo, cotas, grúa,
// franjas de seguridad, cuadro de datos del plano y despiece de materiales. Para obra, arquitectura e inmobiliario.

const PALETTES = [
  { ink: '#16171a', concrete: '#e8e6e1', concrete2: '#dcd9d2', sig: '#ffc400' }, // amarillo seguridad
  { ink: '#111a1f', concrete: '#e7e9e6', concrete2: '#d9dcd8', sig: '#ff6a13' }, // naranja obra
  { ink: '#1a1612', concrete: '#ece7de', concrete2: '#ded8cb', sig: '#d8ff2e' }, // verde alta visibilidad
  { ink: '#101820', concrete: '#e9ecee', concrete2: '#dce0e3', sig: '#ffb000' }, // ámbar
]
const palette = (seed: string) => pick(makeRng(seed + ':pal'), PALETTES)

function Sheet({ i, total }: { i: number; total: number }) {
  return <span className="cn-sheet num" aria-hidden>HOJA {pad(i + 1)} / {pad(total)}</span>
}

function Dim({ x, y0, y1, label }: { x: number; y0: number; y1: number; label: string }) {
  const a = 5
  return (
    <g className="cn-dim" fill="none" strokeWidth=".9">
      <path d={`M${x - 8} ${y0}H${x + 10}M${x - 8} ${y1}H${x + 10}`} opacity=".7" />
      <path pathLength={1} className="sx-draw" d={`M${x} ${y0}V${y1}`} />
      <path d={`M${x - 3} ${y0 + a}L${x} ${y0}L${x + 3} ${y0 + a}M${x - 3} ${y1 - a}L${x} ${y1}L${x + 3} ${y1 - a}`} />
      <circle cx={x + 18} cy={(y0 + y1) / 2} r="9" fill="var(--cn-bg)" />
      <text x={x + 18} y={(y0 + y1) / 2 + 3.6} textAnchor="middle" fontSize="10" fontWeight="700" fill="currentColor" stroke="none" className="cn-mono">{label}</text>
    </g>
  )
}

function Cover({ c }: { c: Ctx }) {
  const { p, forWhom } = c
  const pal = palette(p.art.seed)
  const sc = isoScene(makeRng(p.art.seed + ':iso'))
  const flip = makeRng(p.art.seed + ':flip')() < 0.5
  const vb = `${sc.minX} ${sc.minY} ${sc.width + 40} ${sc.height + 60}`
  return (
    <header className={`sx-sec sx-cover cn-cover${flip ? ' is-flip' : ''}`}>
      <div className="sx-bg cn-grid" aria-hidden />
      <i className="cn-hazard cn-hazard--top" aria-hidden />
      <div className="sx-in cn-cover-in">
        <div className="cn-top">
          <LogoMark p={p} surface={pal.concrete} />
          <span className="cn-chip sx-r" style={d(0)}>Plano de propuesta</span>
        </div>
        <div className="cn-cover-main">
          <h1 className={`cn-title${forWhom.length > 16 ? ' cn-title--long' : ''}`}><Words text={forWhom} /></h1>
          {p.product && <p className="cn-product sx-r" style={d(6)}><b>Proyecto</b>{p.product}</p>}
        </div>
        <svg className="cn-iso" viewBox={vb} aria-hidden fill="none" stroke="var(--brand-ink)" strokeLinejoin="round" strokeLinecap="round">
          <path pathLength={1} className="sx-draw" d={sc.guides} strokeDasharray="3 5" strokeWidth=".9" opacity=".55" style={{ '--d': 8 } as Style} />
          {sc.outlines.map((o, j) => <path key={j} pathLength={1} className="sx-draw" d={o} strokeWidth="1.5" style={{ '--d': j * 0.5 } as Style} />)}
          <path d={sc.fine} strokeWidth=".7" opacity=".55" />
          <path pathLength={1} className="sx-draw" d={sc.crane} stroke="var(--cn-ink)" strokeWidth="1.1" style={{ '--d': 6 } as Style} />
          <g color="var(--cn-ink)" stroke="var(--cn-ink)"><Dim x={sc.dim.x} y0={sc.dim.y0} y1={sc.dim.y1} label="A" /></g>
        </svg>
        <dl className="cn-block sx-r" style={d(9)}>
          <div><dt>Cliente</dt><dd>{forWhom}</dd></div>
          {p.prospectName && <div><dt>Atención</dt><dd>{p.prospectName}</dd></div>}
          {p.agencyName && <div><dt>Preparó</dt><dd>{p.agencyName}</dd></div>}
          {p.issuedAt && <div><dt>Fecha</dt><dd className="num">{shortDate(p.issuedAt)}</dd></div>}
          <div className="cn-block-sheet"><dt>Hoja</dt><dd className="num">01 / {pad(c.total)}</dd></div>
        </dl>
      </div>
      <i className="cn-hazard cn-hazard--bot" aria-hidden />
    </header>
  )
}

function Section({ s, i, k, c }: { s: Parameters<WorldDef['Section']>[0]['s']; i: number; k: number; c: Ctx }): ReactNode {
  const { p } = c
  const seed = p.art.seed + ':s' + i
  const alt = i % 2 ? 'cn-concrete' : 'cn-concrete2'
  switch (s.kind) {
    case 'statement': {
      const near = [c.kinds[i - 2], c.kinds[i]]
      const tone = k === 0 ? 'cn-ink' : near.includes('metrics') ? alt : near.includes('closing') ? 'cn-ink' : 'cn-sig'
      return (
        <section className={`sx-sec cn-sec ${tone}`}>
          <i className="cn-hazard cn-hazard--top" aria-hidden />
          <Sheet i={i} total={c.total} />
          <div className="sx-in cn-state">
            <span className="cn-vert num" aria-hidden>SECCIÓN {pad(i)}</span>
            <p className={`cn-statement${s.text.length > 170 ? ' is-long' : ''}`}><Words text={s.text} /></p>
          </div>
        </section>
      )
    }
    case 'text':
      return (
        <section className={`sx-sec cn-sec cn-grid-bg ${alt}`}>
          <Sheet i={i} total={c.total} />
          <div className={`sx-in cn-text${s.headline ? '' : ' cn-text--nohead'}`}>
            <header className="cn-text-head">
              <span className="cn-bignum num" aria-hidden>{pad(i)}</span>
              {s.headline && <h2 className={`cn-h${s.headline.length > 100 ? ' is-long' : ''}`}><Words text={s.headline} /></h2>}
            </header>
            <div className="cn-note sx-r" style={d(3)}>
              <span className="cn-tag">Nota</span>
              <p>{inline(s.body)}</p>
            </div>
          </div>
        </section>
      )
    case 'duo':
      return (
        <section className={`sx-sec cn-sec cn-grid-bg ${alt}`}>
          <Sheet i={i} total={c.total} />
          <div className="sx-in cn-duo">
            {s.items.map((it, j) => (
              <article key={j} className="cn-panel sx-r" style={d(j * 3)}>
                <i className="cn-corner cn-corner--tl" /><i className="cn-corner cn-corner--br" />
                <span className="cn-code">{String.fromCharCode(65 + j)}</span>
                <h3 className="cn-h3">{inline(it.headline || it.body)}</h3>
                {it.headline && it.body && <p>{inline(it.body)}</p>}
              </article>
            ))}
          </div>
        </section>
      )
    case 'cards':
      return (
        <section className={`sx-sec cn-sec cn-grid-bg ${alt}`}>
          <Sheet i={i} total={c.total} />
          <div className="sx-in cn-cards">
            {s.heading && <h2 className="cn-h cn-h--sm"><Words text={s.heading} /></h2>}
            <div className="cn-bom">
              <div className="cn-bom-head" aria-hidden><span>Cód.</span><span>Concepto</span><span>Detalle</span></div>
              <ol>
                {s.items.map((it, j) => {
                  const title = it.title || it.body.split(/(?<=[.!?])\s/)[0]
                  const body = it.title ? it.body : it.body.split(/(?<=[.!?])\s/).slice(1).join(' ')
                  return (
                    <li key={j} className="cn-row sx-r" style={d(2 + j * 2)}>
                      <span className="cn-row-code num">{String.fromCharCode(65 + (k % 3))}-{pad(j + 1)}</span>
                      <h3 className="cn-h3">{inline(title)}</h3>
                      <p>{body ? inline(body) : ''}</p>
                    </li>
                  )
                })}
              </ol>
            </div>
          </div>
        </section>
      )
    case 'metrics': {
      const sk = skyline(makeRng(seed + ':sky'), 1600, 240)
      return (
        <section className="sx-sec cn-sec cn-ink cn-metrics">
          <Sheet i={i} total={c.total} />
          <div className="sx-bg" aria-hidden>
            <svg className="cn-sky" viewBox="0 0 1600 240" preserveAspectRatio="xMidYMax slice">
              <path d={sk.d} fill="var(--brand-lift)" opacity=".16" />
              <path d={sk.windows} fill="var(--cn-sig)" opacity=".55" />
            </svg>
          </div>
          <div className="sx-in">
            <p className="cn-chip cn-chip--sig sx-r" style={d(0)}>La propuesta en números</p>
            <div className={`cn-figs cn-figs--${s.items.length}`}>
              {s.items.map((m, j) => {
                const v = splitValue(m.value)
                return (
                  <div key={j} className="cn-fig sx-r" style={d(2 + j * 2)}>
                    <span className="cn-fig-v num"><CountUp value={v.num} animate={p.motion === 'dynamic' && !p.isPrint} />{v.unit && <small>{v.unit}</small>}</span>
                    <span className="cn-fig-l">{m.label}</span>
                  </div>
                )
              })}
            </div>
          </div>
        </section>
      )
    }
    case 'closing':
      return (
        <section className="sx-sec cn-sec cn-sig cn-closing">
          <i className="cn-hazard cn-hazard--top" aria-hidden />
          <Sheet i={i} total={c.total} />
          <div className="sx-bg" aria-hidden>{(() => {
            const sc = isoScene(makeRng(seed + ':iso'))
            return (
              <svg className="cn-iso cn-iso--close" viewBox={`${sc.minX} ${sc.minY} ${sc.width + 40} ${sc.height + 60}`} fill="none" stroke="var(--cn-ink)" strokeLinejoin="round" strokeLinecap="round">
                {sc.outlines.map((o, j) => <path key={j} d={o} strokeWidth="1.6" />)}
                <path d={sc.fine} strokeWidth=".8" opacity=".6" /><path d={sc.crane} strokeWidth="1.2" />
              </svg>
            )
          })()}</div>
          <div className="sx-in cn-close">
            <p className="cn-statement cn-statement--close"><Words text={s.text} /></p>
            <div className="cn-close-row sx-r" style={d(8)}>{c.cta}{c.contact}</div>
          </div>
          <i className="cn-hazard cn-hazard--bot" aria-hidden />
        </section>
      )
  }
}

function vars(seed: string): Style {
  const pal = palette(seed)
  return { '--cn-ink': pal.ink, '--cn-concrete': pal.concrete, '--cn-concrete2': pal.concrete2, '--cn-sig': pal.sig } as Style
}

export const construction: WorldDef = { vars, Cover, Section: props => Section(props) }
