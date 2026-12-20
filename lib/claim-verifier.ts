import type { SupabaseClient } from '@supabase/supabase-js'
import { callClaude, extractJson } from '@/lib/commercial-generate'
import { fetchSiteText, normalizePublicUrl } from '@/lib/agency-onboarding'

export interface VerificationChange { before: string; after: string; problem: string }
export interface VerificationReview { quote: string; problem: string }
export interface VerificationReport {
  status: 'ok' | 'fixed' | 'review'
  checked_at: string
  changes: VerificationChange[]
  review: VerificationReview[]
}

type Row = Record<string, unknown>

/** Campos del prospecto cuya ortografía se corrige y se guarda en la propuesta. */
export type FieldFixes = Partial<Record<'prospect_title' | 'prospect_industry', string>>

// Distancia de edición: una corrección de ortografía se parece al original; un cambio de fondo no pasa.
function editDistance(a: string, b: string): number {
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
const INTERNAL_PHRASES = /como lo (?:dic[ea]n?|indica[n]?|se[ñn]ala[n]?|menciona[n]?) en su (?:propio )?sitio|seg[uú]n (?:su|el) sitio (?:web|oficial)|en su (?:propio )?sitio (?:web )?(?:dic[ea]n?|indica[n]?|se[ñn]ala[n]?)|fuentes que (?:t[uú]|usted) (?:apruebas?|cargas?|subes?)|si el dato no est[aá] en las? fuentes|no rellena lo que no sabe|nuestro verificador|verificamos (?:cada|las|los|que)|datos (?:revisados|verificados) contra/i

// Funciones de cumplimiento, auditoría o seguridad: si el texto las menciona y la base de la agencia no, se pide revisión humana.
const SENSITIVE_CLAIMS: { re: RegExp; term: RegExp; label: string }[] = [
  { re: /auditor|auditor[ií]a|bit[aá]cora|registro de (?:cada )?cambio|queda(?:n)? registrad|trazabilidad/i, term: /auditor|bit[aá]cora|registro de|registrad|trazabilidad/, label: 'auditoría o registro de cambios' },
  { re: /\bNDA\b|acuerdo de confidencialidad|aceptaci[oó]n de confidencialidad/i, term: /\bnda\b|confidencialidad/, label: 'confidencialidad o NDA' },
  { re: /SOC ?2|ISO ?27001|GDPR|LFPDPPP|certificaci[oó]n|cifrad|encript|residencia de datos|\bSSO\b|SAML/i, term: /soc ?2|iso ?27001|gdpr|lfpdppp|certificaci|cifrad|encript|residencia de datos|\bsso\b|saml/, label: 'seguridad, certificaciones o privacidad' },
  { re: /(?:aprueba|aprobaci[oó]n|devuelve)[^.]{0,60}(?:Cumplimiento|legal|jur[ií]dico)|(?:Cumplimiento|legal|jur[ií]dico)[^.]{0,60}(?:aprueba|aprobaci[oó]n|devuelve)/i, term: /aprobaci|aprueba|flujo de aprob/, label: 'flujo de aprobación de Cumplimiento o legal' },
  { re: /vencimiento (?:del|de) enlace|caduc|expira(?:ci[oó]n)? del enlace|espacio privado|due diligence|DDQ/i, term: /vencimiento|caduc|expira|espacio privado|due diligence|ddq/, label: 'enlaces con vencimiento, espacios privados o cuestionarios' },
  { re: /integraci[oó]n(?:es)? con (?:tu |su )?(?:CRM|HubSpot|Salesforce)|se integra con/i, term: /integraci|crm|hubspot|salesforce/, label: 'integraciones con CRM' },
]

// Texto de respaldo sin ids ni fechas de registro, cuyos dígitos harían pasar cifras como 25 o 40.
const supportText = (v: unknown): string =>
  JSON.stringify(v, (k, val) => (k === 'id' || k.endsWith('_id') || k === 'created_at' || k === 'updated_at' ? undefined : val)).toLowerCase()

const digitsOf = (s: string): Set<string> =>
  new Set((s.match(/\d[\d.,]*\d|\d/g) ?? []).map(n => n.replace(/[.,]/g, '')))

const norm = (s: string) => s.replace(/\s+/g, ' ').trim()

// Limpia lo que queda al quitar una frase: renglones de lista vacíos, bloque de métricas sin renglones, espacios y saltos de más.
function tidyText(t: string): string {
  let out = t
    .replace(/^[ \t]*[-•][ \t]*\|?[^\S\n]*$/gm, '')
    .replace(/[ \t]+\n/g, '\n').replace(/ {2,}/g, ' ')
  out = out.replace(/\n*---METRICAS---\s*$/i, '')
  out = out.replace(/\n{3,}/g, '\n\n')
  // Dentro del bloque de métricas no quedan renglones en blanco; si no queda ninguno, se quita el bloque.
  out = out.replace(/---METRICAS---\n([\s\S]*)$/i, (_m, rest: string) => {
    const lines = rest.split('\n').map(l => l.trim()).filter(Boolean)
    return lines.length ? `---METRICAS---\n${lines.join('\n')}` : ''
  })
  return out.replace(/\n{3,}/g, '\n\n').trimEnd()
}

// Cuenta señales de redacción rota (puntuación huérfana) para no aplicar arreglos que dejen el texto mal.
const brokenCount = (t: string): number =>
  (t.match(/(^|\n)\s*[,;.)]/g) ?? []).length + (t.match(/[,;]\s*(?:y|o|e|pero)?\s*\./g) ?? []).length +
  (t.match(/,\s*,/g) ?? []).length + (t.match(/\s[,.;](?=\s|$)/g) ?? []).length

