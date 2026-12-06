'use client'

import { useEffect, useRef } from 'react'

// Las líneas del isotipo, vivas. Cada línea se mueve sola con su propio ritmo y, además, reacciona al cursor:
// se aparta de él, se deja arrastrar y la onda viaja a lo largo de la línea hasta calmarse. Dibujado en canvas,
// sin librerías. Se detiene fuera de pantalla, con la pestaña oculta y con «reducir movimiento» (queda una imagen fija).

const STOPS = {
  dark: ['#2d6f86', '#5fa3a0', '#8fc0ac', '#e8706f'],
  light: ['#173a4c', '#5fa3a0', '#8fc0ac', '#e8706f'],
}
const OFFS = [0, 0.42, 0.72, 1]
const S = 34 // muestras por tramo
const M = S * 2 + 1 // puntos por línea
const TAU = Math.PI * 2

// ── Cursor compartido por todas las instancias ──
const ptr = { x: -9999, y: -9999, vx: 0, vy: 0, act: 0, lx: 0, ly: 0, lt: 0, users: 0, on: false }
function onMove(e: PointerEvent) {
  const t = performance.now()
  if (ptr.lt) {
    const dt = Math.max(8, t - ptr.lt) / 16.7
    ptr.vx += ((e.clientX - ptr.lx) / dt - ptr.vx) * 0.35
    ptr.vy += ((e.clientY - ptr.ly) / dt - ptr.vy) * 0.35
  }
  ptr.x = ptr.lx = e.clientX
  ptr.y = ptr.ly = e.clientY
  ptr.lt = t
  ptr.act = 1
  ptr.on = true
}
function onDown(e: PointerEvent) {
  ptr.x = ptr.lx = e.clientX
  ptr.y = ptr.ly = e.clientY
  ptr.vy = e.pointerType === 'touch' ? 22 : ptr.vy
  ptr.act = 1
  ptr.on = true
}
function onLeave() {
  ptr.on = false
}
function attach() {
  if (ptr.users++ > 0) return
  window.addEventListener('pointermove', onMove, { passive: true })
  window.addEventListener('pointerdown', onDown, { passive: true })
  document.documentElement.addEventListener('pointerleave', onLeave)
}
function detach() {
  if (--ptr.users > 0) return
  window.removeEventListener('pointermove', onMove)
  window.removeEventListener('pointerdown', onDown)
  document.documentElement.removeEventListener('pointerleave', onLeave)
}

type Props = {
  count?: number
  className?: string
  tone?: 'dark' | 'light'
  amp?: number
  speed?: number
  seed?: number
  /** Franja vertical (fracción de la altura) donde se reparten las líneas. */
  band?: [number, number]
  /** Qué tanto se curvan las líneas (1 = como el isotipo). */
  flat?: number
  /** Reacciona al cursor. */
  reactive?: boolean
  /** Fuerza de la reacción. */
  strength?: number
  /** Radio de influencia del cursor, en px. */
  radius?: number
}

