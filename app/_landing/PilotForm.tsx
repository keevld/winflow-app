'use client'

import { useState } from 'react'

export default function PilotForm({ lang = 'es' }: { lang?: 'es' | 'en' }) {
  const en = lang === 'en'
  const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle')
  const [error, setError] = useState('')

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    setState('sending')
    const f = new FormData(e.currentTarget)
    const get = (k: string) => String(f.get(k) ?? '')
    try {
      const res = await fetch('/api/public/pilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          agency_name: get('agency_name'),
          contact_name: get('contact_name'),
          email: get('email'),
          website: get('website'),
          team_size: get('team_size'),
          call_tool: get('call_tool'),
          message: get('message'),
          company_site: get('company_site'),
          consent: f.get('consent') === 'on',
          source: en ? 'landing-en' : 'landing',
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(en ? 'We could not send your request. Please check the form and try again.' : data.error || 'No pudimos enviar tu solicitud. Intenta de nuevo.')
        setState('idle')
        return
      }
      setState('done')
    } catch {
      setError(en ? 'We could not send your request. Check your connection and try again.' : 'No pudimos enviar tu solicitud. Revisa tu conexión e intenta de nuevo.')
      setState('idle')
    }
  }

  if (state === 'done') {
    return (
      <div className="lp-done" role="status">
        <h3>{en ? 'Done, we got your request.' : 'Listo, recibimos tu solicitud.'}</h3>
        <p>{en ? 'We will write to you in the next few days to schedule a short kickoff and load your company details. If you want to get ahead, write to hola@winflowapp.com.' : 'Te escribimos en los próximos días para agendar un arranque corto y cargar los datos de tu empresa. Si quieres adelantar algo, escribe a hola@winflowapp.com.'}</p>
      </div>
    )
  }

  return (
    <form className="lp-form" onSubmit={onSubmit}>
      <div className="lp-row">
        <label>
          <span>{en ? 'Company name' : 'Nombre de la empresa'}</span>
          <input name="agency_name" required maxLength={120} autoComplete="organization" />
        </label>
        <label>
          <span>{en ? 'Your name' : 'Tu nombre'}</span>
          <input name="contact_name" required maxLength={120} autoComplete="name" />
        </label>
      </div>
      <div className="lp-row">
        <label>
          <span>{en ? 'Email' : 'Correo'}</span>
          <input name="email" type="email" required maxLength={320} autoComplete="email" />
        </label>
        <label>
          <span>{en ? 'Website' : 'Sitio web'} <span className="lp-opt">{en ? '(optional)' : '(opcional)'}</span></span>
          <input name="website" maxLength={300} placeholder={en ? 'yourcompany.com' : 'tuempresa.com'} autoComplete="url" />
        </label>
      </div>
      <div className="lp-row">
        <label>
          <span>{en ? 'Team size' : 'Tamaño del equipo'}</span>
          <select name="team_size" defaultValue="">
            <option value="">{en ? 'Choose an option' : 'Elige una opción'}</option>
            <option value="1">{en ? 'Just me' : 'Solo yo'}</option>
            <option value="2-5">{en ? '2 to 5 people' : '2 a 5 personas'}</option>
            <option value="6-15">{en ? '6 to 15 people' : '6 a 15 personas'}</option>
            <option value="16+">{en ? '16 or more' : '16 o más'}</option>
          </select>
        </label>
        <label>
          <span>{en ? 'How do you record your calls?' : '¿Cómo registras tus llamadas?'}</span>
          <select name="call_tool" defaultValue="">
            <option value="">{en ? 'Choose an option' : 'Elige una opción'}</option>
            <option value="notas">{en ? 'I take notes by hand' : 'Tomo notas a mano'}</option>
            <option value="meet">Google Meet</option>
            <option value="zoom">Zoom</option>
            <option value="teams">Microsoft Teams</option>
            <option value="transcriptor">{en ? 'I use a transcription tool (Fireflies, Otter, tl;dv or other)' : 'Uso un transcriptor (Fireflies, Otter, tl;dv u otro)'}</option>
            <option value="whatsapp">{en ? 'WhatsApp or phone, no record' : 'Por WhatsApp o teléfono, sin registro'}</option>
            <option value="otro">{en ? 'Other' : 'Otro'}</option>
          </select>
        </label>
      </div>
      <label>
        <span>{en ? 'Anything you want to tell us?' : '¿Algo que quieras contarnos?'} <span className="lp-opt">{en ? '(optional)' : '(opcional)'}</span></span>
        <textarea name="message" rows={3} maxLength={1000} placeholder={en ? 'For example: how many proposals you send per month, or what slows you down when closing.' : 'Por ejemplo: cuántas propuestas envías al mes o qué te frena hoy al cerrar.'} />
      </label>
      {/* Honeypot: las personas no lo ven; los bots sí lo rellenan. */}
      <div className="lp-hp" aria-hidden="true">
        <label>
          {en ? 'Do not fill in' : 'No llenar'}
          <input name="company_site" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <label className="lp-check">
        <input name="consent" type="checkbox" required />
        <span>
          {en ? 'I agree that Winflow may use this information to contact me about the pilot, as described in the ' : 'Acepto que Winflow use estos datos para contactarme sobre el piloto, según el '}
          <a href="/privacidad" target="_blank" rel="noopener">{en ? 'privacy notice (in Spanish)' : 'aviso de privacidad'}</a>.
        </span>
      </label>
      {error && <p className="lp-error" role="alert">{error}</p>}
      <button className="lp-btn lp-btn-primary" type="submit" disabled={state === 'sending'}>
        {state === 'sending' ? (en ? 'Sending…' : 'Enviando…') : en ? 'Request pilot' : 'Solicitar piloto'}
      </button>
    </form>
  )
}
