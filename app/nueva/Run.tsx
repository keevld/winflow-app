'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'

export interface RunStep {
  title: string
  text: string
  sheet: ReactNode
}

// El producto trabajando, en cuatro pasos: a la izquierda el texto que avanza con el scroll y a la derecha
// la hoja pegada que cambia con cada paso. Sin JavaScript (o en celular) todas las hojas quedan visibles, una bajo su paso.
export default function Run({ steps }: { steps: RunStep[] }) {
  const [active, setActive] = useState(0)
  const [js, setJs] = useState(false)
  const refs = useRef<(HTMLElement | null)[]>([])

  useEffect(() => {
    setJs(true)
    if (typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(
      entries => {
        for (const e of entries) {
          if (e.isIntersecting) {
            const i = refs.current.indexOf(e.target as HTMLElement)
            if (i >= 0) setActive(i)
          }
        }
      },
      { rootMargin: '-40% 0px -40% 0px' },
    )
    refs.current.forEach(el => el && io.observe(el))
    return () => io.disconnect()
  }, [])

  return (
    <div className="run" data-js={js ? '' : undefined}>
      <ol className="run-steps">
        {steps.map((s, i) => (
          <li key={s.title} ref={el => { refs.current[i] = el }} className="run-step" data-active={active === i ? '' : undefined}>
            <h3 className="run-title">{s.title}</h3>
            <p>{s.text}</p>
            <div className="run-inline">{s.sheet}</div>
          </li>
        ))}
      </ol>
      <div className="run-stage" aria-live="polite">
        {steps.map((s, i) => (
          <div key={s.title} className="run-sheet" data-active={active === i ? '' : undefined} hidden={js && active !== i}>
            {s.sheet}
          </div>
        ))}
      </div>
    </div>
  )
}
