'use client'

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'

// Versión en inglés de ProcessDemo (copia con los textos traducidos; no se sincroniza sola con la versión en español).
// Recorrido animado del proceso: se reproduce solo, paso a paso, como un video corto,
// y también se puede recorrer con clics. Solo se detiene con el botón de pausa (no al pasar el cursor:
// la sección ocupa casi toda la pantalla y el cursor suele quedar encima). Las pantallas son ilustrativas (empresa de ejemplo).

const STEP_MS = 13000
// Las animaciones internas se alargan para llenar el tiempo de cada paso y que dé tiempo a leer.
const SLOW = 2
const ms = (v: number) => `${Math.round(v * SLOW)}ms`

type Step = { key: string; title: string; text: string; soon?: boolean }

const STEPS: Step[] = [
  {
    key: 'empresa',
    title: 'You fill in your company details',
    text: 'Logo, colors, services, prices and success stories. You only do it once.',
  },
  {
    key: 'voz',
    title: 'We learn how you write',
    text: 'Your tone of voice and your past proposals. The more you give it, the more it sounds like you.',
  },
  {
    key: 'cliente',
    title: 'You fill in your client’s details, only the first time',
    text: 'Who they are, what they need and their website, which Winflow reads for you. It stays saved for their next proposals.',
  },
  {
    key: 'llamada',
    title: 'You have your call or video call',
    text: 'Coming soon: you connect Zoom, Meet or Teams and the proposal writes itself when you hang up, with nothing to upload. Today you paste your notes or the transcript.',
    soon: true,
  },
  {
    key: 'redacta',
    title: 'Winflow writes and verifies',
    text: 'It writes the proposal in your voice and runs a second check on figures and deadlines.',
  },
  {
    key: 'envia',
    title: 'You send and follow up',
    text: 'You approve. Your client gets a link and a PDF, and the follow-ups go out on their own.',
  },
]

// Aparición escalonada: cada pieza entra con un retraso (en ms).
function In({ d, children, className = '', as: Tag = 'div' }: { d: number; children?: ReactNode; className?: string; as?: 'div' | 'span' | 'li' | 'p' }) {
  return (
    <Tag className={`wd-in ${className}`} style={{ '--d': ms(d) } as CSSProperties}>
      {children}
    </Tag>
  )
}

// Texto que se «escribe» solo.
function Type({ d, children, n }: { d: number; children: string; n?: number }) {
  const len = n ?? children.length
  return (
    <span className="wd-type" style={{ '--d': ms(d), '--n': len, '--t': ms(Math.min(1600, len * 45)) } as CSSProperties}>
      {children}
    </span>
  )
}

