// Dirección de arte de una propuesta: en qué «mundo» visual se presenta y la semilla que hace única a cada una.
// Hoy el mundo lo elige un clasificador por palabras clave; después lo propondrá la IA con este mismo formato.

export type SectorWorld =
  | 'bank' | 'retail' | 'hospitality' | 'construction' | 'health'
  | 'tech' | 'education' | 'professional' | 'mobility' | 'beauty' | 'industrial' | 'green'
export type NeutralWorld = 'minimal' | 'swiss' | 'aurora' | 'bauhaus' | 'manifesto'
export type World = SectorWorld | NeutralWorld

/** Mundos pensados para un sector concreto: se eligen solos según la industria del prospecto. */
export const SECTOR_WORLDS: SectorWorld[] = ['bank', 'retail', 'hospitality', 'construction', 'health', 'tech', 'education', 'professional', 'mobility', 'beauty', 'industrial', 'green']
/** Mundos neutros: sirven para cualquier sector. Se usan cuando la industria no cae en ninguno de los de arriba, y la persona puede elegirlos siempre. */
export const NEUTRAL_WORLDS: NeutralWorld[] = ['minimal', 'swiss', 'aurora', 'bauhaus', 'manifesto']
export const WORLDS: World[] = [...SECTOR_WORLDS, ...NEUTRAL_WORLDS]

export const WORLD_LABEL: Record<World, string> = {
  bank: 'Banca y finanzas',
  retail: 'Calzado y moda',
  hospitality: 'Restaurantes y hospitalidad',
  construction: 'Construcción e inmobiliario',
  health: 'Medicina y clínicas',
  tech: 'Tecnología y software',
  education: 'Educación y formación',
  professional: 'Despachos y consultoría',
  mobility: 'Automotriz y logística',
  beauty: 'Belleza, fitness y bienestar',
  industrial: 'Industria y manufactura',
  green: 'Energía, agro y medio ambiente',
  minimal: 'Minimalista',
  swiss: 'Corporativo',
  aurora: 'Aurora (oscuro y atrevido)',
  bauhaus: 'Geométrico',
  manifesto: 'Manifiesto (tipografía gigante)',
}

export interface ArtDirection {
  world: World
  /** Misma semilla = misma propuesta; semilla distinta = variante distinta (paleta, motivo, composición). */
  seed: string
  /** Solo mundo salud: dibuja la muela si el sector es dental; en cualquier otra especialidad, un símbolo médico neutro. */
  dental?: boolean
}

