import { humanize } from '@/lib/humanize'

// Convierte el texto libre de la propuesta inicial (carta + bloque ---METRICAS---) en partes con las que se puede maquetar.

export type IntroBlock = { type: 'p'; text: string } | { type: 'list'; items: string[] }

export interface IntroParsed {
  blocks: IntroBlock[]      // cuerpo, sin el párrafo de cierre
  lead: string              // primer párrafo
  closing: string           // último párrafo (el llamado a la acción)
  metrics: { value: string; label: string }[]
}

const BULLET = /^\s*[-•—–]\s*/

// "12 publicaciones/mes|Publicaciones mensuales" → cifra corta "12" + etiqueta; así nunca desborda la tarjeta.
function splitMetric(rawValue: string, rawLabel: string): { value: string; label: string } {
  // «1er mes gratis»: la cifra va pegada a letras que no son una unidad; se deja completa en vez de partirla.
  if (/^\d+[a-záéíóúñ]{2,}/i.test(rawValue)) return { value: rawValue, label: rawLabel }
  const m = rawValue.match(/^([$€£]?\s?\d[\d.,]*\s?(?:%|x|[kKmM]\b|MXN|USD|EUR|COP|ARS|CLP|PEN)?)\s*(.*)$/)
  if (!m || !m[2]) return { value: rawValue, label: rawLabel }
  const value = m[1].trim()
  const rest = m[2].replace(/^\/\s*/, '').trim()
  if (!rest || m[2].trim().startsWith('/')) return { value, label: rawLabel }
  const firstWord = rest.toLowerCase().split(/[\s/]/)[0].slice(0, 6)
  const label = rawLabel.toLowerCase().includes(firstWord) ? rawLabel : `${rest.charAt(0).toUpperCase()}${rest.slice(1)} · ${rawLabel}`
  return { value, label }
}

export function parseIntroText(raw: string, bookingUrl: string | null): IntroParsed {
  const [bodyRaw, metricsRaw] = (raw ?? '').split('---METRICAS---')

  const allMetrics = (metricsRaw ?? '')
    .split('\n')
    .filter(l => l.includes('|'))
    .slice(0, 3)
    .map(l => {
      const [v, ...rest] = l.split('|')
      return splitMetric(v.trim(), humanize(rest.join('|').trim()))
    })
    .filter(m => m.value && m.label && m.value !== '—' && /\d/.test(m.value))
  // Una tarjeta sin cifra («Minutos») no se entiende: con menos de 2 cifras reales se omite la sección.
  const metrics = allMetrics.length >= 2 ? allMetrics : []

  const esc = (u: string) => u.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const urlPart = bookingUrl ? `(?:${esc(bookingUrl)}|https?:\\/\\/(?:calendly\\.com|cal\\.com)\\S*)` : 'https?:\\/\\/(?:calendly\\.com|cal\\.com)\\S*'
  // "…30 minutos aquí: https://… — cada semana…" → "…30 minutos. Cada semana…" (el botón reemplaza al enlace)
  const urlRe = new RegExp(`\\s*(?:aquí|acá)?\\s*:?\\s*${urlPart}\\s*(?:[—–-]\\s*)?([a-záéíóúñ])?`, 'gi')
  // "Puedes agendar aquí: https://…" → se quita la frase completa (el botón ya hace ese trabajo).
  const askRe = new RegExp(`\\s*(?:Puedes\\s+)?(?:agendar|agenda|reservar|reserva)[^.!?:]{0,60}?(?:aquí|acá)?\\s*:?\\s*${urlPart}\\s*\\.?`, 'gi')
  const clean = (t: string) =>
    humanize(
      t.replace(askRe, '. ')
        .replace(urlRe, (_m, ch?: string) => '. ' + (ch ? ch.toUpperCase() : ''))
        .replace(/\.{2,}/g, '.')
        .replace(/\.\s*\./g, '.')
        .replace(/[ \t]{2,}/g, ' ')
        .trim()
    )

  const paras = bodyRaw
    .replace(/\r\n/g, '\n')
    .trim()
    .replace(/^(hola|estimad[oa]|buenos días|buenas tardes)[^,\n]*[,\n]+\s*/i, '')
    .split(/\n{2,}/)
    .map(p => p.trim())
    .filter(Boolean)

  const blocks: IntroBlock[] = []
  for (const p of paras) {
    const lines = p.split('\n').map(l => l.trim()).filter(Boolean)
    if (BULLET.test(lines[0])) {
      const items: string[] = []
      for (const l of lines) {
        if (BULLET.test(l)) items.push(clean(l.replace(BULLET, '')))
        else if (items.length) items[items.length - 1] += ' ' + clean(l)
      }
      const last = blocks[blocks.length - 1]
      if (last?.type === 'list') last.items.push(...items)
      else blocks.push({ type: 'list', items })
    } else {
      blocks.push({ type: 'p', text: clean(lines.join(' ')) })
    }
  }

  const first = blocks[0]?.type === 'p' ? (blocks.shift() as { type: 'p'; text: string }).text : ''
  const lastBlock = blocks[blocks.length - 1]
  const closing = lastBlock?.type === 'p' ? (blocks.pop() as { type: 'p'; text: string }).text : ''
  return { blocks, lead: first, closing, metrics }
}
