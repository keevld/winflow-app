import { makeKitWorld, type KitCfg } from './kit'
import { makeRng, pick, type World } from '@/lib/art'
import { starburst } from '@/lib/gfx'
import { pad, type Style, type WorldDef } from '../parts'
import './kit-worlds.css'

// Los 12 mundos nuevos: 7 de sector (tecnología, educación, despachos, movilidad, belleza, industria, campo y energía)
// y 5 neutros (minimalista, corporativo, aurora, geométrico, manifiesto) para cualquier sector.

type Rnd = () => number
type Pal = Record<string, string>
const r1 = (n: number) => Math.round(n * 10) / 10

/** Paleta: bg, bg2 (claros), dark, ink, muted, rule, card, y el texto sobre oscuro. */
const P = (bg: string, bg2: string, dark: string, ink: string, muted: string, rule: string, card = '#ffffff', ond = bg, extra: Pal = {}): Pal => ({
  '--k-bg': bg, '--k-bg2': bg2, '--k-dark': dark, '--k-ink': ink, '--k-muted': muted, '--k-rule': rule, '--k-card': card,
  '--k-ond': ond, '--k-ondm': `color-mix(in srgb, ${ond} 66%, transparent)`, '--k-ondr': `color-mix(in srgb, ${ond} 24%, transparent)`, ...extra,
})
const choose = (seed: string, list: Pal[]): Pal => pick(makeRng(seed + ':pal'), list)

// ── Gráficos generados ──────────────────────────────────────────

/** Pistas de circuito: líneas rectas con quiebres a 45° y nodos. */
function Circuit({ rnd, cls = '' }: { rnd: Rnd; cls?: string }) {
  const paths: string[] = []
  const nodes: [number, number][] = []
  for (let i = 0; i < 16; i++) {
    let x = Math.round(rnd() * 30) * 40
    let y = Math.round(rnd() * 20) * 40
    let s = `M${x} ${y}`
    for (let k = 0; k < 3 + Math.floor(rnd() * 3); k++) {
      const horiz = k % 2 === 0
      const len = (2 + Math.floor(rnd() * 5)) * 40 * (rnd() < 0.5 ? -1 : 1)
      if (horiz) x += len; else y += len
      s += `L${x} ${y}`
      if (rnd() < 0.3) { x += 40 * Math.sign(len || 1); y += 40; s += `L${x} ${y}` }
    }
    paths.push(s)
    nodes.push([x, y])
  }
  return (
    <svg className={`kd-circuit ${cls}`} viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.4">
      {paths.map((p, i) => <path key={i} d={p} pathLength={1} className="sx-draw" style={{ '--d': i * 0.35 } as Style} />)}
      {nodes.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="5" fill="var(--k-dark)" />)}
    </svg>
  )
}

/** Curvas de nivel de un mapa topográfico. */
function Contours({ rnd, cls = '' }: { rnd: Rnd; cls?: string }) {
  const out: string[] = []
  for (let c = 0; c < 2; c++) {
    const cx = 200 + rnd() * 800, cy = 150 + rnd() * 500
    const f1 = rnd() * 6.28, f2 = rnd() * 6.28, a1 = 0.1 + rnd() * 0.12, a2 = 0.05 + rnd() * 0.08
    for (let k = 1; k <= 13; k++) {
      const R = k * 38
      let s = ''
      for (let i = 0; i <= 72; i++) {
        const t = (i / 72) * Math.PI * 2
        const rad = R * (1 + a1 * Math.sin(2 * t + f1) + a2 * Math.sin(3 * t + f2) + 0.04 * Math.sin(5 * t + c))
        s += `${i ? 'L' : 'M'}${r1(cx + Math.cos(t) * rad * 1.25)} ${r1(cy + Math.sin(t) * rad)}`
      }
      out.push(s + 'Z')
    }
  }
  return (
    <svg className={`kd-contours ${cls}`} viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.1">
      {out.map((p, i) => <path key={i} d={p} />)}
    </svg>
  )
}

