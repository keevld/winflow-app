'use client'

/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState, type CSSProperties } from 'react'

// Tres propuestas de ejemplo, cada una con el diseño que Winflow propone para su industria. Se detiene con el botón o al elegir una.
const STYLES = [
  { key: 'altavista', name: 'Constructora Altavista', tag: 'Construcción', text: 'Winflow lee que es una constructora y arma una hoja de plano: cuadrícula, volúmenes a trazo y cotas.', alt: 'Propuesta de ejemplo para una constructora: portada tipo plano con cuadrícula, edificios a trazo y franjas de seguridad' },
  { key: 'marlen', name: 'Casa Marlén', tag: 'Restaurantes y eventos', text: 'Winflow lee que es un restaurante y propone un menú: serifas, arco dorado y mucho aire.', alt: 'Propuesta de ejemplo para un restaurante: portada oscura con un arco dorado y tipografía serif' },
  { key: 'clinica', name: 'Clínica Sonrisa Norte', tag: 'Salud y clínicas', text: 'Winflow lee que es una clínica dental y propone un diseño sereno: aqua, formas suaves y esquinas redondeadas.', alt: 'Propuesta de ejemplo para una clínica dental: portada luminosa en tonos aqua con una muela y tarjetas de esquinas redondeadas' },
]

const MS = 5200

export default function Reel() {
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

  const pick = (n: number) => {
    setI(n)
    setPlaying(false)
  }

  return (
    <div className="rl" ref={root}>
      <div className="rl-stage">
        {STYLES.map((s, n) => {
          const d = (n - i + STYLES.length) % STYLES.length
          const pos = d === 0 ? 'now' : d === 1 ? 'next' : d === STYLES.length - 1 ? 'prev' : 'far'
          return (
            <figure key={s.key} className="rl-slide" data-pos={pos} aria-hidden={d !== 0}>
              <img src={`/nueva/${s.key}.webp`} width={1344} height={756} alt={s.alt} loading={n === 0 ? 'eager' : 'lazy'} />
            </figure>
          )
        })}
      </div>
      <div className="rl-list" role="tablist" aria-label="Ejemplos de propuesta">
        {STYLES.map((s, n) => (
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
        ))}
        <button type="button" className="rl-toggle" onClick={() => setPlaying(p => !p)} aria-pressed={!playing}>
          {playing && !reduced ? 'Pausar' : 'Reproducir'}
        </button>
      </div>
    </div>
  )
}
