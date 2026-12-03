'use client'

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'

interface Props {
  children: ReactNode
  total: number
  motion: 'serious' | 'dynamic'
  isPrint: boolean
  pdfHref: string | null
  bookingUrl: string | null
  agencyName: string
}

// Contenedor interactivo del deck: navegación con teclado, modo presentar (pantalla completa),
// avance por diapositiva y marca de "visto" para las animaciones de entrada (solo si el movimiento es dinámico).
export default function DeckShell({ children, total, motion, isPrint, pdfHref, bookingUrl, agencyName }: Props) {
  const rootRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const [presenting, setPresenting] = useState(false)
  const [idle, setIdle] = useState(false)
  const animated = motion === 'dynamic' && !isPrint

  const slides = useCallback(() => Array.from(rootRef.current?.querySelectorAll<HTMLElement>('.dk-slide') ?? []), [])

  const go = useCallback((i: number) => {
    const list = slides()
    const el = list[Math.max(0, Math.min(list.length - 1, i))]
    if (!el) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
  }, [slides])

  // Qué diapositiva está en pantalla (para el contador y las animaciones de entrada).
  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const list = slides()
    if (animated) root.setAttribute('data-ready', '')
    // Sin IntersectionObserver (navegadores muy viejos) todo se muestra tal cual, sin animación.
    if (typeof IntersectionObserver === 'undefined') { root.removeAttribute('data-ready'); return }
    const io = new IntersectionObserver(entries => {
      for (const e of entries) {
        const el = e.target as HTMLElement
        // «Visto» con poco que asome: en celular una diapositiva puede ser más alta que la pantalla y nunca estar visible al 55 %.
        if (e.isIntersecting && e.intersectionRatio >= 0.12) el.setAttribute('data-seen', '')
        const tall = e.boundingClientRect.height > window.innerHeight * 1.05
        const current = e.intersectionRatio >= 0.55 || (tall && e.intersectionRect.height >= window.innerHeight * 0.5)
        if (current) { const i = list.indexOf(el); if (i >= 0) setActive(i) }
      }
    }, { threshold: [0, 0.12, 0.3, 0.55, 0.8, 1] })
    list.forEach(s => io.observe(s))
    // La portada siempre arranca visible.
    list[0]?.setAttribute('data-seen', '')
    return () => { io.disconnect(); root.removeAttribute('data-ready') }
  }, [slides, animated])

  const togglePresent = useCallback(async () => {
    const root = rootRef.current
    if (!root) return
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await root.requestFullscreen()
    } catch { /* el navegador puede negar la pantalla completa; el deck sigue funcionando */ }
  }, [])

  useEffect(() => {
    const onFs = () => setPresenting(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', onFs)
    return () => document.removeEventListener('fullscreenchange', onFs)
  }, [])

  useEffect(() => {
    if (isPrint) return
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (['ArrowRight', 'ArrowDown', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); go(active + 1) }
      else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); go(active - 1) }
      else if (e.key === 'Home') { e.preventDefault(); go(0) }
      else if (e.key === 'End') { e.preventDefault(); go(total - 1) }
      else if (e.key === 'f' || e.key === 'F') { e.preventDefault(); void togglePresent() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [active, go, isPrint, togglePresent, total])

  // En modo presentar los controles se esconden si el mouse no se mueve.
  useEffect(() => {
    if (!presenting) { setIdle(false); return }
    let t: ReturnType<typeof setTimeout>
    const wake = () => { setIdle(false); clearTimeout(t); t = setTimeout(() => setIdle(true), 2600) }
    wake()
    window.addEventListener('mousemove', wake)
    return () => { window.removeEventListener('mousemove', wake); clearTimeout(t) }
  }, [presenting])

  const progress = total > 1 ? (active / (total - 1)) * 100 : 100

  return (
    <div ref={rootRef} className={`dk-root${presenting ? ' is-presenting' : ''}${idle ? ' is-idle' : ''}`}>
      {children}
      {!isPrint && (
        <>
          <div className="dk-progress pd-noprint" aria-hidden><span style={{ width: `${progress}%` }} /></div>
          <nav className="dk-controls pd-noprint" aria-label="Controles de la propuesta">
            <button type="button" className="dk-ctl" onClick={() => go(active - 1)} disabled={active === 0} aria-label="Anterior">←</button>
            <span className="dk-count num" aria-live="polite">{active + 1} / {total}</span>
            <button type="button" className="dk-ctl" onClick={() => go(active + 1)} disabled={active >= total - 1} aria-label="Siguiente">→</button>
            <span className="dk-sep" aria-hidden />
            <button type="button" className="dk-ctl dk-ctl--text" onClick={() => void togglePresent()}>{presenting ? 'Salir' : 'Presentar'}</button>
            {pdfHref && <a className="dk-ctl dk-ctl--text" href={pdfHref} download>PDF</a>}
            {bookingUrl && <a className="dk-ctl dk-ctl--text dk-ctl--cta" href={bookingUrl} target="_blank" rel="noopener noreferrer">Agendar llamada</a>}
          </nav>
          <span className="dk-sr">{agencyName}</span>
        </>
      )}
    </div>
  )
}