function Scene({ step }: { step: string }) {
  switch (step) {
    case 'empresa':
      return (
        <div className="wd-scene">
          <p className="wd-h">Company profile</p>
          <div className="wd-row">
            <In d={200} className="wd-logo wd-pop">EB</In>
            <div className="wd-stack">
              <span className="wd-field"><Type d={500}>Estudio Brújula</Type></span>
              <span className="wd-field wd-field-s"><Type d={1100}>Marketing for local businesses</Type></span>
            </div>
          </div>
          <In d={1700} as="p" className="wd-l">Brand colors</In>
          <div className="wd-swatches">
            <In d={1900} className="wd-pop" as="span"><i style={{ background: '#1f3a5f' }} /></In>
            <In d={2050} className="wd-pop" as="span"><i style={{ background: '#e0a458' }} /></In>
            <In d={2200} className="wd-pop" as="span"><i style={{ background: '#f4efe6' }} /></In>
            <In d={2350} className="wd-pop" as="span"><i style={{ background: '#2b2b2b' }} /></In>
          </div>
          <In d={2700} as="p" className="wd-l">Services and prices</In>
          <ul className="wd-list">
            <In d={2900} as="li"><span>Social media</span><b>from $9,500 MXN/month</b></In>
            <In d={3150} as="li"><span>Ad campaigns</span><b>from $6,000 MXN/month</b></In>
            <In d={3400} as="li"><span>Website</span><b>$14,500 MXN one-time</b></In>
          </ul>
          <In d={4000} className="wd-toast"><i className="wd-ok" />Profile saved. You only do this once.</In>
        </div>
      )
    case 'voz':
      return (
        <div className="wd-scene">
          <p className="wd-h">Your voice</p>
          <div className="wd-docs">
            <In d={200} className="wd-doc"><i /><span>A proposal you already sent</span><em className="wd-scan" style={{ '--d': ms(700) } as CSSProperties} /></In>
            <In d={450} className="wd-doc"><i /><span>One of your success stories</span><em className="wd-scan" style={{ '--d': ms(1300) } as CSSProperties} /></In>
            <In d={700} className="wd-doc"><i /><span>How you write to a client</span><em className="wd-scan" style={{ '--d': ms(1900) } as CSSProperties} /></In>
          </div>
          <In d={2500} as="p" className="wd-l">What we learned about you</In>
          <div className="wd-tags">
            <In d={2700} className="wd-pop" as="span">Friendly with clients</In>
            <In d={2900} className="wd-pop" as="span">Short sentences</In>
            <In d={3100} className="wd-pop" as="span">No jargon</In>
            <In d={3300} className="wd-pop" as="span">You close with a question</In>
            <In d={3500} className="wd-pop" as="span">Warm and direct</In>
          </div>
          <In d={3900} className="wd-meter"><span>How much it sounds like you</span><b><i /></b></In>
          <In d={4700} className="wd-toast"><i className="wd-ok" />The more you load, the better it writes.</In>
        </div>
      )
    case 'cliente':
      return (
        <div className="wd-scene">
          <p className="wd-h">New proposal</p>
          <div className="wd-form">
            <In d={200}><label>Name</label><span className="wd-field"><Type d={400}>Mariana López</Type></span></In>
            <In d={300}><label>Company</label><span className="wd-field"><Type d={1100}>Casa Olmo</Type></span></In>
            <In d={400} className="wd-wide"><label>What they need</label><span className="wd-field"><Type d={1700}>Fill the restaurant on weekdays</Type></span></In>
            <In d={500} className="wd-wide"><label>Website</label><span className="wd-field wd-field-web"><Type d={3000} n={14}>Casa Olmo site</Type><In d={4000} as="span" className="wd-badge wd-pop">Read by Winflow</In></span></In>
          </div>
          <In d={4500} className="wd-toast"><i className="wd-ok" />Saved. You won’t fill this in again for their next proposal.</In>
        </div>
      )
    case 'llamada':
      return (
        <div className="wd-scene">
          <p className="wd-h">The call</p>
          <In d={200} className="wd-call">
            <div className="wd-call-top">
              <i className="wd-rec" />
              <b>Video call with Mariana</b>
              <em>Coming soon</em>
            </div>
            <div className="wd-wave">
              {Array.from({ length: 28 }, (_, k) => (
                <i key={k} style={{ '--k': k, '--h': `${30 + ((k * 37) % 70)}%` } as CSSProperties} />
              ))}
            </div>
            <div className="wd-call-apps"><span>Zoom</span><span>Google Meet</span><span>Teams</span></div>
          </In>
          <div className="wd-flow">
            <In d={1300} as="span">You hang up</In>
            <In d={1700} as="span" className="wd-arrow">→</In>
            <In d={1900} as="span">Winflow takes the data</In>
            <In d={2300} as="span" className="wd-arrow">→</In>
            <In d={2500} as="span" className="wd-flow-end">Proposal written, nothing uploaded</In>
          </div>
          <In d={3100} as="p" className="wd-l">Until then: today you paste your notes or the transcript</In>
          <In d={3200} className="wd-notes">
            <p><Type d={3500}>They want more bookings Monday to Thursday.</Type></p>
            <p><Type d={4500}>Mariana decides within two weeks.</Type></p>
          </In>
        </div>
      )
    case 'redacta':
      return (
        <div className="wd-scene">
          <p className="wd-h">Proposal for Casa Olmo</p>
          <div className="wd-write">
            <i style={{ '--d': ms(200), '--w': '92%' } as CSSProperties} />
            <i style={{ '--d': ms(500), '--w': '100%' } as CSSProperties} />
            <i style={{ '--d': ms(800), '--w': '84%' } as CSSProperties} />
            <i style={{ '--d': ms(1100), '--w': '96%' } as CSSProperties} />
            <i style={{ '--d': ms(1400), '--w': '58%' } as CSSProperties} />
          </div>
          <In d={2100} className="wd-verify">
            <p className="wd-verify-h"><span className="wd-badge wd-badge-ok">Second check</span>1 sentence corrected</p>
            <p className="wd-l">It said</p>
            <p className="wd-q wd-q-old">“63% of restaurants lose customers by answering late.”</p>
            <In d={3000}>
              <p className="wd-l">Now it says</p>
              <p className="wd-q wd-q-new">“Answering messages late is costing you bookings.”</p>
            </In>
            <In d={3800} as="p" className="wd-why">Why: the figure was not in your data or on the prospect’s website.</In>
          </In>
          <In d={4700} className="wd-actions"><span className="wd-btn">Approve</span><span className="wd-btn wd-btn-o">Edit</span><em>The final say is yours.</em></In>
        </div>
      )
    default:
      return (
        <div className="wd-scene">
          <p className="wd-h">Sent to Mariana</p>
          <div className="wd-send">
            <div className="wd-send-info">
              <In d={200} className="wd-link"><i /><u>winflowapp.com/p/casa-olmo</u><span>Link + PDF</span></In>
              <In d={1100} className="wd-event"><i className="wd-eye" /><div><b>Mariana opened the proposal</b><span>5 min ago · opened twice</span></div></In>
            </div>
            <In d={400} className="wd-sent">
              <div className="wd-sent-cover">
                <small>Estudio Brújula</small>
                <b>Proposal for Casa Olmo</b>
              </div>
              <div className="wd-sent-body">
                <i style={{ width: '82%' }} />
                <span>Accept proposal</span>
              </div>
            </In>
          </div>
          <In d={1900} className="wd-l-row"><p className="wd-l">Automatic follow-ups</p><span className="wd-badge">Pace tuned to the industry</span></In>
          <ul className="wd-tl">
            <In d={2100} as="li" className="done"><b>Day 3</b><span>Sent · Asks if they could review the proposal</span></In>
            <In d={2500} as="li" className="next"><b>Day 7</b><span>Scheduled · Goes out on its own</span></In>
            <In d={2900} as="li"><b>Day 14</b><span>Scheduled · Final reminder</span></In>
          </ul>
          <In d={3700} className="wd-toast wd-toast-win"><i className="wd-ok" />Mariana accepted the proposal.</In>
        </div>
      )
  }
}

