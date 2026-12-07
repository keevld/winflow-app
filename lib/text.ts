import { inkColor, isHex, onColor } from './color'

// Capitaliza la primera letra respetando el resto del texto (no fuerza minúsculas
// para no romper siglas como "SEO" o "UGC").
export function capitalizeFirst(s: string): string {
  const t = s.trim().replace(/\s+/g, ' ')
  if (!t) return t
  return t.charAt(0).toLocaleUpperCase('es') + t.slice(1)
}

// Limpieza básica del HTML del correo: quita scripts, iframes/objetos, manejadores
// on* y URLs javascript:. Defensa en profundidad: además se muestra en iframe sandbox.
export function sanitizeEmailHtml(html: string): string {
  return html
    .replace(/<\s*(script|iframe|object|embed|style\s+[^>]*onload)[\s\S]*?<\s*\/\s*\1\s*>/gi, '')
    .replace(/<\s*(script|iframe|object|embed)[^>]*>/gi, '')
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(href|src)\s*=\s*("|')?\s*javascript:[^"'>\s]*("|')?/gi, '$1="#"')
}

// Nombres propios: "ana garcía" -> "Ana García" (conserva partículas como "de", "del", "la").
const PARTICLES = new Set(['de', 'del', 'la', 'las', 'los', 'y', 'van', 'von', 'da', 'di'])
export function titleCase(s: string): string {
  return s
    .trim()
    .replace(/\s+/g, ' ')
    .split(' ')
    .map((w, i) => {
      const lower = w.toLocaleLowerCase('es')
      if (i > 0 && PARTICLES.has(lower)) return lower
      return w === w.toLocaleUpperCase('es') && w.length > 1 && /[a-z]/i.test(w) && w.length <= 3
        ? w // siglas cortas (ej. "JP")
        : lower.charAt(0).toLocaleUpperCase('es') + lower.slice(1)
    })
    .join(' ')
}

// Pone el botón grande "Ver la propuesta" (enlace con seguimiento) en el correo y baja de rango el botón de agendar.
// Objetivo: que casi todos abran la propuesta en línea (más visual) y no el PDF. El correo que escribe la IA trae un
// único botón de acción (agendar / escribir): ese botón pasa a ser un enlace secundario y el principal es la propuesta.
// Si el usuario editó el correo y no hay botón que reemplazar, el botón grande va antes del pie o antes de </body>.
export function injectViewLink(html: string, url: string, color: string): string {
  const safeUrl = url.replace(/"/g, '%22')
  if (html.includes(`href="${safeUrl}"`)) return html // ya lleva el botón
  const brand = isHex(color) ? color : '#111827'
  const ink = inkColor(brand)
  const on = onColor(brand)

  const big =
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 10px"><tr>` +
    `<td align="center" bgcolor="${brand}" style="background:${brand};border-radius:12px">` +
    `<a href="${safeUrl}" target="_blank" style="display:block;padding:19px 28px;font-size:18px;font-weight:700;line-height:1.2;color:${on};text-decoration:none">Ver la propuesta &rarr;</a>` +
    `</td></tr></table>` +
    `<p style="margin:0 0 22px;font-size:13px;line-height:1.5;color:#6b7280;text-align:center">Se abre en tu navegador. No tienes que descargar nada.</p>`

  // El botón de acción que escribió la IA (el único con display:inline-block).
  const cta = html.match(/<a\b[^>]*display:\s*inline-block[^>]*>[\s\S]*?<\/a>/i)
  const href = cta?.[0].match(/href="([^"]+)"/i)?.[1]
  if (cta && href && href !== safeUrl) {
    const label = cta[0]
      .replace(/<[^>]+>/g, '')
      .replace(/\s*(→|&rarr;|&#8594;)\s*$/i, '')
      .replace(/Escribenos/g, 'Escríbenos')
      .trim()
    const second =
      `<p style="margin:0;text-align:center"><a href="${href}" style="display:inline-block;font-size:14px;font-weight:600;color:${ink};text-decoration:none;padding:10px 20px;border:1px solid #d1d5db;border-radius:8px">${label}</a></p>`
    let out = html.replace(cta[0], () => big + second)
    // La frase de abajo ("¿Prefieres escribirnos?…") queda centrada bajo los botones.
    const foot = out.lastIndexOf('<p style="margin:20px 0 0')
    if (foot !== -1) out = out.slice(0, foot) + '<p style="text-align:center;margin:20px 0 0' + out.slice(foot + '<p style="margin:20px 0 0'.length)
    // La lista decía "En el documento adjunto": ahora apunta a la propuesta en línea.
    return out.replace(/En el documento adjunto/gi, 'En la propuesta')
  }

  const marker = html.lastIndexOf('<p style="margin:20px 0 0')
  if (marker !== -1) return html.slice(0, marker) + big + html.slice(marker)
  const body = html.lastIndexOf('</body>')
  if (body !== -1) return html.slice(0, body) + big + html.slice(body)
  return html + big
}

// Gmail y otros clientes no muestran imágenes incrustadas en base64, y además inflan el correo (lo que empeora el spam).
// Se cambia el primer logo incrustado por una dirección pública.
export function hostEmailLogo(html: string, logoUrl: string): string {
  const safe = logoUrl.replace(/"/g, '%22')
  return html.replace(/src="data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+"/i, `src="${safe}"`)
}

const escHtml = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

// Correo de respaldo para cuando la generación no trajo cuerpo (email_html vacío): saludo corto, una línea de contexto y
// el pie con el marcador que injectViewLink usa para colocar el botón grande "Ver la propuesta". No afirma nada del prospecto.
export function buildFallbackEmail(o: {
  agencyName: string
  prospectName: string | null
  prospectCompany: string | null
  color: string
  logoUrl: string | null
  hasPdf: boolean
}): string {
  const brand = isHex(o.color) ? o.color : '#111827'
  const on = onColor(brand)
  const first = (o.prospectName ?? '').trim().split(/\s+/)[0]
  const hello = first ? `Hola ${escHtml(first)},` : 'Hola,'
  const company = (o.prospectCompany ?? '').trim()
  const lead = company
    ? `Gracias por tu tiempo. Con lo que platicamos preparamos esta propuesta para ${escHtml(company)}.`
    : 'Gracias por tu tiempo. Con lo que platicamos preparamos esta propuesta.'
  const head = o.logoUrl
    ? `<img src="${o.logoUrl.replace(/"/g, '%22')}" alt="${escHtml(o.agencyName)}" height="32" style="display:block;height:32px;width:auto;border:0">`
    : `<span style="font-family:Georgia,'Times New Roman',serif;font-size:21px;color:${on}">${escHtml(o.agencyName)}</span>`
  return `<div style="background:#f3f1ec;padding:28px 12px;font-family:Helvetica,Arial,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:580px;margin:0 auto;border-collapse:collapse">
<tr><td style="background:${brand};padding:24px 32px;border-radius:14px 14px 0 0">${head}</td></tr>
<tr><td style="background:#ffffff;padding:32px 32px 30px;border-radius:0 0 14px 14px;color:#1b1a18;font-size:16px;line-height:1.6">
<p style="margin:0 0 16px">${hello}</p>
<p style="margin:0 0 26px;color:#36322d">${lead}</p>
<p style="margin:20px 0 0;font-size:13px;line-height:1.5;color:#6b7280">${o.hasPdf ? 'También la encuentras adjunta en PDF. ' : ''}Si tienes dudas, responde a este correo.</p>
</td></tr>
<tr><td style="padding:16px 8px 0;text-align:center;font-size:12px;color:#8a847b">${escHtml(o.agencyName)}</td></tr>
</table></div>`
}