/** Garabatos de cuaderno: estrella, subrayado ondulado, espiral y flecha. */
function Doodles({ rnd }: { rnd: Rnd }) {
  const spots = [[6, 14], [80, 10], [8, 74], [84, 70]].map(([x, y]) => ({ x: x + rnd() * 6, y: y + rnd() * 6, r: Math.round((rnd() - 0.5) * 40) }))
  const shapes = [
    <path key="s" d="M50 6l11 30 31 2-24 20 8 31-26-18-26 18 8-31L8 38l31-2z" />,
    <path key="w" d="M6 50c14-24 22 24 36 0s22 24 36 0 22 24 36 0" />,
    <path key="p" d="M60 60c0-8 10-8 10 0s-14 10-14 0 18-18 24-4-6 28-28 22-30-26-14-44 50-10 58 20" />,
    <path key="a" d="M8 70c30-4 60-20 80-48M88 22l-22 2M88 22l-4 22" />,
  ]
  return (
    <>
      {spots.map((s, i) => (
        <svg key={i} className="kd-doodle" viewBox="0 0 120 100" aria-hidden fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" style={{ left: `${s.x}%`, top: `${s.y}%`, transform: `rotate(${s.r}deg)` }}>
          {shapes[i % shapes.length]}
        </svg>
      ))}
    </>
  )
}

/** Óvalos concéntricos con arco: boutique. */
function Ovals({ rnd, cls = '' }: { rnd: Rnd; cls?: string }) {
  const tilt = Math.round((rnd() - 0.5) * 16)
  return (
    <svg className={`kd-ovals ${cls}`} viewBox="-200 -260 400 520" aria-hidden fill="none" stroke="currentColor" strokeWidth=".8">
      <g transform={`rotate(${tilt})`}>
        {Array.from({ length: 9 }, (_, i) => <ellipse key={i} rx={40 + i * 17} ry={70 + i * 24} className="sx-draw" pathLength={1} style={{ '--d': i * 0.3 } as Style} />)}
      </g>
    </svg>
  )
}

/** Engranes de ficha técnica. */
function Gears({ rnd, cls = '' }: { rnd: Rnd; cls?: string }) {
  const rot = Math.round(rnd() * 20)
  return (
    <svg className={`kd-gears ${cls}`} viewBox="-120 -120 360 240" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.4">
      <g className="kd-gear-a"><path d={starburst(18, 100, 86, rot)} /><circle r="58" /><circle r="14" /><circle r="30" strokeDasharray="3 6" /></g>
      <g transform="translate(168 44)" className="kd-gear-b"><path d={starburst(12, 64, 53, rot + 7)} /><circle r="34" /><circle r="9" /></g>
    </svg>
  )
}

/** Composición geométrica a la Bauhaus. */
function Shapes({ rnd, cls = '' }: { rnd: Rnd; cls?: string }) {
  const cells = Array.from({ length: 9 }, (_, i) => i).sort(() => rnd() - 0.5).slice(0, 6)
  const cols = ['var(--k-p1)', 'var(--k-p2)', 'var(--k-p3)', 'var(--brand)', 'var(--k-ink)', 'var(--k-p1)']
  const order = ['circle', 'half', 'quarter', 'tri', 'square', 'ring'].sort(() => rnd() - 0.5)
  return (
    <svg className={`kd-shapes ${cls}`} viewBox="0 0 360 360" aria-hidden>
      {cells.map((c, i) => {
        const x = (c % 3) * 120, y = Math.floor(c / 3) * 120
        const f = cols[i]
        const rot = Math.floor(rnd() * 4) * 90
        const k = order[i]
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            {k === 'circle' && <circle cx="60" cy="60" r="56" fill={f} />}
            {k === 'half' && <path d="M4 60a56 56 0 0 1 112 0z" fill={f} transform={`rotate(${rot} 60 60)`} />}
            {k === 'quarter' && <path d="M4 116V4a112 112 0 0 1 112 112z" fill={f} transform={`rotate(${rot} 60 60)`} />}
            {k === 'tri' && <path d="M60 6l56 108H4z" fill={f} transform={`rotate(${rot} 60 60)`} />}
            {k === 'square' && <rect x="8" y="8" width="104" height="104" fill={f} />}
            {k === 'ring' && <circle cx="60" cy="60" r="44" fill="none" stroke={f} strokeWidth="24" />}
          </g>
        )
      })}
    </svg>
  )
}

