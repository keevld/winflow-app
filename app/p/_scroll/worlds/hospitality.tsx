import type { ReactNode } from 'react'
import CountUp from '../CountUp'
import { LogoMark, Words, d, inline, longDate, pad, roman, splitValue, type Ctx, type Style, type WorldDef } from '../parts'
import { hash32, makeRng, pick } from '@/lib/art'
import { sprig } from '@/lib/gfx'
import './hospitality.css'

// MUNDO RESTAURANTES / HOSPITALIDAD — la carta de la casa: crema cálido, serif con itálicas, arcos con azulejo,
// líneas punteadas de menú, platos concentricos y ornamentos de ramita. Para comida, hoteles, eventos y todo lo que se disfruta.

const PALETTES = [
  { dark: '#2b1810', paper: '#f6ecda', paper2: '#efe0c3', acc: '#b8452b', ink: '#2a1a12', muted: '#6e5b4d' }, // terracota
  { dark: '#1f2616', paper: '#f3efdf', paper2: '#e8e2c8', acc: '#a0522d', ink: '#1f2616', muted: '#5e6250' }, // oliva
  { dark: '#2a0e18', paper: '#f7ece4', paper2: '#eddccf', acc: '#8c2f3b', ink: '#2a0e18', muted: '#6d5559' }, // vino
  { dark: '#0f2a33', paper: '#f4efe3', paper2: '#e7e0cf', acc: '#c4572e', ink: '#0f2a33', muted: '#4f636a' }, // mar
]
const MOTIFS = ['star', 'diamond', 'scallop', 'dots'] as const
type Motif = (typeof MOTIFS)[number]

const palette = (seed: string) => pick(makeRng(seed + ':pal'), PALETTES)

function Tile({ id, motif }: { id: string; motif: Motif }) {
  const S = 'var(--hs-tile)'
  return (
    <pattern id={id} width="60" height="60" patternUnits="userSpaceOnUse">
      {motif === 'star' && (<>
        <path d="M30 5 L36 24 L55 30 L36 36 L30 55 L24 36 L5 30 L24 24Z" fill={S} />
        <circle cx="0" cy="0" r="5" fill={S} /><circle cx="60" cy="0" r="5" fill={S} /><circle cx="0" cy="60" r="5" fill={S} /><circle cx="60" cy="60" r="5" fill={S} />
      </>)}
      {motif === 'diamond' && (<>
        <path d="M30 3 L57 30 L30 57 L3 30Z" fill="none" stroke={S} strokeWidth="2" />
        <path d="M30 17 L43 30 L30 43 L17 30Z" fill={S} />
      </>)}
      {motif === 'scallop' && (<g fill="none" stroke={S} strokeWidth="2">
        {[0, 30, 60].map(x => <circle key={'a' + x} cx={x} cy="15" r="15" />)}
        {[15, 45].map(x => <circle key={'b' + x} cx={x} cy="30" r="15" />)}
        {[0, 30, 60].map(x => <circle key={'c' + x} cx={x} cy="45" r="15" />)}
        {[15, 45].map(x => <circle key={'e' + x} cx={x} cy="60" r="15" />)}
      </g>)}
      {motif === 'dots' && (<>
        <circle cx="30" cy="30" r="14" fill="none" stroke={S} strokeWidth="2" />
        <circle cx="30" cy="30" r="5" fill={S} />
        <circle cx="0" cy="0" r="3" fill={S} /><circle cx="60" cy="0" r="3" fill={S} /><circle cx="0" cy="60" r="3" fill={S} /><circle cx="60" cy="60" r="3" fill={S} />
      </>)}
    </pattern>
  )
}

/** Ventana en arco con azulejo y un plato al fondo, todo generado. */
function Arch({ seed, cls = '', plate = true }: { seed: string; cls?: string; plate?: boolean }) {
  const rnd = makeRng(seed)
  const motif = pick(rnd, MOTIFS)
  const id = 'tile-' + hash32(seed).toString(36)
  return (
    <svg className={`hs-arch ${cls}`} viewBox="-14 -14 328 468" aria-hidden>
      <defs>
        <Tile id={id} motif={motif} />
        <clipPath id={id + 'c'}><path d="M0 440V150A150 150 0 0 1 300 150V440Z" /></clipPath>
      </defs>
      <path d="M-8 448V150A158 158 0 0 1 308 150V448" fill="none" stroke="var(--hs-line)" strokeWidth="1.4" />
      <path d="M-14 448V150A164 164 0 0 1 314 150V448" fill="none" stroke="var(--hs-line)" strokeWidth=".8" opacity=".6" />
      <g clipPath={`url(#${id}c)`}>
        <rect width="300" height="440" fill="var(--hs-arch)" />
        <rect width="300" height="440" fill={`url(#${id})`} opacity=".42" />
        <rect width="300" height="440" fill="url(#hs-fade)" />
        {plate && (
          <g transform="translate(150 330)" className="hs-plate">
            <circle r="132" fill="var(--hs-paper)" opacity=".96" />
            <circle r="116" fill="none" stroke="var(--hs-acc)" strokeWidth="1.5" />
            <circle r="98" fill="none" stroke="var(--hs-acc)" strokeWidth=".8" strokeDasharray="2 6" />
            <circle r="66" fill="var(--hs-arch)" opacity=".92" />
            <circle r="52" fill="none" stroke="var(--hs-paper)" strokeWidth="1" />
          </g>
        )}
      </g>
    </svg>
  )
}