const SYSTEM = `Eres un verificador de hechos para propuestas comerciales que una agencia enviará a un prospecto real. Tu único trabajo es encontrar afirmaciones FACTUALES que no estén respaldadas por las FUENTES que te doy, para que no se envíe nada inventado.

También cuentan las generalizaciones sobre cómo se comporta un mercado, una ciudad o un público (p. ej. "la gente en Guadalajara decide dónde comer en Instagram", "los restaurantes suelen…") cuando se presentan como hecho y no están en las fuentes.

Cuenta como afirmación factual verificable: cifras, porcentajes, estadísticas, montos, fechas, plazos, duraciones (p. ej. "llamada de 20 minutos"), garantías, resultados, nombres de clientes o casos, afirmaciones sobre el mercado o una ciudad, afirmaciones sobre la agencia (servicios, experiencia, equipo, condiciones) y afirmaciones sobre el prospecto (su situación, su historia, lo que ya intentó).

Lo respaldado es lo que aparece en las FUENTES: base de la agencia (servicios, precios, casos, objeciones, proceso, términos), datos y notas del prospecto, texto de su sitio web y datos de mercado con fuente. Una estadística externa solo es válida si la MISMA cifra aparece en los datos de mercado con fuente.

NO marques: argumentos persuasivos, opiniones razonables, conclusiones lógicas, transiciones, llamadas a la acción ni redacción comercial que no afirme un hecho concreto. Un caso de éxito de la agencia puede mencionarse si está en las fuentes y no se nombra al cliente. Sé preciso: es mejor marcar pocas cosas reales que muchas dudosas.

REGLAS ESTRICTAS ADICIONALES (también son problemas):

A) CAPACIDADES DEL PRODUCTO Y TEMAS LEGALES. Todo lo que el texto diga que el servicio o producto de la agencia HACE (funciones, flujos de trabajo, aprobaciones, bitácoras o registros para auditores, cumplimiento, seguridad, privacidad, confidencialidad, NDA, certificaciones, integraciones, caducidad de enlaces, espacios con varios documentos, cuestionarios de due diligence, avisos legales por país, residencia de datos, etc.) debe estar escrito en la base de la agencia. Si la base dice que algo NO existe, o no menciona esa función, y el texto la promete: es "legal" (el mayor nivel de gravedad). Que el PROSPECTO tenga un área de Cumplimiento, un proceso de aprobación o requisitos regulatorios es contexto del prospecto y no es problema; lo que no puede hacerse es prometer que el producto de la agencia los resuelve si la base no lo respalda. En "fix" reescribe la oración diciendo SOLO lo que la base sí respalda (por ejemplo, que la propuesta sale con la marca de la agencia y pasa por una revisión previa al envío), o usa "" si no hay nada cierto que decir. Nunca sustituyas una promesa de cumplimiento, auditoría o seguridad por otra parecida. Si el prospecto pidió o espera esa función y la base no la respalda, no la calles: el "fix" reconoce con honestidad que no se puede asegurar y lleva el tema a conversación ("conviene platicarlo en una llamada para confirmar si aplica a tu caso"), sin inventar fechas ni "próximamente".

B) RESULTADOS PROMETIDOS. Porcentajes de mejora, reducciones de tiempo, ahorros o tasas de éxito que se presenten como lo que logrará la agencia (incluidos los renglones del bloque ---METRICAS---) son "invented" salvo que la misma cifra aparezca en los casos de éxito de la base, o sea una meta que el propio prospecto dijo y el texto la presente como "tu meta". Una cifra que el prospecto dijo (volumen, tiempos actuales, tamaño de equipo) sí está respaldada.

C) LENGUAJE DE PROCESO INTERNO. Ninguna persona escribiría en una propuesta que se verifican fuentes o que se revisó un sitio web. Marca como "internal" frases como "como lo dicen en su propio sitio", "según su sitio web", "en sus palabras publicadas", "las fuentes que tú apruebas", "si el dato no está en las fuentes", "no rellena lo que no sabe", "verificamos", "nuestro verificador", "datos revisados contra tu información". El "fix" quita la referencia al proceso y conserva la idea de forma natural (por ejemplo, "ustedes piensan y actúan a largo plazo"), o es "" si sobra.

D) CONDICIONES COMERCIALES Y PILOTO. Gratuidad, descuentos, pilotos y plazos deben tener exactamente el alcance de la base (a cuántos usuarios, por cuánto tiempo, qué incluye). Si la base dice que el primer mes es gratis para 1 usuario, el texto no puede dar a entender que un equipo de varios usuarios entra sin costo: debe aclarar que es para 1 usuario y que los usuarios adicionales se cotizan por separado. Que el prospecto pida un piloto de N usuarios es contexto del prospecto, no una oferta de la agencia.

E) ORTOGRAFÍA DE LOS DATOS DEL PROSPECTO. Revisa "cargo" e "industria" del bloque de datos del prospecto. Si hay una falta de ortografía o de captura evidente (por ejemplo "Directoara de comrcial"), devuélvela en "spelling" con la forma correcta y bien escrita en español, con mayúsculas de título en un cargo ("Directora Comercial"). Respeta el género que sugiere el nombre del prospecto. No cambies nombres de personas ni de empresas, ni reformules algo que ya está bien escrito.

Para cada problema devuelve:
- "quote": una o varias ORACIONES COMPLETAS copiadas literalmente del texto, desde la primera palabra de la oración hasta su punto final (máx. 400 caracteres). Nunca un fragmento a mitad de oración. Debe aparecer tal cual.
- "problem": en una frase corta, qué no tiene respaldo.
- "fix": oración(es) completa(s) y bien puntuada(s) que REEMPLAZAN exactamente a "quote": mismo tono, sin la afirmación sin respaldo, sin añadir cifras, fechas, hechos ni generalizaciones nuevas sobre el mercado o el público (no sustituyas una afirmación sin respaldo por otra parecida). Si la idea ya está dicha en una oración vecina, usa "". Debe leerse natural entre las oraciones vecinas. Si la oración sobra sin ella, usa "".
- "severity": "invented" si es una cifra, estadística, plazo, fecha o hecho concreto sin respaldo; "weak" si es una afirmación general sin respaldo; "legal" si promete una función de cumplimiento, auditoría, seguridad, confidencialidad o legal (o cualquier capacidad que la base no respalda); "internal" si es lenguaje de proceso interno.

Cuando la oración sea un renglón de una lista (empieza con "- ") o del bloque ---METRICAS---, "quote" es el texto del renglón sin el guion inicial.

Responde SOLO un JSON: {"issues":[{"quote":"...","problem":"...","fix":"...","severity":"invented"}],"spelling":[{"field":"prospect_title","before":"...","after":"..."}]}. Si no hay problemas: {"issues":[],"spelling":[]}. "field" solo puede ser "prospect_title" o "prospect_industry".`

