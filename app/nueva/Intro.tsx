'use client'

/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef } from 'react'
import FlowField from './FlowField'

// Entrada: el logo te recibe, respira y sigue al cursor; después se lanza hacia la cámara y deja ver la página.
// La secuencia (play → launch → reveal → done) la maneja el script de `INTRO_SCRIPT`, que corre antes de pintar.
export default function Intro() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || !window.matchMedia('(pointer: fine)').matches) return
    let tx = 0
    let ty = 0
    let x = 0
    let y = 0
    let raf = 0
    const move = (e: PointerEvent) => {
      tx = (e.clientX / window.innerWidth) * 2 - 1
      ty = (e.clientY / window.innerHeight) * 2 - 1
    }
    const loop = () => {
      x += (tx - x) * 0.07
      y += (ty - y) * 0.07
      el.style.setProperty('--px', x.toFixed(3))
      el.style.setProperty('--py', y.toFixed(3))
      const s = document.documentElement.dataset.intro
      if (s === 'play') raf = requestAnimationFrame(loop)
    }
    window.addEventListener('pointermove', move, { passive: true })
    raf = requestAnimationFrame(loop)
    return () => {
      window.removeEventListener('pointermove', move)
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <div className="intro" ref={ref} aria-hidden="true">
      <div className="in-bg">
        <FlowField className="in-waves" count={22} tone="light" amp={58} seed={0.6} strength={1.15} />
      </div>
      <div className="in-lock">
        <div className="in-fly">
          <div className="in-tilt">
            <div className="in-pop">
              <div className="in-mark">
                <span className="in-bloom" />
                <img className="in-img" src="/nueva/winflow-mark-xl.png" alt="" width={1122} height={564} fetchPriority="high" />
                <span className="in-shine" />
              </div>
            </div>
          </div>
        </div>
        <img className="in-word" src="/nueva/winflow-word-xl.png" alt="" width={1746} height={342} />
      </div>
      <i className="in-bar" />
    </div>
  )
}