function Sprig({ seed, cls = '' }: { seed: string; cls?: string }) {
  const g = sprig(makeRng(seed), 7)
  return (
    <svg className={`hs-sprig ${cls}`} viewBox="-40 -52 80 104" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round">
      <path d={g.stem} />
      {g.leaf.map((l, i) => <path key={i} d={l} fill="currentColor" fillOpacity=".18" />)}
    </svg>
  )
}

const Flourish = ({ cls = '' }: { cls?: string }) => (
  <svg className={`hs-flourish ${cls}`} viewBox="0 0 240 20" aria-hidden fill="none" stroke="currentColor" strokeWidth="1">
    <path d="M0 10H92M148 10H240" /><path d="M120 2l8 8-8 8-8-8z" fill="currentColor" /><circle cx="100" cy="10" r="2" fill="currentColor" /><circle cx="140" cy="10" r="2" fill="currentColor" />
  </svg>
)

function Cover({ c }: { c: Ctx }) {
  const { p, forWhom } = c
  const pal = palette(p.art.seed)
  const flip = makeRng(p.art.seed + ':flip')() < 0.5
  return (
    <header className={`sx-sec sx-cover hs-cover${flip ? ' is-flip' : ''}`}>
      <div className="sx-bg" aria-hidden>
        <svg width="0" height="0"><defs><linearGradient id="hs-fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".28" /></linearGradient></defs></svg>
        <i className="hs-glow" />
      </div>
      <div className="sx-in hs-cover-in">
        <div className="hs-cover-text">
          <div className="hs-top"><LogoMark p={p} surface={pal.dark} /></div>
          <p className="hs-kicker sx-r" style={d(0)}><span aria-hidden>—</span> Propuesta <span aria-hidden>—</span></p>
          <h1 className={`hs-title${forWhom.length > 14 ? ' hs-title--long' : ''}`}><Words text={forWhom} /></h1>
          {p.product && <p className="hs-product sx-r" style={d(6)}>{p.product}</p>}
          <dl className="hs-meta sx-r" style={d(8)}>
            {p.prospectName && <div><dt>Para</dt><dd>{p.prospectName}</dd></div>}
            {p.agencyName && <div><dt>De parte de</dt><dd>{p.agencyName}</dd></div>}
            {p.issuedAt && <div><dt>Fecha</dt><dd>{longDate(p.issuedAt)}</dd></div>}
          </dl>
        </div>
        <div className="hs-cover-art sx-r" style={d(3)}>
          <Arch seed={p.art.seed + ':cover'} />
          <i className="hs-orb hs-orb--a" /><i className="hs-orb hs-orb--b" />
        </div>
      </div>
      <i className="hs-scallop" aria-hidden />
    </header>
  )
}

