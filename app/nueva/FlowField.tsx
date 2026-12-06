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
const M = 73 // puntos por línea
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
    const acc = new Float32Array(M)
    const X = new Float32Array(M)
    const Y = new Float32Array(M)

    const top = band[0] * 460
    const span = (band[1] - band[0]) * 460

    // Forma base: todas las líneas siguen la misma onda, lenta y larga, con un pequeño desfase entre una y otra.
    // Así fluyen juntas, en paralelo y sin cruzarse (el desfase es menor que la separación entre líneas).
    const base = (i: number, t: number) => {
      const k = count > 1 ? i / (count - 1) : 0
      const y = top + k * span
      const tt = t * speed
      const ph = i * 0.008
      const A = amp * flat * 1.6 * (0.7 + 0.5 * k)
      const sy = (h / 460) * Math.min(1, 0.45 + (w / 1440) * 0.75)
      for (let j = 0; j < M; j++) {
        const u = j / (M - 1)
        const v = u + ph
        const W =
          0.55 * Math.sin(TAU * 0.8 * v + 0.28 * tt + seed) +
          0.32 * Math.sin(TAU * 1.5 * v - 0.19 * tt + 1.3 + seed * 0.7) +
          0.13 * Math.sin(TAU * 2.4 * v + 0.12 * tt + 2.1 + seed * 1.3)
        X[j] = (-0.04 + 1.08 * u) * w
        Y[j] = (y + A * W) * sy
      }
    }

    const draw = (t: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)
      const stops = STOPS[toneRef.current]
      const sh = Math.sin((TAU * t) / (70 / speed)) * w * 0.14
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
      const rep = 0.8 * strength * act
      const drag = 0.009 * strength
      const pvy = Math.max(-40, Math.min(40, ptr.vy))
      for (let i = 0; i < count; i++) {
        base(i, t)
        const d = dy[i]
        const v = vy[i]
        // Primero las aceleraciones con el estado anterior; después se actualiza todo (así la onda es estable).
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
          acc[j] = -0.011 * d[j] + 0.15 * (a + b - 2 * d[j]) - 0.07 * v[j] + f
        }
        for (let j = 0; j < M; j++) {
          v[j] += acc[j] * k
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
      const sc = Math.max(8, h * 0.03)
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
