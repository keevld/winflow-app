'use client'

/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState, type CSSProperties } from 'react'

// Tres propuestas de ejemplo, cada una con el diseño que Winflow propone para su industria. Se detiene con el botón o al elegir una.
const STYLES = [
  { key: 'altavista', name: 'Constructora Altavista', tag: 'Construcción', text: 'Winflow lee que es una constructora y arma una hoja de plano: cuadrícula, volúmenes a trazo y cotas.', alt: 'Propuesta de ejemplo para una constructora: portada tipo plano con cuadrícula, edificios a trazo y franjas de seguridad' },
  { key: 'marlen', name: 'Casa Marlén', tag: 'Restaurantes y eventos', text: 'Winflow lee que es un restaurante y propone un menú: serifas, arco dorado y mucho aire.', alt: 'Propuesta de ejemplo para un restaurante: portada oscura con un arco dorado y tipografía serif' },
  { key: 'clinica', name: 'Clínica Sonrisa Norte', tag: 'Salud y clínicas', text: 'Winflow lee que es una clínica dental y propone un diseño sereno: aqua, formas suaves y esquinas redondeadas.', alt: 'Propuesta de ejemplo para una clínica dental: portada luminosa en tonos aqua con una muela y tarjetas de esquinas redondeadas' },
]

const MS = 3200

// Textos en inglés (las imágenes de ejemplo son las mismas, con propuestas en español).
const STYLES_EN = [
  { tag: 'Construction', text: 'Winflow reads that this is a construction company and builds a blueprint sheet: grid, line-drawn volumes and dimension marks.', alt: 'Sample proposal for a construction company: blueprint-style cover with a grid, line-drawn buildings and safety stripes' },
  { tag: 'Restaurants and events', text: 'Winflow reads that this is a restaurant and proposes a menu: serif type, a golden arch and plenty of air.', alt: 'Sample proposal for a restaurant: dark cover with a golden arch and serif typography' },
  { tag: 'Health and clinics', text: 'Winflow reads that this is a dental clinic and proposes a calm design: aqua, soft shapes and rounded corners.', alt: 'Sample proposal for a dental clinic: bright aqua cover with a tooth and rounded cards' },
]

function Ctrl({ onPrev, onNext, onToggle, paused, label, en = false }: { onPrev: () => void; onNext: () => void; onToggle: () => void; paused: boolean; label: string; en?: boolean }) {
  return (
    <div className="mc" role="group" aria-label={label}>
      <button type="button" className="mc-b mc-prev" onClick={onPrev} aria-label={en ? 'Previous' : 'Anterior'}>
        <svg viewBox="0 0 24 24" aria-hidden><path d="M15 5l-7 7 7 7" /></svg>
      </button>
      <button type="button" className="mc-b mc-next" onClick={onNext} aria-label={en ? 'Next' : 'Siguiente'}>
        <svg viewBox="0 0 24 24" aria-hidden><path d="M9 5l7 7-7 7" /></svg>
      </button>
      <button type="button" className="mc-b mc-play" onClick={onToggle} aria-label={paused ? (en ? 'Play' : 'Reproducir') : en ? 'Pause' : 'Pausar'} aria-pressed={paused}>
        {paused
          ? <svg viewBox="0 0 24 24" aria-hidden><path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="none" /></svg>
          : <svg viewBox="0 0 24 24" aria-hidden><path d="M8 5v14M16 5v14" /></svg>}
      </button>
    </div>
  )
}

export default function Reel({ lang = 'es' }: { lang?: 'es' | 'en' }) {
  const en = lang === 'en'
  const [i, setI] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [inView, setInView] = useState(false)
  const [reduced, setReduced] = useState(false)
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReduced(mq.matches)
    const onMq = () => setReduced(mq.matches)
    mq.addEventListener('change', onMq)
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 })
    if (root.current) io.observe(root.current)
    return () => {
      mq.removeEventListener('change', onMq)
      io.disconnect()
    }
  }, [])

  const running = playing && inView && !reduced

  useEffect(() => {
    if (!running) return
    const t = setTimeout(() => setI(v => (v + 1) % STYLES.length), MS)
    return () => clearTimeout(t)
  }, [running, i])

  const go = (d: number) => setI(v => (v + d + STYLES.length) % STYLES.length)
  const pick = (n: number) => {
    setI(n)
    setPlaying(false)
  }

  return (
    <div className="rl" ref={root}>
      <div className="rl-stage">
        {STYLES.map((s0, n) => {
          const s = en ? { ...s0, ...STYLES_EN[n] } : s0
          const d = (n - i + STYLES.length) % STYLES.length
          const pos = d === 0 ? 'now' : d === 1 ? 'next' : d === STYLES.length - 1 ? 'prev' : 'far'
          return (
            <figure key={s.key} className="rl-slide" data-pos={pos} aria-hidden={d !== 0}>
              <img src={`/nueva/${s.key}.webp`} width={1344} height={756} alt={s.alt} loading={n === 0 ? 'eager' : 'lazy'} />
            </figure>
          )
        })}
        <Ctrl onPrev={() => go(-1)} onNext={() => go(1)} onToggle={() => setPlaying(p => !p)} paused={!playing} en={en} label={en ? 'Example controls' : 'Controles de los ejemplos'} />
      </div>
      <div className="rl-list" role="tablist" aria-label={en ? 'Proposal examples' : 'Ejemplos de propuesta'}>
        {STYLES.map((s0, n) => {
          const s = en ? { ...s0, ...STYLES_EN[n] } : s0
          return (
          <button
            key={s.key}
            type="button"
            role="tab"
            aria-selected={n === i}
            className={n === i ? 'on' : ''}
            onClick={() => pick(n)}
            style={{ '--ms': `${MS}ms` } as CSSProperties}
          >
            <em>{s.tag}</em>
            <b>{s.name}</b>
            <span>{s.text}</span>
            <i className={running && n === i ? 'run' : ''} />
          </button>
          )
        })}
        <button type="button" className="rl-toggle" onClick={() => setPlaying(p => !p)} aria-pressed={!playing}>
          {playing && !reduced ? (en ? 'Pause' : 'Pausar') : en ? 'Play' : 'Reproducir'}
        </button>
      </div>
    </div>
  )
}