function Section({ s, i, k, c }: { s: Parameters<WorldDef['Section']>[0]['s']; i: number; k: number; c: Ctx }): ReactNode {
  const { p } = c
  const seed = p.art.seed + ':s' + i
  const tone = i % 2 ? 'hs-paper' : 'hs-paper2'
  switch (s.kind) {
    case 'statement': {
      const near = [c.kinds[i - 2], c.kinds[i]]
      const dark = k > 0 && !near.includes('metrics') && !near.includes('closing')
      return (
        <section className={`sx-sec hs-sec ${dark ? 'hs-dark' : tone}`}>
          <div className="sx-in hs-center">
            <Sprig seed={seed} cls="hs-sprig--top sx-r" />
            <p className={`hs-statement${s.text.length > 170 ? ' is-long' : ''}`}><Words text={s.text} /></p>
            <Flourish cls="sx-r" />
          </div>
        </section>
      )
    }
    case 'text':
      return (
        <section className={`sx-sec hs-sec ${tone}`}>
          <div className="sx-in">
            <article className="hs-page sx-r" style={d(0)}>
              <p className="hs-no num">N.º {pad(i)}</p>
              {s.headline && <h2 className={`hs-h${s.headline.length > 100 ? ' is-long' : ''}`}><Words text={s.headline} /></h2>}
              <Flourish />
              <div className="hs-body"><p>{inline(s.body)}</p></div>
            </article>
          </div>
        </section>
      )
    case 'duo':
      return (
        <section className={`sx-sec hs-sec ${tone}`}>
          <div className="sx-in hs-duo">
            {s.items.map((it, j) => (
              <article key={j} className="hs-dishcol sx-r" style={d(j * 3)}>
                <h3 className="hs-dish"><span>{inline(it.headline || it.body)}</span><i aria-hidden /><b className="num">{roman(j + 1)}</b></h3>
                {it.headline && it.body && <p className="hs-note">{inline(it.body)}</p>}
              </article>
            ))}
          </div>
        </section>
      )
    case 'cards':
      return (
        <section className={`sx-sec hs-sec ${tone}`}>
          <div className="sx-in hs-cards">
            <div className="hs-cards-art sx-r" style={d(0)}><Arch seed={seed} plate={false} cls="hs-arch--sm" /></div>
            <div className="hs-cards-main">
              {s.heading && <h2 className="hs-h hs-h--sm"><Words text={s.heading} /></h2>}
              <ol className="hs-menu">
                {s.items.map((it, j) => {
                  const title = it.title || it.body.split(/(?<=[.!?])\s/)[0]
                  const body = it.title ? it.body : it.body.split(/(?<=[.!?])\s/).slice(1).join(' ')
                  return (
                    <li key={j} className="hs-item sx-r" style={d(2 + j * 2)}>
                      <h3 className="hs-dish"><span>{inline(title)}</span><i aria-hidden /><b className="num">{pad(j + 1)}</b></h3>
                      {body && <p className="hs-note">{inline(body)}</p>}
                    </li>
                  )
                })}
              </ol>
            </div>
          </div>
        </section>
      )
    case 'metrics':
      return (
        <section className="sx-sec hs-sec hs-dark hs-metrics">
          <div className="sx-in">
            <p className="hs-kicker sx-r" style={d(0)}><span aria-hidden>—</span> La propuesta en números <span aria-hidden>—</span></p>
            <div className={`hs-plates hs-plates--${s.items.length}`}>
              {s.items.map((m, j) => {
                const v = splitValue(m.value)
                return (
                  <div key={j} className="hs-plate-wrap sx-r" style={d(2 + j * 2)}>
                    <div className="hs-disc">
                      <svg viewBox="-100 -100 200 200" aria-hidden fill="none">
                        <circle r="98" stroke="var(--hs-line)" strokeWidth="1" />
                        <circle r="90" stroke="var(--hs-acc2)" strokeWidth="1.2" strokeDasharray="1.5 5" className="hs-spin" />
                        <circle r="78" stroke="var(--hs-line)" strokeWidth=".7" />
                      </svg>
                      <span className="hs-fig num"><CountUp value={v.num} animate={p.motion === 'dynamic' && !p.isPrint} />{v.unit && <small>{v.unit}</small>}</span>
                    </div>
                    <p className="hs-fig-l">{m.label}</p>
                  </div>
                )
              })}
            </div>
          </div>
        </section>
      )
    case 'closing':
      return (
        <section className="sx-sec hs-sec hs-dark hs-closing">
          <div className="sx-in hs-close">
            <div className="hs-close-text">
              <Sprig seed={seed} cls="hs-sprig--left sx-r" />
              <p className="hs-statement hs-statement--close"><Words text={s.text} /></p>
              <div className="hs-close-row sx-r" style={d(8)}>{c.cta}{c.contact}</div>
            </div>
            <div className="hs-close-art sx-r" style={d(3)}><Arch seed={seed + ':a'} cls="hs-arch--close" /></div>
          </div>
          <footer className="hs-foot"><span>{p.agencyName}</span>{p.issuedAt && <span>{longDate(p.issuedAt)}</span>}</footer>
        </section>
      )
  }
}

function vars(seed: string): Style {
  const pal = palette(seed)
  return {
    '--hs-dark': pal.dark, '--hs-paper': pal.paper, '--hs-paper2': pal.paper2, '--hs-acc': pal.acc, '--hs-ink': pal.ink, '--hs-muted': pal.muted,
  } as Style
}

export const hospitality: WorldDef = { vars, Cover, Section: props => Section(props) }