/** Líneas de velocidad. */
function Speed({ rnd, cls = '' }: { rnd: Rnd; cls?: string }) {
  const lines = Array.from({ length: 22 }, () => ({ y: Math.round(rnd() * 780), x: Math.round(rnd() * 700), w: 120 + Math.round(rnd() * 420), s: 1 + rnd() * 3 }))
  return (
    <svg className={`kd-speed ${cls}`} viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" aria-hidden stroke="currentColor" strokeLinecap="round">
      {lines.map((l, i) => <line key={i} x1={l.x} y1={l.y} x2={l.x + l.w} y2={l.y} strokeWidth={l.s} />)}
    </svg>
  )
}

const Aurora = () => <><i className="kd-blob kd-blob--1" /><i className="kd-blob kd-blob--2" /><i className="kd-blob kd-blob--3" /><i className="kd-grain" /></>

// ── Configuración de cada mundo ─────────────────────────────────

const TECH: KitCfg = {
  id: 'tech',
  pal: s => choose(s, [
    P('#eef1f5', '#e1e6ed', '#0b1220', '#0c1322', '#566074', '#c9d0dc', '#ffffff', '#e8eeff'),
    P('#edf2f0', '#e0e8e5', '#08140f', '#0b1a15', '#566660', '#c8d3ce', '#ffffff', '#e6fff3'),
    P('#f1f1ef', '#e5e5e2', '#101114', '#131418', '#5f6068', '#d0d0cc', '#ffffff', '#eeeeee'),
  ]),
  surface: pal => pal['--k-dark'],
  cover: 'left', coverTone: 'dark', statement: 'huge', text: 'split', cards: 'grid', duo: 'cards', metrics: 'band', closeTone: 'dark',
  label: i => `// ${pad(i)}`, kicker: '> propuesta',
  decor: ({ rnd, where }) => where === 'cover' ? <><i className="kd-dots" /><Circuit rnd={rnd} cls="kd-sparse" /></> : where === 'band' ? <i className="kd-dots" /> : <><i className="kd-dots" /><Circuit rnd={rnd} cls="kd-faint kd-sparse" /></>,
}

const EDUCATION: KitCfg = {
  id: 'education',
  pal: s => choose(s, [
    P('#dcefff', '#fff0b3', '#1c2a5a', '#1c2a5a', '#4a5a8c', '#b3d2f0', '#ffffff', '#e8f4ff'),
    P('#dff4e6', '#ffe5c7', '#173a2e', '#173a2e', '#4d6b5a', '#b4dcc1', '#ffffff', '#e9f8ee'),
    P('#eee3ff', '#ffdfe8', '#3a1d4a', '#3a1d4a', '#725286', '#d4c0f0', '#ffffff', '#f6eeff'),
  ]),
  surface: pal => pal['--k-bg'],
  cover: 'center', coverTone: 'light', statement: 'center', text: 'stack', cards: 'tiles', duo: 'cards', metrics: 'band', closeTone: 'light',
  label: i => `Lección ${pad(i)}`, kicker: 'Propuesta',
  decor: ({ rnd, where }) => where === 'band' ? <i className="kd-graph" /> : <><i className="kd-graph" /><Doodles rnd={rnd} /></>,
}

