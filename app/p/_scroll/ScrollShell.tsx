'use client'

import { useEffect, useRef, type ReactNode } from 'react'

interface Props {
  children: ReactNode
  className: string
  attrs: Record<string, string | undefined>
  style: React.CSSProperties
  motion: 'serious' | 'dynamic'
  isPrint: boolean
  pdfHref: string | null
  bookingUrl: string | null
  agencyName: string
  /** Botón extra del dock (p. ej. «Continuar» en la propuesta comercial). */
  dockExtra?: ReactNode
}

// Contenedor interactivo de la propuesta en scroll: marca cada sección como «vista» al entrar en pantalla
// (activa la animación de entrada), calcula el avance de lectura y el avance de cada sección (--p, para el parallax),
// y muestra el dock flotante (PDF / agendar) cuando ya se pasó la portada.
export default function ScrollShell({ children, className, attrs, style, motion, isPrint, pdfHref, bookingUrl, agencyName, dockExtra }: Props) {
  const rootRef = useRef<HTMLDivElement>(null)
  const animated = motion === 'dynamic' && !isPrint

  useEffect(() => {
    const root = rootRef.current
    if (!root || isPrint) return
    const secs = Array.from(root.querySelectorAll<HTMLElement>('.sx-sec'))
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let cleanupIo: (() => void) | undefined

    if (animated && !reduce && typeof IntersectionObserver !== 'undefined') {
      root.setAttribute('data-ready', '')
      const io = new IntersectionObserver(entries => {
        for (const e of entries) if (e.isIntersecting) { (e.target as HTMLElement).setAttribute('data-seen', ''); io.unobserve(e.target) }
      }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' })
      secs.forEach(s => io.observe(s))
      secs[0]?.setAttribute('data-seen', '')
      cleanupIo = () => io.disconnect()
    }

    // Avance de lectura + progreso de cada sección (0 = entrando por abajo, 1 = saliendo por arriba).
    let raf = 0
    const parallax = animated && !reduce
    const tick = () => {
      raf = 0
      const vh = window.innerHeight
      const doc = document.documentElement
      const max = Math.max(1, doc.scrollHeight - vh)
      root.style.setProperty('--prog', String(Math.min(1, Math.max(0, window.scrollY / max))))
      const cover = secs[0]
      const pastCover = cover ? cover.getBoundingClientRect().bottom < vh * 0.35 : window.scrollY > vh * 0.6
      root.classList.toggle('is-past', pastCover)
      if (!parallax) return
      for (const s of secs) {
        const r = s.getBoundingClientRect()
        if (r.bottom < -vh * 0.2 || r.top > vh * 1.2) continue
        const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)))
        s.style.setProperty('--p', p.toFixed(4))
      }
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(tick) }
    tick()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(raf)
      cleanupIo?.()
      root.removeAttribute('data-ready')
    }
  }, [animated, isPrint])

  return (
    <div ref={rootRef} className={`sx sx-root ${className}`} style={style} {...attrs}>
      {children}
      {!isPrint && (
        <>
          <div className="sx-progress" aria-hidden><span /></div>
          {(pdfHref || bookingUrl || dockExtra) && (
            <nav className="sx-dock" aria-label="Acciones de la propuesta">
              {pdfHref && <a href={pdfHref} download>Descargar PDF</a>}
              {bookingUrl && <a className={dockExtra ? undefined : 'is-cta'} href={bookingUrl} target="_blank" rel="noopener noreferrer">Agendar llamada</a>}
              {dockExtra}
            </nav>
          )}
          <span className="sx-sr">{agencyName}</span>
        </>
      )}
    </div>
  )
}
