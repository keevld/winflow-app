'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'

// El hilo del problema se dibuja una vez, al llegar a la sección. Sin JavaScript queda dibujado.
export default function PbFlow({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [armed, setArmed] = useState(false)
  const [seen, setSeen] = useState(false)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    setArmed(true)
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true)
          io.disconnect()
        }
      },
      { threshold: 0.3 },
    )
    if (ref.current) io.observe(ref.current)
    return () => io.disconnect()
  }, [])

  return (
    <div className={`pb-flow${seen ? ' in' : ''}`} ref={ref} data-armed={armed ? '' : undefined}>
      {children}
    </div>
  )
}