export default function FlowField({
  count = 16,
  className = '',
  tone = 'light',
  amp = 44,
  speed = 1,
  seed = 0,
  band = [150 / 460, 370 / 460],
  flat = 1,
  reactive = true,
  strength = 1,
  radius = 190,
}: Props) {
  const ref = useRef<HTMLCanvasElement>(null)
  const toneRef = useRef(tone)
  toneRef.current = tone

  useEffect(() => {
    const cv = ref.current
    const ctx = cv?.getContext('2d')
    if (!cv || !ctx) return
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')

    let w = 0
    let h = 0
    let dpr = 1
    let visible = false
    let raf = 0
    let last = 0

    const dy = Array.from({ length: count }, () => new Float32Array(M))
    const vy = Array.from({ length: count }, () => new Float32Array(M))
    const X = new Float32Array(M)
    const Y = new Float32Array(M)

    const top = band[0] * 460
    const span = (band[1] - band[0]) * 460

    // Forma base de la línea i en el instante t (mismo trazo que el isotipo), en coordenadas de 1440 × 460.
    const base = (i: number, t: number) => {
      const k = count > 1 ? i / (count - 1) : 0
      const y = top + k * span
      const dur = (20 + (i % 7) * 2.3) / speed
      const p = seed + (i % 3) * 0.7 + (TAU * (t + i * 1.7)) / dur
      const ph = i * 0.3
      const s = (n: number, a: number) => amp * flat * a * Math.sin(p + ph + n)
      const y0 = y + s(0, 0.25)
      const c1 = y - 170 * flat + k * 90 * flat + s(1, 1)
      const c2 = y + 150 * flat - k * 110 * flat + s(2.1, 1)
      const y3 = y - 6 * flat + k * 26 * flat + s(3.3, 0.45)
      const c4 = y - 170 * flat + k * 120 * flat + s(4.4, 1)
      const y5 = y - 60 * flat + k * 30 * flat + s(5.5, 0.5)
      const c1b = 2 * y3 - c2
      const sx = w / 1440
      const sy = (h / 460) * Math.min(1, 0.45 + (w / 1440) * 0.75)
      for (let j = 0; j <= S; j++) {
        const u = j / S
        const v = 1 - u
        X[j] = (v * v * v * -80 + 3 * v * v * u * 230 + 3 * v * u * u * 470 + u * u * u * 760) * sx
        Y[j] = (v * v * v * y0 + 3 * v * v * u * c1 + 3 * v * u * u * c2 + u * u * u * y3) * sy
      }
      for (let j = 1; j <= S; j++) {
        const u = j / S
        const v = 1 - u
        X[S + j] = (v * v * v * 760 + 3 * v * v * u * 1520 - 3 * v * v * u * 470 + 3 * v * u * u * 1190 + u * u * u * 1540) * sx
        Y[S + j] = (v * v * v * y3 + 3 * v * v * u * c1b + 3 * v * u * u * c4 + u * u * u * y5) * sy
      }
    }

    const draw = (t: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)
      const stops = STOPS[toneRef.current]
      const sh = Math.sin((TAU * t) / (26 / speed)) * w * 0.18
      const g = ctx.createLinearGradient(sh, 0, w + sh, 0)
      stops.forEach((c, n) => g.addColorStop(OFFS[n], c))
      ctx.strokeStyle = g
      ctx.lineJoin = 'round'
      ctx.lineCap = 'round'
      for (let i = 0; i < count; i++) {
        base(i, t)
        const d = dy[i]
        ctx.globalAlpha = i % 5 === 0 ? 1 : 0.8
        ctx.lineWidth = i % 5 === 0 ? 1.8 : 1.2
        ctx.beginPath()
        ctx.moveTo(X[0], Y[0] + d[0])
        for (let j = 1; j < M - 1; j++) {
          const mx = (X[j] + X[j + 1]) / 2
          const my = (Y[j] + d[j] + Y[j + 1] + d[j + 1]) / 2
          ctx.quadraticCurveTo(X[j], Y[j] + d[j], mx, my)
        }
        ctx.lineTo(X[M - 1], Y[M - 1] + d[M - 1])
        ctx.stroke()
      }
      ctx.globalAlpha = 1
    }

    // Un paso de física: resorte hacia la forma base, acoplamiento con los vecinos (la onda viaja) y fuerza del cursor.
    const step = (t: number, k: number) => {
      const r = cv.getBoundingClientRect()
      const px = ptr.x - r.left
      const py = ptr.y - r.top
      const near = reactive && ptr.on && px > -radius && px < w + radius && py > -radius && py < h + radius
      const R = radius
      const maxD = Math.max(14, h * 0.17)
      const act = 0.35 + 0.65 * ptr.act
      const rep = 0.55 * strength * act
      const drag = 0.009 * strength
      const pvy = Math.max(-40, Math.min(40, ptr.vy))
      for (let i = 0; i < count; i++) {
        base(i, t)
        const d = dy[i]
        const v = vy[i]
        for (let j = 0; j < M; j++) {
          let f = 0
          if (near) {
            const ex = X[j] - px
            const ey = Y[j] + d[j] - py
            const d2 = ex * ex + ey * ey
            if (d2 < R * R) {
              const dist = Math.sqrt(d2)
              const q = 1 - dist / R
              const q2 = q * q
              f += Math.tanh(ey / 55) * rep * q2 * 1.05
              f += pvy * drag * q2
            }
          }
          const a = j > 0 ? d[j - 1] : d[j]
          const b = j < M - 1 ? d[j + 1] : d[j]
          const acc = -0.011 * d[j] + 0.24 * (a + b - 2 * d[j]) - 0.05 * v[j] + f
          v[j] += acc * k
          let nd = d[j] + v[j] * k
          if (nd > maxD) {
            nd = maxD
            v[j] *= 0.5
          } else if (nd < -maxD) {
            nd = -maxD
            v[j] *= 0.5
          }
          d[j] = nd
        }
      }
      ptr.vy *= 0.9 ** k
      ptr.vx *= 0.9 ** k
      ptr.act = Math.max(0, ptr.act - 0.0045 * k)
    }

    const frame = (now: number) => {
      raf = 0
      if (!visible || document.hidden) return
      const k = Math.min(3, last ? (now - last) / 16.67 : 1)
      last = now
      const t = now / 1000
      // Pasos cortos para que la física sea estable aunque un cuadro tarde.
      const n = Math.ceil(k / 1.1)
      for (let q = 0; q < n; q++) step(t, k / n)
      draw(t)
      raf = requestAnimationFrame(frame)
    }
    const start = () => {
      if (raf || mq.matches || !visible || document.hidden) return
      last = 0
      raf = requestAnimationFrame(frame)
    }
    const still = () => {
      if (w && h) draw(seed * 3 + 4)
    }

    const resize = () => {
      const r = cv.getBoundingClientRect()
      if (!r.width || !r.height) return
      dpr = Math.min(window.devicePixelRatio || 1, r.width * r.height > 1.2e6 ? 1.5 : 2)
      w = r.width
      h = r.height
      cv.width = Math.round(w * dpr)
      cv.height = Math.round(h * dpr)
      if (mq.matches || !raf) still()
    }
    const ro = new ResizeObserver(resize)
    ro.observe(cv)
    resize()

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible) start()
    })
    io.observe(cv)

    const onVis = () => (document.hidden ? undefined : start())
    const onMq = () => {
      if (mq.matches) {
        cancelAnimationFrame(raf)
        raf = 0
        still()
      } else start()
    }
    // Un golpe de viento: lo dispara la entrada cuando el logo pasa por la cámara.
    const onGust = () => {
      const sc = Math.max(10, h * 0.045)
      for (let i = 0; i < count; i++)
        for (let j = 0; j < M; j++) {
          const u = j / (M - 1)
          vy[i][j] += Math.sin(i * 0.9 + u * 8) * Math.exp(-(((u - 0.5) * 2.1) ** 2)) * sc * (i % 2 ? -1 : 1)
        }
    }
    document.addEventListener('visibilitychange', onVis)
    mq.addEventListener('change', onMq)
    window.addEventListener('wf-gust', onGust)
    if (reactive && !mq.matches) attach()
    const attached = reactive && !mq.matches

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      document.removeEventListener('visibilitychange', onVis)
      mq.removeEventListener('change', onMq)
      window.removeEventListener('wf-gust', onGust)
      if (attached) detach()
    }
    // La configuración no cambia mientras la instancia está montada.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return <canvas ref={ref} className={`lp-ribbons ff ${className}`} aria-hidden="true" />
}