const PROFESSIONAL: KitCfg = {
  id: 'professional',
  pal: s => choose(s, [
    P('#ffffff', '#edf0f5', '#0f2038', '#0f2038', '#566377', '#ccd4df', '#ffffff', '#ffffff', { '--k-gold': '#a88c52' }),
    P('#ffffff', '#ecf1ee', '#10281f', '#10281f', '#58695f', '#c9d6cd', '#ffffff', '#ffffff', { '--k-gold': '#a88c52' }),
    P('#ffffff', '#eeeef1', '#1b1d22', '#1b1d22', '#5d6068', '#d0d1d7', '#ffffff', '#ffffff', { '--k-gold': '#a88c52' }),
  ]),
  surface: pal => pal['--k-dark'],
  cover: 'bottom', coverTone: 'dark', statement: 'side', text: 'split', cards: 'rows', duo: 'split', metrics: 'row', closeTone: 'light',
  label: i => `${i}.0`, kicker: 'Propuesta de servicios',
  decor: ({ where }) => where === 'cover' ? <i className="kd-frame" /> : null,
}

const MOBILITY: KitCfg = {
  id: 'mobility',
  pal: s => choose(s, [
    P('#e1e4e7', '#d1d6db', '#131517', '#131517', '#555b61', '#b4bbc1', '#f6f7f8', '#e1e4e7', { '--k-signal': '#ffd400' }),
    P('#dde6ed', '#cbd7e1', '#0c1a24', '#0c1a24', '#4f6370', '#b0c0cc', '#f5f9fb', '#dde6ed', { '--k-signal': '#ff8a00' }),
    P('#e2e5e0', '#d2d6cf', '#14171a', '#14171a', '#585e59', '#b8bdb6', '#f7f8f6', '#e2e5e0', { '--k-signal': '#e8ff3a' }),
  ]),
  surface: pal => pal['--k-dark'],
  cover: 'bottom', coverTone: 'dark', statement: 'huge', text: 'split', cards: 'tiles', duo: 'split', metrics: 'stack', closeTone: 'dark',
  label: i => `KM ${pad(i)}`, kicker: 'Ruta de propuesta',
  decor: ({ rnd, where }) => where === 'cover' ? <><Speed rnd={rnd} /><i className="kd-road" /></> : where === 'band' ? <Speed rnd={rnd} cls="kd-faint" /> : <><Speed rnd={rnd} cls="kd-faint" /><i className="kd-road kd-road--low" /></>,
}

const BEAUTY: KitCfg = {
  id: 'beauty',
  pal: s => choose(s, [
    P('#faf3ee', '#f2e6de', '#2a1c1a', '#2a1c1a', '#7a655d', '#e0cdbf', '#fffaf6', '#faf3ee', { '--k-gold': '#b98a5e' }),
    P('#f1f4ec', '#e3e9da', '#1d2a23', '#1d2a23', '#637165', '#cfd8c3', '#fbfcf8', '#f1f4ec', { '--k-gold': '#a38a55' }),
    P('#f6efee', '#ecdfdd', '#262122', '#262122', '#76686a', '#dccbc9', '#fcf8f7', '#f6efee', { '--k-gold': '#b08a78' }),
  ]),
  surface: pal => pal['--k-bg'],
  cover: 'center', coverTone: 'light', statement: 'center', text: 'stack', cards: 'grid', duo: 'cards', metrics: 'row', closeTone: 'dark',
  label: i => `N° ${pad(i)}`, kicker: 'Una propuesta',
  decor: ({ rnd, where }) => where === 'cover' ? <Ovals rnd={rnd} /> : <Ovals rnd={rnd} cls="kd-ovals--small" />,
}

