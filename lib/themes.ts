// Temas visuales de las propuestas en diapositivas. Cada tema cambia tipografía, superficies, portada y ritmo;
// el color de marca de la agencia se mantiene como protagonista en todos.

export type ThemeId = 'editorial' | 'bold' | 'noir' | 'clean' | 'gradient'
export type MotionMode = 'serious' | 'dynamic'
export type DesignFormat = 'deck' | 'document'

export interface ThemeDef {
  id: ThemeId
  label: string
  blurb: string
  /** Superficie de la portada: decide cómo se muestra el logo (directo, versión blanca o placa). */
  coverSurface: 'brand' | 'dark' | 'light'
}

export const THEMES: ThemeDef[] = [
  { id: 'editorial', label: 'Editorial', blurb: 'Serif elegante, aire de revista. Sobrio y premium.', coverSurface: 'brand' },
  { id: 'bold', label: 'Impacto', blurb: 'Tipografía enorme y color de marca a pleno. Para marcas con carácter.', coverSurface: 'brand' },
  { id: 'noir', label: 'Noir', blurb: 'Fondo oscuro con brillo del color de marca. Tecnológico y moderno.', coverSurface: 'dark' },
  { id: 'clean', label: 'Limpio', blurb: 'Blanco, mucho espacio y líneas finas. Serio y directo.', coverSurface: 'light' },
  { id: 'gradient', label: 'Degradado', blurb: 'Degradados suaves y formas redondeadas. Fresco y creativo.', coverSurface: 'brand' },
]

export const THEME_IDS = THEMES.map(t => t.id) as ThemeId[]

export function isThemeId(v: unknown): v is ThemeId {
  return typeof v === 'string' && (THEME_IDS as string[]).includes(v)
}

export function getTheme(id: ThemeId): ThemeDef {
  return THEMES.find(t => t.id === id) ?? THEMES[0]
}

/** Tema «Automático»: estable para una misma propuesta (no cambia al recargar) y distinto entre propuestas. */
export function autoTheme(seed: string): ThemeId {
  let h = 2166136261
  for (let i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619) }
  return THEME_IDS[Math.abs(h) % THEME_IDS.length]
}

export function resolveTheme(stored: unknown, seed: string): ThemeId {
  return isThemeId(stored) ? stored : autoTheme(seed)
}

export const SURFACE_HEX = { dark: '#0e0e11', light: '#ffffff' } as const
