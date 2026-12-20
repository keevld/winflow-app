import type { CSSProperties, ReactNode } from 'react'
import { luminance } from '@/lib/color'
import type { Slide } from '@/lib/deck'
import type { ArtDirection } from '@/lib/art'

export type Style = CSSProperties & Record<`--${string}`, string | number>

export interface ScrollProps {
  text: string
  color: string
  logo: string | null
  logoLum: number | null
  logoBg?: string | null
  logoLight?: string | null
  art: ArtDirection
  motion: 'serious' | 'dynamic'
  isPrint: boolean
  agencyName: string
  prospectName: string
  prospectTitle: string
  prospectCompany: string
  product: string
  issuedAt: string | null
  bookingUrl: string | null
  contact?: { name: string | null; email: string | null; phone: string | null }
  preview: boolean
  pdfHref: string | null
  /** Solo para la ruta de prototipos: no registra visitas. */
  demo?: boolean
}

export interface Ctx {
  p: ScrollProps
  rnd: () => number
  /** Primer nombre del destinatario. */
  first: string
  /** Empresa (o persona) a la que va dirigida. */
  forWhom: string
  /** Total de secciones (portada incluida), para «Hoja 03 / 08». */
  total: number
  /** Tipo de cada sección (sin portada), para decidir el ritmo de superficies con los vecinos. */
  kinds: string[]
  cta: ReactNode
  contact: ReactNode
}

export interface WorldDef {
  /** Variables CSS propias del mundo (paleta, rotaciones, etc.), derivadas de la semilla. */
  vars: (seed: string, brand: string) => Style
  /** Color de fondo de la portada (para decidir si el logo va directo, en versión clara o sobre placa). */
  surface: (seed: string, brand: string) => string
  /** Clase extra en la raíz (los mundos del kit comparten estructura y la usan para estilarse). */
  root?: string
  Cover: (props: { c: Ctx }) => ReactNode
  Section: (props: { s: Slide; i: number; k: number; c: Ctx }) => ReactNode
}

export const longDate = (iso: string) =>
  new Date(`${iso.slice(0, 10)}T12:00:00`).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' })
export const shortDate = (iso: string) =>
  new Date(`${iso.slice(0, 10)}T12:00:00`).toLocaleDateString('es-MX', { day: '2-digit', month: '2-digit', year: 'numeric' })

export const pad = (n: number) => String(n).padStart(2, '0')
export const d = (n: number): Style => ({ '--d': n })

const ROMAN: [number, string][] = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]
export function roman(n: number): string {
  let out = ''
  for (const [v, s] of ROMAN) while (n >= v) { out += s; n -= v }
  return out
}

/** **negritas** del texto generado → <strong>. */
export function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*)/g).filter(Boolean).map((part, i) =>
    part.startsWith('**') ? <strong key={i}>{part.slice(2, -2)}</strong> : part,
  )
}

type Tok = { text: string; bold: boolean; trail: string } | null
/** Texto partido en palabras para animarlas una por una; la puntuación pegada viaja con su palabra. */
export function Words({ text, start = 0 }: { text: string; start?: number }): ReactNode {
  const toks: Tok[] = []
  for (const part of text.split(/(\*\*[^*]+\*\*)/g).filter(Boolean)) {
    const bold = part.startsWith('**')
    const pieces = (bold ? part.slice(2, -2) : part).split(/(\s+)/).filter(Boolean)
    pieces.forEach((w, k) => {
      if (/^\s+$/.test(w)) { toks.push(null); return }
      const prev = toks[toks.length - 1]
      if (k === 0 && prev && !bold) prev.trail += w
      else toks.push({ text: w, bold, trail: '' })
    })
  }
  let n = start
  return toks.map((t, i) => t === null
    ? ' '
    : <span key={i} className="sx-w" style={{ '--i': n++ } as Style}>{t.bold ? <strong>{t.text}</strong> : t.text}{t.trail}</span>)
}

/** Logo de la agencia sobre una superficie dada: directo, versión clara, placa blanca/oscura o recuadro propio. */
export function LogoMark({ p, surface }: { p: ScrollProps; surface: string }) {
  if (!p.logo || p.logoLum === null) return p.agencyName ? <span className="sx-brandname">{p.agencyName}</span> : null
  let cls = 'sx-logo-plate'
  if (p.logoLum !== null) {
    const sl = luminance(surface)
    const ratio = (Math.max(sl, p.logoLum) + 0.05) / (Math.min(sl, p.logoLum) + 0.05)
    cls = ratio >= 3 ? 'sx-logo-direct' : p.logoLum > 0.5 ? 'sx-logo-plate sx-logo-plate--dark' : 'sx-logo-plate'
  }
  if (p.logoBg) cls = 'sx-logo-badge'
  if (p.logoLight) cls = 'sx-logo-direct'
  return (
    <span className={cls}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={(p.logoLight ?? p.logo) ?? undefined} alt={p.agencyName} />
    </span>
  )
}

/** Texto en círculo (sellos, stickers). `id` debe ser único en la página. */
export function RingText({ id, text, r, size = 12, spacing = 0 }: { id: string; text: string; r: number; size?: number; spacing?: number }) {
  const len = Math.round(2 * Math.PI * r * 0.996)
  return (
    <>
      <path id={id} d={`M ${-r} 0 a ${r} ${r} 0 1 1 ${2 * r} 0 a ${r} ${r} 0 1 1 ${-2 * r} 0`} fill="none" />
      <text fontSize={size} letterSpacing={spacing} className="sx-ringtext">
        <textPath href={`#${id}`} startOffset="0" textLength={len} lengthAdjust="spacing">{text}</textPath>
      </text>
    </>
  )
}

/** "$0 MXN" → { num: "$0", unit: " MXN" } para dibujar la unidad más chica que la cifra. */
export function splitValue(v: string): { num: string; unit: string } {
  const m = v.match(/^(\D*?\d[\d.,]*\s?(?:%|x|[kKmM]\b)?)(\s+[A-Za-zÁ-ú].*)$/)
  return m ? { num: m[1], unit: m[2] } : { num: v, unit: '' }
}
