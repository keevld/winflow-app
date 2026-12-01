// Correo de bienvenida para quien da de alta el dueño de la plataforma (agencia nueva o usuario nuevo).
// Sale por el mismo webhook de envío de n8n que las propuestas. Es «de mejor esfuerzo»: si falla, el alta ya
// quedó hecha y el panel avisa para poder usar «Reenviar bienvenida».
//
// No lleva un enlace mágico: ese caduca y el correo puede leerse horas después. Lleva un botón a /login con
// el correo ya escrito, y desde ahí la persona pide su enlace fresco con un clic.

const esc = (v: string) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export type WelcomeInput = {
  to: string
  name?: string | null
  agency: string
  role: 'admin' | 'seller'
  /** Dirección pública de la app (appOrigin), nunca la de un despliegue interno. */
  origin: string
}

export function buildWelcomeEmail({ to, name, agency, role, origin }: WelcomeInput) {
  const first = (name ?? '').trim().split(/\s+/)[0]
  const hello = first ? `Hola, ${esc(first)}:` : 'Hola:'
  const loginUrl = `${origin}/login?email=${encodeURIComponent(to)}`

  const steps: [string, string][] =
    role === 'admin'
      ? [
          ['Configura tu agencia (unos 5 minutos)', 'Entra a «Perfil de agencia», pega la dirección de tu sitio web y Winflow te propone tu marca, tus servicios y tu estilo. Tú revisas y eliges qué guardar: nada se guarda sin tu clic.'],
          ['Revisa tus productos y precios', 'En ese mismo perfil. Con eso las propuestas usan tus cifras reales.'],
          ['Haz tu primera propuesta', 'En «Propuestas», crea una nueva propuesta comercial y pega las notas de una llamada real con un cliente. Winflow la redacta; tú la revisas y la envías.'],
        ]
      : [
          ['Haz tu primera propuesta', `En «Propuestas», crea una nueva propuesta comercial y pega las notas de una llamada con un cliente. Winflow la redacta con la marca de ${esc(agency)}; tú la revisas y la envías.`],
        ]

  const stepsHtml = steps
    .map(
      ([title, text], i) => `<tr>
        <td style="vertical-align:top;padding:0 14px 16px 0;width:28px"><div style="width:28px;height:28px;border-radius:50%;background:#173a4c;color:#ffffff;font-weight:bold;font-size:14px;line-height:28px;text-align:center">${i + 1}</div></td>
        <td style="padding:0 0 16px 0;font-size:15px;line-height:1.5;color:#1b1a18"><strong>${title}</strong><br><span style="color:#4a4a45">${text}</span></td>
      </tr>`
    )
    .join('')

  const pilotLine =
    role === 'admin'
      ? `<p style="margin:0 0 18px;font-size:15px;line-height:1.55;color:#1b1a18">Ya tienes acceso al piloto de Winflow para <strong>${esc(agency)}</strong>. Tu piloto empieza hoy: el primer mes es gratis y sin tarjeta.</p>`
      : `<p style="margin:0 0 18px;font-size:15px;line-height:1.55;color:#1b1a18">Ya tienes acceso a Winflow con la cuenta de <strong>${esc(agency)}</strong>.</p>`

  const html = `<div style="background:#f4efe6;padding:24px 12px;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;border-collapse:collapse">
    <tr><td style="background:#173a4c;padding:24px 32px;border-radius:16px 16px 0 0">
      <img src="${esc(origin)}/brand/winflow-mark-light.png" width="44" alt="" style="vertical-align:middle;border:0">
      <img src="${esc(origin)}/brand/winflow-word-light.png" width="104" alt="Winflow" style="vertical-align:middle;border:0;margin-left:10px">
    </td></tr>
    <tr><td style="background:#ffffff;padding:32px 32px 28px;border-radius:0 0 16px 16px">
      <p style="margin:0 0 6px;font-size:22px;font-weight:bold;color:#173a4c">Te damos la bienvenida a Winflow</p>
      <p style="margin:0 0 18px;font-size:15px;line-height:1.55;color:#1b1a18">${hello}</p>
      ${pilotLine}
      <p style="margin:0 0 28px"><a href="${esc(loginUrl)}" style="display:inline-block;background:#173a4c;color:#ffffff;text-decoration:none;font-weight:bold;font-size:16px;padding:14px 28px;border-radius:999px">Entrar a Winflow</a></p>
      <p style="margin:0 0 22px;font-size:13px;line-height:1.55;color:#6a645c">Al pulsar el botón, toca «Enviarme el enlace» y te llegará a este correo un enlace de acceso (sin contraseñas). Ábrelo en el mismo navegador. Por seguridad ese enlace caduca pasado un rato: si ya caducó, vuelve a pulsar el botón de arriba y pide uno nuevo.</p>
      <p style="margin:0 0 14px;font-size:16px;font-weight:bold;color:#173a4c">Tus primeros pasos</p>
      <table role="presentation" cellpadding="0" cellspacing="0">${stepsHtml}</table>
      <p style="margin:8px 0 22px;font-size:14px;line-height:1.55;color:#4a4a45">Dos cosas para que vayas con confianza: Winflow no envía nada sin que tú lo apruebes, y el seguimiento automático viene apagado hasta que tú lo actives.</p>
      <p style="margin:0;font-size:15px;line-height:1.55;color:#1b1a18">¿Dudas, o algo no sale como esperabas? Responde a este correo, me llega directo.<br><br>Kevin<br><span style="color:#6a645c">Winflow · winflowapp.com</span></p>
    </td></tr>
  </table>
</div>`

  return { subject: 'Ya puedes entrar a Winflow', html }
}

export async function sendWelcomeEmail(input: WelcomeInput): Promise<boolean> {
  const webhookUrl = process.env.WINFLOW_WEBHOOK_SEND
  const secret = process.env.WINFLOW_WEBHOOK_SECRET
  if (!webhookUrl || !secret) return false
  const { subject, html } = buildWelcomeEmail(input)
  try {
    const res = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Winflow-Secret': secret },
      body: JSON.stringify({
        to: input.to,
        subject,
        html,
        from_name: 'Kevin de Winflow',
        reply_to: process.env.PILOT_NOTIFY_EMAIL || 'kevin.ld@winflowapp.com',
      }),
      signal: AbortSignal.timeout(8000),
    })
    if (!res.ok) console.error('welcome email failed', res.status)
    return res.ok
  } catch (e) {
    console.error('welcome email threw', e)
    return false
  }
}