function Ctrl({ onPrev, onNext, onToggle, paused, label }: { onPrev: () => void; onNext: () => void; onToggle: () => void; paused: boolean; label: string }) {
  return (
    <div className="mc" role="group" aria-label={label}>
      <button type="button" className="mc-b mc-prev" onClick={onPrev} aria-label="Previous">
        <svg viewBox="0 0 24 24" aria-hidden><path d="M15 5l-7 7 7 7" /></svg>
      </button>
      <button type="button" className="mc-b mc-next" onClick={onNext} aria-label="Next">
        <svg viewBox="0 0 24 24" aria-hidden><path d="M9 5l7 7-7 7" /></svg>
      </button>
      <button type="button" className="mc-b mc-play" onClick={onToggle} aria-label={paused ? 'Play' : 'Pause'} aria-pressed={paused}>
        {paused
          ? <svg viewBox="0 0 24 24" aria-hidden><path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="none" /></svg>
          : <svg viewBox="0 0 24 24" aria-hidden><path d="M8 5v14M16 5v14" /></svg>}
      </button>
    </div>
  )
}

export default function ProcessDemoEn() {
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  const [visible, setVisible] = useState(false)
  const [reduced, setReduced] = useState(false)
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const on = () => setReduced(mq.matches)
    on()
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])

  // Solo avanza mientras la sección está a la vista.
  useEffect(() => {
    const el = root.current
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true)
      return
    }
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.35 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const playing = visible && !paused && !reduced
  useEffect(() => {
    if (!playing) return
    const t = setTimeout(() => setI(v => (v + 1) % STEPS.length), STEP_MS)
    return () => clearTimeout(t)
  }, [i, playing])

  const step = STEPS[i]
  const go = (d: number) => setI(v => (v + d + STEPS.length) % STEPS.length)

  return (
    <div
      ref={root}
      className={`wd ${playing ? 'wd-playing' : ''} ${visible ? 'wd-visible' : ''}`}
    >
      <ol className="wd-steps">
        {STEPS.map((s, n) => (
          <li key={s.key}>
            <button type="button" className={n === i ? 'on' : n < i ? 'past' : ''} aria-current={n === i ? 'step' : undefined} onClick={() => setI(n)}>
              <span className="wd-n">{n + 1}</span>
              <span className="wd-t">
                <b>
                  {s.title}
                  {s.soon && <em>Coming soon</em>}
                </b>
                <span>{s.text}</span>
              </span>
              {n === i && <i key={`${i}-${playing}`} className="wd-bar" style={{ '--ms': `${STEP_MS}ms` } as CSSProperties} />}
            </button>
          </li>
        ))}
      </ol>

      <div className="wd-stage" aria-live="off">
        <div className="wd-window">
          <div className="wd-chrome">
            <i /><i /><i />
            <span>Winflow · step {i + 1} of {STEPS.length}</span>
            {!reduced && (
              <button type="button" className="wd-pause" onClick={() => setPaused(v => !v)} aria-pressed={paused}>
                {paused ? 'Play' : 'Pause'}
              </button>
            )}
          </div>
          <div className="wd-view">
            <div className="wd-screen" key={step.key}>
              <Scene step={step.key} />
            </div>
            <Ctrl onPrev={() => go(-1)} onNext={() => go(1)} onToggle={() => setPaused(v => !v)} paused={paused} label="Tour controls" />
          </div>
        </div>
        <p className="wd-caption">
          <b>{step.title}.</b> {step.text}
        </p>
        <div className="wd-dots" role="tablist" aria-label="Steps">
          {STEPS.map((s, n) => (
            <button key={s.key} type="button" role="tab" aria-selected={n === i} aria-label={`Step ${n + 1}: ${s.title}`} className={n === i ? 'on' : ''} onClick={() => setI(n)} />
          ))}
        </div>
      </div>
    </div>
  )
}
