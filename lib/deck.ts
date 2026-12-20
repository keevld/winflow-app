import type { IntroParsed } from '@/lib/intro'

// Convierte el texto de la propuesta inicial (ya separado en partes por parseIntroText) en diapositivas.
// No inventa contenido: solo reparte lo que escribió la propuesta en pantallas con jerarquía (titular + apoyo).

export type CardItem = { title: string; body: string }

export type Slide =
  | { kind: 'statement'; text: string; eyebrow?: string }
  | { kind: 'text'; headline: string; body: string }
  | { kind: 'duo'; items: { headline: string; body: string }[] }
  | { kind: 'cards'; heading: string; items: CardItem[] }
  | { kind: 'metrics'; items: { value: string; label: string }[] }
  | { kind: 'closing'; text: string }

const MAX_HEADLINE = 150

/** "Primera frase. Resto." → titular + apoyo. Si todo el párrafo es corto, es solo titular. */
export function splitHeadline(text: string): { headline: string; body: string } {
  const t = text.trim()
  if (t.length <= MAX_HEADLINE) return { headline: t, body: '' }
  const m = t.match(/^(.{24,170}?[.!?])\s+([\s\S]+)$/)
  if (m) return { headline: m[1].trim(), body: m[2].trim() }
  return { headline: '', body: t }
}

/** "**Título**: detalle" / "Título: detalle" / "Título — detalle" → tarjeta con título corto. */
export function toCard(item: string): CardItem {
  const bold = item.match(/^\*\*([^*]{2,60})\*\*\s*[,;:—–-]?\s*([\s\S]*)$/)
  if (bold) {
    // "**Título**, porque…" deja el detalle sin la coma del título; se capitaliza para que abra como oración.
    const rest = bold[2].trim()
    return { title: bold[1].trim(), body: rest.charAt(0).toLocaleUpperCase('es') + rest.slice(1) }
  }
  const m = item.match(/^([^:—–]{3,48})\s*[:—–]\s+([\s\S]{8,})$/)
  if (m && !/[.!?]$/.test(m[1])) return { title: m[1].trim(), body: m[2].trim() }
  return { title: '', body: item.trim() }
}

const isShort = (s: string) => s.length < 170

export function buildSlides(parsed: IntroParsed): Slide[] {
  const slides: Slide[] = []
  if (parsed.lead) slides.push({ kind: 'statement', text: parsed.lead })

  const blocks = [...parsed.blocks]
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i]
    if (b.type === 'list') {
      pushCards(slides, '', b.items)
      continue
    }
    const next = blocks[i + 1]
    // Párrafo corto que presenta una lista ("Esto incluye:") → pasa a ser el encabezado de las tarjetas.
    if (next?.type === 'list' && b.text.length < 230) {
      pushCards(slides, b.text.replace(/[:：]\s*$/, ''), next.items)
      i++
      continue
    }
    // Dos párrafos cortos seguidos comparten diapositiva, lado a lado.
    const after = blocks[i + 1]
    if (after?.type === 'p' && isShort(b.text) && isShort(after.text) && blocks[i + 2]?.type !== 'list') {
      slides.push({ kind: 'duo', items: [splitHeadline(b.text), splitHeadline(after.text)] })
      i++
      continue
    }
    const { headline, body } = splitHeadline(b.text)
    if (!body) slides.push({ kind: 'statement', text: headline })
    else slides.push({ kind: 'text', headline, body })
  }

  if (parsed.metrics.length >= 2) slides.push({ kind: 'metrics', items: parsed.metrics })
  if (parsed.closing) slides.push({ kind: 'closing', text: parsed.closing })
  return slides
}

function pushCards(slides: Slide[], heading: string, items: string[]) {
  const cards = items.map(toCard).filter(c => c.body || c.title)
  if (!cards.length) return
  // Máximo 4 tarjetas por diapositiva, repartidas parejo (5 → 3 + 2, nunca 4 + 1).
  const parts = Math.ceil(cards.length / 4)
  const size = Math.ceil(cards.length / parts)
  for (let i = 0; i < cards.length; i += size) {
    slides.push({ kind: 'cards', heading: i === 0 ? heading : '', items: cards.slice(i, i + size) })
  }
}
