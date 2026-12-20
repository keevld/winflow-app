// Dirección de arte de una propuesta: en qué «mundo» visual se presenta y la semilla que hace única a cada una.
// Hoy el mundo lo elige un clasificador por palabras clave; después lo propondrá la IA con este mismo formato.

export type World = 'bank' | 'retail' | 'hospitality' | 'construction' | 'health'

export const WORLDS: World[] = ['bank', 'retail', 'hospitality', 'construction', 'health']

export const WORLD_LABEL: Record<World, string> = {
  bank: 'Banca y finanzas',
  retail: 'Calzado y moda',
  hospitality: 'Restaurantes y hospitalidad',
  construction: 'Construcción e inmobiliario',
  health: 'Salud y clínicas',
}

export interface ArtDirection {
  world: World
  /** Misma semilla = misma propuesta; semilla distinta = variante distinta (paleta, motivo, composición). */
  seed: string
  /** Solo mundo salud: dibuja la muela si el sector es dental; en cualquier otra especialidad, un símbolo médico neutro. */
  dental?: boolean
}

export function isWorld(v: unknown): v is World {
  return typeof v === 'string' && (WORLDS as string[]).includes(v)
}

export function hash32(s: string): number {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

/** Generador pseudoaleatorio determinista (mulberry32). */
export function makeRng(seed: string): () => number {
  let a = hash32(seed) || 1
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function pick<T>(rnd: () => number, list: readonly T[]): T {
  return list[Math.floor(rnd() * list.length) % list.length]
}

const RULES: [World, RegExp][] = [
  ['bank', /banc|banco|financ|fintech|inversi|patrimon|asegur|seguro|fondo|capital|cr[eé]dito|wealth|gesti[oó]n de activos|afore|fiduci|burs[aá]til|casa de bolsa|private/i],
  ['health', /dent[ai]|dentista|odont|ortodon|cl[ií]nic|consultorio|m[eé]dic|salud|doctor|hospital(?!idad)|pediatr|dermat|oftalm|cirug[ií]|fisioter|quiropr|psic[oó]log|nutri[cç]|veterinar|bienestar|laboratorio cl|farmac|wellness/i],
  ['hospitality', /restaur|gastron|comida|alimento|bebida|abarrot|pizz|helader|mezcal|tequil|banquete|evento|caf[eé]|cafeter|cocina|chef|hotel|hosped|pasteler|panader|taquer|cervec|vin[oí]cola|catering|food|bar\b|turismo|hospitality/i],
  ['construction', /construc|inmobil|inmueble|fraccion|terreno|arquitect|ingenier|desarroll|vivienda|bienes ra|infraestruct|urban|contratista|remodel|obra\b|real estate/i],
  ['retail', /calzado|zapat|sneaker|retail|moda|ropa|tienda|e-?commerce|deport|vestir|accesorio|joyer|cosm[eé]t|belleza|consumo|textil|marca de/i],
]

const DENTAL = /dent[ai]|dentista|odont|ortodon|endodon|periodon|implantolog|sonris|muela/i

/** Elige el mundo según la industria y el nombre de la empresa. `null` = sin pista clara (se usa el diseño general). */
export function classifyWorld(...texts: (string | null | undefined)[]): World | null {
  const hay = texts.filter(Boolean).join(' · ')
  if (!hay.trim()) return null
  for (const [world, re] of RULES) if (re.test(hay)) return world
  return null
}

/** De quién es la industria que decide el diseño: del prospecto (la agencia presenta a sus clientes) o de quien envía (un negocio que usa Winflow para sus propias propuestas). */
export type DesignBasis = 'prospect' | 'self'

export interface Party {
  industry?: string | null
  company?: string | null
  website?: string | null
}

function hostOf(url: string | null | undefined): string {
  if (!url) return ''
  try { return new URL(/^https?:\/\//i.test(url) ? url : `https://${url}`).hostname.replace(/^www\./, '') } catch { return '' }
}

/**
 * Diseño de una propuesta. `world`/`seed` son lo que eligió la persona (null = automático).
 * Automático: se lee la industria de la parte que manda (`basis`) y la semilla sale del id, así que cada propuesta
 * se ve distinta pero siempre igual cada vez que se abre. Sin pista clara devuelve `null` (se usa el diseño general).
 */
export function resolveArt(o: { id: string; basis?: string | null; prospect: Party; sender: Party; world?: string | null; seed?: string | null }): ArtDirection | null {
  const subject = o.basis === 'self' ? o.sender : o.prospect
  const world = isWorld(o.world) ? o.world : classifyWorld(subject.industry, subject.company, hostOf(subject.website))
  if (!world) return null
  const seed = o.seed && /^[a-z0-9]{1,16}$/i.test(o.seed) ? o.seed : o.id.replace(/-/g, '').slice(0, 8)
  const dental = world === 'health' && DENTAL.test([subject.industry, subject.company, hostOf(subject.website)].filter(Boolean).join(' '))
  return dental ? { world, seed, dental } : { world, seed }
}
