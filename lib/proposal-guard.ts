// Reglas compartidas por el verificador de propuestas iniciales y la generación de propuestas comerciales:
// lenguaje de proceso interno, funciones sensibles (cumplimiento, auditoría, seguridad) que la base de la empresa no respalda
// y gratuidad que cubre a más usuarios de los permitidos. No importa nada para poder usarse desde cualquier módulo.

// Distancia de edición: una corrección de ortografía se parece al original; un cambio de fondo no pasa.
export function editDistance(a: string, b: string): number {
  const m = a.length, n = b.length
  const dp: number[] = Array.from({ length: n + 1 }, (_, j) => j)
  for (let i = 1; i <= m; i++) {
    let prev = dp[0]
    dp[0] = i
    for (let j = 1; j <= n; j++) {
      const tmp = dp[j]
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1))
      prev = tmp
    }
  }
  return dp[n]
}

// Frases que delatan el proceso interno: nadie las escribiría en una propuesta.
export const INTERNAL_PHRASES = /como lo (?:dic[ea]n?|indica[n]?|se[ñn]ala[n]?|menciona[n]?) en su (?:propio )?sitio|seg[uú]n (?:su|el) sitio (?:web|oficial)|en su (?:propio )?sitio (?:web )?(?:dic[ea]n?|indica[n]?|se[ñn]ala[n]?)|fuentes que (?:t[uú]|usted) (?:apruebas?|cargas?|subes?)|si el dato no est[aá] en las? fuentes|no rellena lo que no sabe|nuestro verificador|verificamos (?:cada|las|los|que)|datos (?:revisados|verificados) contra/i

// Funciones de cumplimiento, auditoría o seguridad: si el texto las menciona y la base de la empresa no, se pide revisión humana.
export const SENSITIVE_CLAIMS: { re: RegExp; term: RegExp; label: string }[] = [
  { re: /auditor|auditor[ií]a|bit[aá]cora|registro de (?:cada )?cambio|queda(?:n)? registrad|trazabilidad/i, term: /auditor|bit[aá]cora|registro de|registrad|trazabilidad/, label: 'auditoría o registro de cambios' },
  { re: /\bNDA\b|acuerdo de confidencialidad|aceptaci[oó]n de confidencialidad/i, term: /\bnda\b|confidencialidad/, label: 'confidencialidad o NDA' },
  { re: /SOC ?2|ISO ?27001|GDPR|LFPDPPP|certificaci[oó]n|cifrad|encript|residencia de datos|\bSSO\b|SAML/i, term: /soc ?2|iso ?27001|gdpr|lfpdppp|certificaci|cifrad|encript|residencia de datos|\bsso\b|saml/, label: 'seguridad, certificaciones o privacidad' },
  { re: /(?:aprueba|aprobaci[oó]n|devuelve)[^.]{0,60}(?:Cumplimiento|legal|jur[ií]dico)|(?:Cumplimiento|legal|jur[ií]dico)[^.]{0,60}(?:aprueba|aprobaci[oó]n|devuelve)/i, term: /aprobaci|aprueba|flujo de aprob/, label: 'flujo de aprobación de Cumplimiento o legal' },
  { re: /vencimiento (?:del|de) enlace|caduc|expira(?:ci[oó]n)? del enlace|espacio privado|due diligence|DDQ/i, term: /vencimiento|caduc|expira|espacio privado|due diligence|ddq/, label: 'enlaces con vencimiento, espacios privados o cuestionarios' },
  { re: /integraci[oó]n(?:es)? con (?:tu |su )?(?:CRM|HubSpot|Salesforce)|se integra con/i, term: /integraci|crm|hubspot|salesforce/, label: 'integraciones con CRM' },
]


/** Párrafos de la nota de estilo que dicen lo que el producto NO tiene no cuentan como respaldo de una función. */
export function positiveNotes(notes: unknown): string {
  return String(notes ?? '').split(/\n{2,}/).filter(para => !/NO TIENE|NO HACE|nunca (?:lo )?prometas/i.test(para)).join('\n\n')
}

// Una frase que dice con claridad que algo NO existe es honesta, no una promesa.
const DENIES = /\bno (?:existen?|tiene[n]?|tenemos|ofrece[n]?|contamos|est[aá]n? disponibles?|lo hace)\b|\ba[uú]n no\b|\btodav[ií]a no\b|\bhoy no\b/i

export interface RiskFinding { quote: string; problem: string }

const squash = (t: string) => t.replace(/\s+/g, ' ').trim()

/** Red de seguridad determinista: frases que delatan el proceso interno, promesas sensibles sin respaldo y mes gratis para varios usuarios. */
export function scanRisk(text: string, kbSupport: string): RiskFinding[] {
  const out: RiskFinding[] = []
  const add = (q: string, problem: string) => { const quote = q.slice(0, 240); if (!out.some(r => r.quote === quote)) out.push({ quote, problem }) }
  const sentences = text.split(/(?<=[.!?])\s+|\n+/).map(squash).filter(s => s.length > 10)
  for (const s of sentences) {
    if (INTERNAL_PHRASES.test(s)) add(s, 'Habla del proceso interno de revisión ("según su sitio", "fuentes que apruebas"…). Nadie escribiría eso en una propuesta: reescríbela de forma natural.')
    const denies = DENIES.test(s)
    for (const c of SENSITIVE_CLAIMS) {
      if (!denies && c.re.test(s) && !c.term.test(kbSupport)) {
        add(s, `Promete algo de ${c.label} que no aparece en la base de tu empresa. Es un tema legal sensible: confirma que tu producto lo hace de verdad o quítalo antes de enviar.`)
        break
      }
    }
  }
  for (const para of text.split(/\n{2,}/)) {
    const free = /sin costo|gratis|gratuit/i.test(para)
    const users = [...para.matchAll(/(\d+)\s+usuarios/gi)].map(m => Number(m[1])).filter(n => n > 1)
    if (free && users.length && !/(?:1|un) usuario|adicional|por usuario|cotiz/i.test(para)) {
      add(squash(para), 'Da a entender que el mes gratis cubre a varios usuarios. El piloto sin costo es para 1 usuario; aclara que los usuarios adicionales se cotizan aparte.')
    }
  }
  return out
}