async function loadSources(service: SupabaseClient, p: Row): Promise<{ support: string; kbSupport: string; prompt: string }> {
  const clientId = String(p.client_id)
  const [client, brand, products, pricing, pains, objections, stories, process] = await Promise.all([
    service.from('clients').select('company_name, industry, website, contact_name').eq('id', clientId).maybeSingle(),
    service.from('brand_voice').select('about_agency, competitive_differentiators, price_context, standard_terms, proposal_style_notes').eq('client_id', clientId).maybeSingle(),
    service.from('products').select('name, description, category').eq('client_id', clientId).eq('is_active', true),
    service.from('pricing').select('product_id, price_type, price_amount, price_min, price_max, currency, billing_period, includes, excludes, negotiable, notes').eq('client_id', clientId),
    service.from('pain_points').select('pain, impact').eq('client_id', clientId).limit(20),
    service.from('objections').select('objection, response').eq('client_id', clientId).limit(20),
    service.from('success_stories').select('problem, solution, result, relevant_for_industry').eq('client_id', clientId).limit(20),
    service.from('sales_process').select('avg_cycle_days, min_cycle_days, max_cycle_days, typical_steps, decision_makers, sends_quote, negotiation_notes, industry_notes').eq('client_id', clientId).maybeSingle(),
  ])
  const kb = {
    agencia: client.data, voz_y_condiciones: brand.data, servicios: products.data, precios: pricing.data,
    dolores_que_resuelve: pains.data, objeciones: objections.data, casos_de_exito: stories.data, proceso: process.data,
  }
  const prospect = {
    nombre: p.prospect_name, cargo: p.prospect_title, empresa: p.prospect_company, correo: p.prospect_email,
    sitio: p.prospect_website, industria: p.prospect_industry, tamano: p.prospect_company_size,
    notas_y_dolor: p.prospect_pain, servicio_propuesto: p.product,
  }
  let site = ''
  const url = normalizePublicUrl(p.prospect_website)
  if (url) {
    try { site = (await fetchSiteText(url)).slice(0, 12_000) } catch { site = '' }
  }
  const market = Array.isArray(p.market_sources) ? p.market_sources : []
  const support = supportText([kb, prospect, site, market])
  // Para la red de seguridad de funciones sensibles: los párrafos que dicen lo que el producto NO tiene no cuentan como respaldo.
  const positiveNotes = String(brand.data?.proposal_style_notes ?? '').split(/\n{2,}/).filter(para => !/NO TIENE|NO HACE|nunca (?:lo )?prometas/i.test(para)).join('\n\n')
  const kbSupport = supportText({ ...kb, voz_y_condiciones: { ...(brand.data ?? {}), proposal_style_notes: positiveNotes } })
  const prompt = [
    '=== BASE DE LA AGENCIA ===', JSON.stringify(kb),
    '=== DATOS Y NOTAS DEL PROSPECTO ===', JSON.stringify(prospect),
    '=== SITIO WEB DEL PROSPECTO ===', site || '(no disponible)',
    '=== DATOS DE MERCADO CON FUENTE ===', market.length ? JSON.stringify(market) : '(ninguno)',
  ].join('\n')
  return { support, kbSupport, prompt }
}