const INDUSTRIAL: KitCfg = {
  id: 'industrial',
  pal: s => choose(s, [
    P('#d3dbe3', '#c1ccd8', '#12181f', '#12181f', '#4d5a67', '#a7b4c1', '#eef2f6', '#e9eef3'),
    P('#d3dad1', '#c1cbbe', '#161b16', '#161b16', '#4f5b4f', '#a6b3a3', '#eef2ec', '#e9eee7'),
    P('#d8dae1', '#c7cad4', '#13151c', '#13151c', '#555a68', '#adb2c0', '#f1f2f6', '#eceef3'),
  ]),
  surface: pal => pal['--k-dark'],
  cover: 'split', coverTone: 'dark', statement: 'side', text: 'split', cards: 'grid', duo: 'cards', metrics: 'row', closeTone: 'dark',
  label: i => `FIG. ${pad(i)}`, kicker: 'Ficha técnica',
  decor: ({ rnd, where }) => where === 'cover' ? <><i className="kd-hex" /><Gears rnd={rnd} /></> : where === 'band' ? <i className="kd-hex" /> : <><i className="kd-hex" /><Gears rnd={rnd} cls="kd-gears--small" /></>,
}

const GREEN: KitCfg = {
  id: 'green',
  pal: s => choose(s, [
    P('#dde9d7', '#cbdfc3', '#15301f', '#15301f', '#4d6553', '#afc7a6', '#f3f8ef', '#e9f1e4'),
    P('#d8e8e3', '#c4ddd6', '#0f2e2c', '#0f2e2c', '#4a6965', '#a9cbc3', '#f2faf8', '#e4f2ef'),
    P('#e5ecd4', '#d6e1bb', '#1d2e14', '#1d2e14', '#586b48', '#bccb9f', '#f6f9ee', '#eef3e0'),
  ]),
  surface: pal => pal['--k-bg'],
  cover: 'left', coverTone: 'light', statement: 'side', text: 'split', cards: 'tiles', duo: 'split', metrics: 'band', closeTone: 'dark',
  label: i => `— ${pad(i)}`, kicker: 'Propuesta',
  decor: ({ rnd, where }) => where === 'cover' ? <Contours rnd={rnd} /> : <Contours rnd={rnd} cls="kd-faint" />,
}

const MINIMAL: KitCfg = {
  id: 'minimal',
  pal: s => choose(s, [
    P('#ffffff', '#f3f3f4', '#0e0e0f', '#0e0e0f', '#6b6b70', '#e2e2e5', '#ffffff', '#ffffff'),
    P('#fafafa', '#eeeeef', '#141414', '#141414', '#6e6e72', '#e0e0e2', '#ffffff', '#fafafa'),
  ]),
  surface: pal => pal['--k-bg'],
  cover: 'bottom', coverTone: 'light', statement: 'huge', text: 'stack', cards: 'rows', duo: 'split', metrics: 'row', closeTone: 'light',
  label: i => pad(i),
  decor: ({ where }) => where === 'cover' ? <><i className="kd-ring" /><i className="kd-dot" /></> : null,
}

const SWISS: KitCfg = {
  id: 'swiss',
  pal: s => choose(s, [
    P('#ffffff', 'color-mix(in srgb, var(--brand) 11%, #ffffff)', '#111111', '#111111', '#5f6064', '#d3d4d8', '#ffffff', '#ffffff'),
    P('#f5f7fa', 'color-mix(in srgb, var(--brand) 15%, #f5f7fa)', '#0e1116', '#0e1116', '#5f6672', '#cbd0d8', '#ffffff', '#f5f7fa'),
  ]),
  surface: pal => pal['--k-bg'],
  cover: 'left', coverTone: 'light', statement: 'side', text: 'split', cards: 'grid', duo: 'split', metrics: 'stack', closeTone: 'dark',
  label: i => pad(i), kicker: 'Propuesta',
  decor: ({ where }) => where === 'cover' ? <><i className="kd-swgrid" /><i className="kd-block" /></> : where === 'close' ? <i className="kd-swgrid" /> : null,
}

