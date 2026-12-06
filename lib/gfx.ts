// Gráficos generados (solo geometría): rosetones, ondas de guilloché, estrellas, edificios isométricos, etc.
// Todo sale de una semilla, así que una propuesta se ve siempre igual y otra distinta se ve distinta.

const r1 = (n: number) => Math.round(n * 10) / 10
type Rnd = () => number
const TAU = Math.PI * 2

/** Una familia de hipotrocoides superpuestas, centrada en 0,0, escalada a radio `scale`·100. */
function family(rnd: Rnd, layers: number, N: number, scale: number, combos: [number, number][]): string[] {
  const [R, r] = combos[Math.floor(rnd() * combos.length)]
  const turns = r
  const d0 = r * (0.9 + rnd() * 0.35)
  const step = r * (0.16 + rnd() * 0.1)
  const maxR = R - r + d0 + step * (layers - 1)
  const k = (100 * scale) / maxR
  const out: string[] = []
  for (let L = 0; L < layers; L++) {
    const d = d0 + L * step
    let s = ''
    for (let i = 0; i <= N; i++) {
      const t = (i / N) * TAU * turns
      const x = ((R - r) * Math.cos(t) + d * Math.cos(((R - r) / r) * t)) * k
      const y = ((R - r) * Math.sin(t) - d * Math.sin(((R - r) / r) * t)) * k
      s += (i ? 'L' : 'M') + r1(x) + ' ' + r1(y)
    }
    out.push(s + 'Z')
  }
  return out
}

/** Rosetón tipo billete: anillo exterior + núcleo (dos familias más chicas) para que no quede hueco. Radio ≈ 100. */
export function rosette(rnd: Rnd, opts: { layers?: number; pts?: number; core?: boolean } = {}): string[] {
  const layers = opts.layers ?? 7
  const N = opts.pts ?? 540
  const combos: [number, number][] = [[48, 5], [42, 5], [40, 7], [45, 7], [44, 9], [50, 7]]
  const out = family(rnd, layers, N, 1, combos)
  if (opts.core !== false) {
    out.push(...family(rnd, Math.max(3, Math.round(layers * 0.55)), Math.round(N * 0.7), 0.62, [[30, 7], [32, 5], [36, 7], [27, 4]]))
    out.push(...family(rnd, 3, Math.round(N * 0.45), 0.3, [[20, 3], [22, 5], [16, 3]]))
  }
  return out
}

/** Banda de guilloché: ondas de la misma frecuencia con fases repartidas, como el borde de un cheque. */
export function weave(rnd: Rnd, w: number, h: number, lines = 9): string[] {
  const f = 3 + Math.floor(rnd() * 4)
  const f2 = 1 + Math.floor(rnd() * 2)
  const A = h * 0.36
  const out: string[] = []
  const N = Math.round(w / 6)
  for (let i = 0; i < lines; i++) {
    const ph = (i / lines) * TAU
    let s = ''
    for (let j = 0; j <= N; j++) {
      const x = (j / N) * w
      const u = (j / N) * TAU
      const y = h / 2 + A * Math.sin(u * f + ph) * (0.75 + 0.25 * Math.cos(u * f2 + ph * 0.5))
      s += (j ? 'L' : 'M') + r1(x) + ' ' + r1(y)
    }
    out.push(s)
  }
  return out
}

/** Estrella de pico (sticker). Devuelve el atributo `points` de un <polygon> centrado en 0,0. */
export function starburst(n: number, outer: number, inner: number, rot = 0): string {
  const pts: string[] = []
  for (let i = 0; i < n * 2; i++) {
    const a = rot + (i * Math.PI) / n
    const rr = i % 2 ? inner : outer
    pts.push(r1(Math.cos(a) * rr) + ',' + r1(Math.sin(a) * rr))
  }
  return pts.join(' ')
}

/** Siluetas de edificios en una franja (para el fondo de la sección de cifras). */
export function skyline(rnd: Rnd, w: number, h: number): { d: string; windows: string } {
  let x = 0
  let d = ''
  let windows = ''
  while (x < w) {
    const bw = 40 + Math.floor(rnd() * 90)
    const bh = h * (0.28 + rnd() * 0.72)
    const y = h - bh
    d += `M${r1(x)} ${h}V${r1(y)}H${r1(x + bw)}V${h}Z`
    // ventanas
    const cols = Math.floor(bw / 16)
    const rows = Math.floor(bh / 20) - 1
    for (let c = 0; c < cols; c++)
      for (let rr = 0; rr < rows; rr++) {
        if (rnd() < 0.32) continue
        windows += `M${r1(x + 8 + c * 16)} ${r1(y + 10 + rr * 20)}h6v9h-6Z`
      }
    x += bw + (rnd() < 0.35 ? 0 : 6 + Math.floor(rnd() * 14))
  }
  return { d, windows }
}

/** Proyección isométrica. */
const iso = (x: number, y: number, z: number): [number, number] => [(x - y) * 0.866, (x + y) * 0.5 - z]
const P = (pts: [number, number][]) => pts.map(([x, y], i) => (i ? 'L' : 'M') + r1(x) + ' ' + r1(y)).join('') + 'Z'