/** Revisa el texto de una propuesta inicial contra sus fuentes y reescribe lo que no tiene respaldo. */
export async function verifyIntro(
  service: SupabaseClient,
  proposal: Row,
): Promise<{ text: string; emailHtml: string | null; report: VerificationReport; fieldFixes: FieldFixes }> {
  const original = String(proposal.proposal_text ?? '')
  const email = typeof proposal.email_html === 'string' ? proposal.email_html : null
  const { support, kbSupport, prompt } = await loadSources(service, proposal)
  const supportDigits = digitsOf(support)

  const raw = extractJson(await callClaude(SYSTEM, `${prompt}\n\n=== TEXTO A VERIFICAR ===\n${original}`)) as { issues?: unknown; spelling?: unknown }
  const issues = Array.isArray(raw.issues) ? (raw.issues as Row[]) : []
  const spelling = Array.isArray(raw.spelling) ? (raw.spelling as Row[]) : []

  let text = original
  let emailOut = email
  const changes: VerificationChange[] = []
  const review: VerificationReview[] = []

  // Ortografía de los datos del prospecto (cargo, industria): se corrige en el campo y en el texto, y se avisa igual que una cifra.
  const fieldFixes: FieldFixes = {}
  for (const sp of spelling.slice(0, 4)) {
    const field = sp.field === 'prospect_title' || sp.field === 'prospect_industry' ? sp.field : null
    const before = typeof sp.before === 'string' ? sp.before.trim() : ''
    const after = typeof sp.after === 'string' ? sp.after.trim() : ''
    if (!field || !before || !after || before === after) continue
    if (norm(String(proposal[field] ?? '')) !== norm(before)) continue // solo lo que de verdad está guardado
    if (after.length > 80 || editDistance(before.toLowerCase(), after.toLowerCase()) > Math.max(4, Math.ceil(before.length * 0.45))) continue
    fieldFixes[field] = after
    const label = field === 'prospect_title' ? 'el cargo' : 'la industria'
    changes.push({ before, after, problem: `Ortografía: corregimos ${label} del prospecto.` })
    // Si el texto o el correo repiten el error, también se corrige ahí.
    if (text.includes(before)) text = text.split(before).join(after)
    if (emailOut && emailOut.includes(before)) emailOut = emailOut.split(before).join(after)
  }

  for (const it of issues.slice(0, 25)) {
    const quote = typeof it.quote === 'string' ? it.quote : ''
    const problem = typeof it.problem === 'string' ? it.problem.slice(0, 300) : 'Sin respaldo en tus datos'
    const fix = typeof it.fix === 'string' ? it.fix : null
    if (!quote || quote.length < 6) continue
    if (!text.includes(quote)) { review.push({ quote: quote.slice(0, 240), problem }); continue }
    // El arreglo no puede traer cifras nuevas que tampoco tengan respaldo.
    const fixDigits = fix ? [...digitsOf(fix)].filter(d => !supportDigits.has(d) && !digitsOf(quote).has(d)) : []
    if (fix === null || fixDigits.length) { review.push({ quote: quote.slice(0, 240), problem }); continue }
    // Si el arreglo ya existe en el texto, solo se elimina la oración con problema.
    const fixFinal = fix.trim() && norm(text.replace(quote, '')).includes(norm(fix)) ? '' : fix
    const candidate = tidyText(text.replace(quote, fixFinal))
    if (brokenCount(candidate) > brokenCount(text)) { review.push({ quote: quote.slice(0, 240), problem: `${problem} (no se pudo corregir sin romper la redacción; edítalo a mano)` }); continue }
    text = candidate
    if (emailOut && emailOut.includes(quote)) emailOut = emailOut.replace(quote, fixFinal)
    changes.push({ before: quote.slice(0, 400), after: fixFinal.slice(0, 400), problem })
  }

  // Revisión determinista final: cifras que siguen sin respaldo en el texto resultante.
  const leftover = new Set<string>()
  for (const line of text.split('\n')) {
    for (const m of line.matchAll(/\d[\d.,]*\d/g)) {
      if (!supportDigits.has(m[0].replace(/[.,]/g, ''))) leftover.add(norm(line).slice(0, 240))
    }
  }
  for (const q of leftover) {
    if (!review.some(r => r.quote === q)) review.push({ quote: q, problem: 'Contiene una cifra que no aparece en tus datos, notas ni fuentes.' })
  }

  // Red de seguridad determinista (la IA puede dejar pasar algo): lenguaje de proceso interno, funciones sensibles y gratuidad de varios usuarios.
  const sentences = text.split(/(?<=[.!?])\s+|\n+/).map(s => norm(s)).filter(s => s.length > 10)
  const flag = (q: string, problem: string) => { if (!review.some(r => r.quote === q.slice(0, 240))) review.push({ quote: q.slice(0, 240), problem }) }
  for (const s of sentences) {
    if (INTERNAL_PHRASES.test(s)) flag(s, 'Habla del proceso interno de revisión ("según su sitio", "fuentes que apruebas"…). Nadie escribiría eso en una propuesta: reescríbela de forma natural.')
    // Una frase que dice con claridad que algo NO existe es honesta, no una promesa.
    const denies = /\bno (?:existen?|tiene[n]?|tenemos|ofrece[n]?|contamos|est[aá]n? disponibles?|lo hace)\b|\ba[uú]n no\b|\btodav[ií]a no\b|\bhoy no\b/i.test(s)
    for (const c of SENSITIVE_CLAIMS) {
      if (!denies && c.re.test(s) && !c.term.test(kbSupport)) {
        flag(s, `Promete algo de ${c.label} que no aparece en la base de tu agencia. Es un tema legal sensible: confirma que tu producto lo hace de verdad o quítalo antes de enviar.`)
        break
      }
    }
  }
  const paras = text.split(/\n{2,}/)
  paras.forEach((para, i) => {
    const t = para.trim()
    if (t.endsWith(':') && t.length > 20 && (i === paras.length - 1 || !/^\s*-/.test(paras[i + 1]) || /^---METRICAS---/.test(paras[i + 1].trim()))) {
      flag(norm(t), 'Esta frase anuncia una lista, pero la lista ya no está (se quitaron sus puntos por no tener respaldo). Reescríbela o quítala.')
    }
  })
  for (const para of paras) {
    const free = /sin costo|gratis|gratuit/i.test(para)
    const users = [...para.matchAll(/(\d+)\s+usuarios/gi)].map(m => Number(m[1])).filter(n => n > 1)
    if (free && users.length && !/(?:1|un) usuario|adicional|por usuario|cotiz/i.test(para)) {
      flag(norm(para), 'Da a entender que el mes gratis cubre a varios usuarios. El piloto sin costo es para 1 usuario; aclara que los usuarios adicionales se cotizan aparte.')
    }
  }

  const status: VerificationReport['status'] = review.length ? 'review' : changes.length ? 'fixed' : 'ok'
  return { text, emailHtml: emailOut, report: { status, checked_at: new Date().toISOString(), changes, review }, fieldFixes }
}