const AURORA: KitCfg = {
  id: 'aurora',
  pal: s => choose(s, [
    P('#0c0c16', '#10101c', '#06060c', '#f1f1f8', '#9c9cb4', '#272740', '#151525', '#f1f1f8'),
    P('#0b1013', '#0f171b', '#05090b', '#eef6f8', '#93abb2', '#233840', '#121d22', '#eef6f8'),
  ]),
  surface: pal => pal['--k-dark'],
  cover: 'center', coverTone: 'dark', statement: 'huge', text: 'split', cards: 'grid', duo: 'cards', metrics: 'band', closeTone: 'dark',
  label: i => pad(i), kicker: 'Propuesta',
  decor: ({ where }) => where === 'band' ? <i className="kd-grain" /> : <Aurora />,
}

const BAUHAUS: KitCfg = {
  id: 'bauhaus',
  pal: s => choose(s, [
    P('#ffffff', '#eceef1', '#171717', '#171717', '#585b61', '#c9ccd2', '#ffffff', '#ffffff', { '--k-p1': '#e63b2e', '--k-p2': '#1f4fd8', '--k-p3': '#f5c400' }),
    P('#f7f8f9', '#e8ebee', '#161616', '#161616', '#575a5f', '#c6c9cf', '#ffffff', '#f7f8f9', { '--k-p1': '#f26a21', '--k-p2': '#0e7a5f', '--k-p3': '#f2c230' }),
    P('#ffffff', '#edeff3', '#15151a', '#15151a', '#585960', '#c8cad1', '#ffffff', '#ffffff', { '--k-p1': '#d6336c', '--k-p2': '#2b59c3', '--k-p3': '#ffc233' }),
  ]),
  surface: pal => pal['--k-bg'],
  cover: 'split', coverTone: 'light', statement: 'side', text: 'split', cards: 'tiles', duo: 'cards', metrics: 'band', closeTone: 'dark',
  label: i => pad(i), kicker: 'Propuesta',
  decor: ({ rnd, where }) => where === 'cover' ? <Shapes rnd={rnd} /> : where === 'close' ? <Shapes rnd={rnd} cls="kd-shapes--small" /> : null,
}

const MANIFESTO: KitCfg = {
  id: 'manifesto',
  pal: s => choose(s, [
    P('#ffffff', 'color-mix(in srgb, var(--brand) 13%, #ffffff)', '#0a0a0a', '#0a0a0a', '#55555a', '#cfcfd3', '#ffffff', '#ffffff'),
    P('#f2f2f3', 'color-mix(in srgb, var(--brand) 16%, #f2f2f3)', '#0b0b0b', '#0b0b0b', '#58585d', '#cbcbd0', '#ffffff', '#f2f2f3'),
  ]),
  surface: pal => pal['--k-bg'],
  hyphen: true,
  cover: 'poster', coverTone: 'light', statement: 'huge', text: 'stack', cards: 'rows', duo: 'split', metrics: 'stack', closeTone: 'dark',
  label: i => `(${pad(i)})`, kicker: '→ propuesta',
  decor: ({ where }) => where === 'cover' ? <i className="kd-bar" /> : null,
}

export const KIT_WORLDS: Partial<Record<World, WorldDef>> = {
  tech: makeKitWorld(TECH),
  education: makeKitWorld(EDUCATION),
  professional: makeKitWorld(PROFESSIONAL),
  mobility: makeKitWorld(MOBILITY),
  beauty: makeKitWorld(BEAUTY),
  industrial: makeKitWorld(INDUSTRIAL),
  green: makeKitWorld(GREEN),
  minimal: makeKitWorld(MINIMAL),
  swiss: makeKitWorld(SWISS),
  aurora: makeKitWorld(AURORA),
  bauhaus: makeKitWorld(BAUHAUS),
  manifesto: makeKitWorld(MANIFESTO),
}