export interface IsoScene {
  /** Contornos de los volúmenes. */
  outlines: string[]
  /** Líneas de pisos y detalles finos. */
  fine: string
  /** Líneas punteadas de construcción. */
  guides: string
  /** Grúa torre. */
  crane: string
  /** Cota (línea de dimensión) en la altura del edificio principal: [x, y0, y1]. */
  dim: { x: number; y0: number; y1: number }
  minX: number
  minY: number
  width: number
  height: number
}

/** Conjunto de volúmenes en isométrico, a trazo, como un plano arquitectónico. */
export function isoScene(rnd: Rnd): IsoScene {
  const n = 2 + Math.floor(rnd() * 4)
  const outlines: string[] = []
  let fine = ''
  let guides = ''
  let minX = 1e9
  let maxX = -1e9
  let minY = 1e9
  let maxY = -1e9
  const track = (p: [number, number]) => {
    minX = Math.min(minX, p[0]); maxX = Math.max(maxX, p[0]); minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1])
  }
  let ox = 0
  let tallest = { x: 0, y0: 0, y1: 0, h: 0 }
  for (let b = 0; b < n; b++) {
    const w = 52 + rnd() * 80
    const dd = 50 + rnd() * 70
    const h = 70 + rnd() * 290 * (b === Math.floor(n / 2) ? 1.2 : 1)
    const x0 = ox
    const y0 = (b % 2) * 36 - 10
    const A = iso(x0, y0, 0), B = iso(x0 + w, y0, 0), C = iso(x0 + w, y0 + dd, 0), D = iso(x0, y0 + dd, 0)
    const At = iso(x0, y0, h), Bt = iso(x0 + w, y0, h), Ct = iso(x0 + w, y0 + dd, h), Dt = iso(x0, y0 + dd, h)
    ;[A, B, C, D, At, Bt, Ct, Dt].forEach(track)
    outlines.push(P([Dt, Ct, Bt, At])) // tapa
    outlines.push(P([D, C, Ct, Dt])) // cara izquierda
    outlines.push(P([C, B, Bt, Ct])) // cara derecha
    const floors = Math.max(3, Math.floor(h / 22))
    for (let f = 1; f < floors; f++) {
      const z = (h / floors) * f
      const a = iso(x0, y0 + dd, z), b2 = iso(x0 + w, y0 + dd, z), c = iso(x0 + w, y0, z)
      fine += `M${r1(a[0])} ${r1(a[1])}L${r1(b2[0])} ${r1(b2[1])}L${r1(c[0])} ${r1(c[1])}`
    }
    // columnas
    for (let c = 1; c < 4; c++) {
      const a = iso(x0 + (w / 4) * c, y0 + dd, 0), b2 = iso(x0 + (w / 4) * c, y0 + dd, h)
      fine += `M${r1(a[0])} ${r1(a[1])}L${r1(b2[0])} ${r1(b2[1])}`
    }
    // guía punteada hacia arriba de una esquina
    const gt = iso(x0, y0, h + 26)
    guides += `M${r1(At[0])} ${r1(At[1])}L${r1(gt[0])} ${r1(gt[1])}`
    track(gt)
    if (h > tallest.h) tallest = { x: B[0] + 26, y0: Bt[1], y1: B[1], h }
    ox += w * 0.9 + 26 + rnd() * 30
  }
  // grúa torre sobre el edificio más alto
  const cx = (minX + maxX) * 0.42
  const base = maxY - 4
  const top = minY - 90
  let crane = `M${r1(cx)} ${r1(base)}V${r1(top)}`
  crane += `M${r1(cx - 8)} ${r1(base)}V${r1(top)}M${r1(cx + 8)} ${r1(base)}V${r1(top)}`
  for (let y = base; y > top + 10; y -= 14) crane += `M${r1(cx - 8)} ${r1(y)}L${r1(cx + 8)} ${r1(y - 14)}`
  crane += `M${r1(cx - 60)} ${r1(top)}H${r1(cx + 120)}M${r1(cx - 60)} ${r1(top)}L${r1(cx)} ${r1(top - 26)}L${r1(cx + 120)} ${r1(top)}`
  crane += `M${r1(cx + 92)} ${r1(top)}V${r1(top + 44)}M${r1(cx + 86)} ${r1(top + 44)}h12v10h-12Z`
  minY = Math.min(minY, top - 30); maxX = Math.max(maxX, cx + 124)
  return {
    outlines,
    fine,
    guides,
    crane,
    dim: { x: maxX + 30, y0: tallest.y0, y1: tallest.y1 },
    minX: minX - 40,
    minY: minY - 20,
    width: maxX - minX + 80,
    height: maxY - minY + 40,
  }
}

/** Ramita (para ornamentos): tallo curvo con hojas. Centrada en 0,0, apunta hacia arriba. */
export function sprig(rnd: Rnd, leaves = 6): { stem: string; leaf: string[] } {
  const stem = 'M0 40C-4 20 4 0 0 -40'
  const leaf: string[] = []
  for (let i = 0; i < leaves; i++) {
    const y = 30 - i * (62 / leaves)
    const side = i % 2 ? 1 : -1
    const L = 14 + rnd() * 6
    leaf.push(`M0 ${r1(y)}q${side * L} ${-L * 0.2} ${side * L * 1.15} ${r1(-L * 0.9)}q${-side * L * 0.9} ${r1(L * 0.15)} ${-side * L * 1.15} ${r1(L * 0.9)}Z`)
  }
  return { stem, leaf }
}
