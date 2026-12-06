'use client'

/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState, type CSSProperties } from 'react'

// Los cinco estilos de propuesta, pasando solos. Se detiene con el botón o al elegir uno.
const STYLES = [
  { key: 'editorial', name: 'Editorial', text: 'Tipografía con serifa y mucho aire. Para marcas que se leen como una revista.', alt: 'Propuesta de ejemplo en estilo Editorial: portada azul con tipografía serif' },
  { key: 'impacto', name: 'Impacto', text: 'Letras enormes sobre color sólido. Para marcas que no piden permiso.', alt: 'Propuesta de ejemplo en estilo Impacto: fondo rojo con tipografía negra enorme' },
  { key: 'noir', name: 'Noir', text: 'Fondo oscuro y un brillo de color. Para marcas premium y de noche.', alt: 'Propuesta de ejemplo en estilo Noir: fondo oscuro con un brillo violeta' },
  { key: 'limpio', name: 'Limpio', text: 'Fondo claro y tarjetas suaves. Para marcas claras y ordenadas.', alt: 'Propuesta de ejemplo en estilo Limpio: fondo blanco con tarjetas suaves' },
  { key: 'degradado', name: 'Degradado', text: 'Manchas de color que se mezclan. Para marcas jóvenes y cálidas.', alt: 'Propuesta de ejemplo en estilo Degradado: portada rosa con manchas de color' },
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
              <img src={`/nueva/${s.key}.webp`} width={1120} height={630} alt={s.alt} loading={n === 0 ? 'eager' : 'lazy'} />
            </figure>
          )
        })}
      </div>
      <div className="rl-list" role="tablist" aria-label="Estilos de propuesta">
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
