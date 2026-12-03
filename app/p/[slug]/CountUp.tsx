'use client'

import { useEffect, useRef } from 'react'

// Cuenta desde 0 hasta la cifra cuando la diapositiva entra en pantalla. El HTML ya trae la cifra final,
// así que sin JavaScript, en el PDF y con "reducir movimiento" se ve completa y sin animación.
export default function CountUp({ value, animate }: { value: string; animate: boolean }) {
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || !animate) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const m = value.match(/^(\D*?)(\d[\d.,]*)(.*)$/)
    if (!m) return
    const [, pre, numRaw, post] = m
    const decimalSep = /,\d{1,2}$/.test(numRaw) ? ',' : /\.\d{1,2}$/.test(numRaw) ? '.' : ''
    const target = parseFloat(decimalSep === ',' ? numRaw.replace(/\./g, '').replace(',', '.') : numRaw.replace(/,/g, ''))
    if (!Number.isFinite(target) || target === 0) return
    const decimals = decimalSep ? numRaw.length - numRaw.lastIndexOf(decimalSep) - 1 : 0
    const hasGroups = !decimalSep && /[.,]\d{3}/.test(numRaw)
    const fmt = (n: number) => {
      if (decimals) return n.toFixed(decimals).replace('.', decimalSep)
      const r = Math.round(n)
      return hasGroups ? r.toLocaleString('es-MX') : String(r)
    }
    let raf = 0
    let started = false
    el.textContent = `${pre}${fmt(0)}${post}`
    const io = new IntersectionObserver(entries => {
      if (started || !entries.some(e => e.isIntersecting)) return
      started = true
      io.disconnect()
      const t0 = performance.now()
      const dur = 1100
      const tick = (now: number) => {
        const k = Math.min(1, (now - t0) / dur)
        const eased = 1 - Math.pow(1 - k, 3)
        el.textContent = `${pre}${fmt(target * eased)}${post}`
        if (k < 1) raf = requestAnimationFrame(tick)
        else el.textContent = value
      }
      raf = requestAnimationFrame(tick)
    }, { threshold: 0.6 })
    io.observe(el)
    return () => { io.disconnect(); cancelAnimationFrame(raf); el.textContent = value }
  }, [value, animate])

  return <span ref={ref}>{value}</span>
}