/** Lo que la persona puede elegir en el selector: cualquier mundo, más «dental» (el mundo de salud con la muela en la portada). */
export type DesignChoice = World | 'dental'
export const SECTOR_CHOICES: DesignChoice[] = SECTOR_WORLDS.flatMap(w => (w === 'health' ? [w, 'dental' as const] : [w]))
export const choiceLabel = (c: DesignChoice): string => (c === 'dental' ? 'Dentistas y odontología' : WORLD_LABEL[c])
export function isDesignChoice(v: unknown): v is DesignChoice {
  return v === 'dental' || isWorld(v)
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
  ['beauty', /\bspa\b|gimnas|gym|fitness|crossfit|yoga|pilates|barber|est[eé]tica(?! dental)|sal[oó]n de belleza|belleza|cosm[eé]t|maquill|u[ñn]as|tatuaj|peluquer|estilista|skincare|depilaci/i],
  ['health', /dent[ai]|dentista|odont|ortodon|cl[ií]nic|consultorio|m[eé]dic|salud|doctor|hospital(?!idad)|pediatr|dermat|oftalm|cirug[ií]|fisioter|quiropr|psic[oó]log|nutri[cç]|veterinar|bienestar|laboratorio cl|farmac|wellness/i],
  ['hospitality', /restaur|gastron|comida|alimento|bebida|abarrot|pizz|helader|mezcal|tequil|banquete|evento|caf[eé]|cafeter|cocina|chef|hotel|hosped|pasteler|panader|taquer|cervec|vin[oí]cola|catering|food|bar\b|turismo|hospitality/i],
  ['tech', /software|saas|tecnolog|\bti\b|\bit\b|startup|inteligencia artificial|\bia\b|ciberseg|cloud|nube|aplicaci[oó]n|\bapps?\b|plataforma digital|telecom|sistemas|datos|data\b|programaci[oó]n|desarrollo de (software|apps?|sistemas)|desarrollo web|e-?learning platform|blockchain|videojuego|gaming/i],
  ['construction', /construc|inmobil|inmueble|fraccion|terreno|arquitect|ingenier|desarroll|vivienda|bienes ra|infraestruct|urban|contratista|remodel|obra\b|real estate/i],
  ['education', /escuela|colegio|universid|educaci|capacitaci|academia|\bcursos?\b|instituto|idiomas|tutor[ií]|kinder|guarder[ií]|bootcamp|formaci[oó]n|posgrado|maestr[ií]a|diplomado|ense[ñn]anza|preparatoria|coaching/i],
  ['professional', /abogad|legal|despacho|notar|contab|fiscal|auditor|consultor|asesor|recursos humanos|\brh\b|reclutam|headhunt|outsourcing|gestor[ií]a|jur[ií]dic|tributar|n[oó]mina/i],
  ['mobility', /automotr|\bautos?\b|auto\s|veh[ií]cul|concesionari|taller mec[aá]nic|log[ií]stic|transporte|paqueter[ií]a|flotilla|cami[oó]n|movilidad|renta de|env[ií]os|aduan|cadena de suministro|almac[eé]n|mudanza|motocicleta|refaccion|llantas|aviaci[oó]n|naviera/i],
  ['industrial', /manufactur|industri|f[aá]brica|maquila|pl[aá]stic|acero|metal|empaque|qu[ií]mic|maquinaria|ferreter|packaging|autopartes|textil|siderur|fundici[oó]n|soldadur|herramient|refriger|equipo industrial|mayorista|distribuidor/i],
  ['green', /energ[ií]|solar|sustentab|sostenib|ambient|reciclaj|agro|agr[ií]cola|cultivo|ganader|agua\b|residuos|forestal|org[aá]nic|biotec|ecol[oó]g|paneles|fotovolt|jard[ií]n|vivero|pesca|apicultur|ambiental/i],
  ['retail', /calzado|zapat|sneaker|retail|moda|ropa|tienda|e-?commerce|deport|vestir|accesorio|joyer|consumo|marca de/i],
]

const DENTAL = /dent[ai]|dentista|odont|ortodon|endodon|periodon|implantolog|sonris|muela/i

/** Elige el mundo según la industria y el nombre de la empresa. `null` = sin pista clara (se usa uno de los neutros). */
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
 * se ve distinta pero siempre igual cada vez que se abre. Sin pista clara de industria usa uno de los diseños neutros.
 */
export function resolveArt(o: { id: string; basis?: string | null; prospect: Party; sender: Party; world?: string | null; seed?: string | null }): ArtDirection | null {
  const subject = o.basis === 'self' ? o.sender : o.prospect
  const seed = o.seed && /^[a-z0-9]{1,16}$/i.test(o.seed) ? o.seed : o.id.replace(/-/g, '').slice(0, 8)
  // Sin pista clara de industria se usa uno de los diseños neutros (siempre el mismo para la misma propuesta).
  if (o.world === 'dental') return { world: 'health', seed, dental: true }
  const world: World = isWorld(o.world) ? o.world : classifyWorld(subject.industry, subject.company, hostOf(subject.website)) ?? NEUTRAL_WORLDS[hash32(seed + o.id) % NEUTRAL_WORLDS.length]
  // «Medicina y clínicas» elegido a mano nunca lleva muela; en automático se dibuja solo si el sector es dental.
  const dental = world === 'health' && o.world !== 'health' && DENTAL.test([subject.industry, subject.company, hostOf(subject.website)].filter(Boolean).join(' '))
  return dental ? { world, seed, dental } : { world, seed }
}
