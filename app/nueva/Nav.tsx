'use client'

/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from 'react'

// Barra fija: transparente sobre el azul del arranque; marfil en las secciones claras.
export default function Nav({ loggedIn = false }: { loggedIn?: boolean }) {
  const [tone, setTone] = useState<'dark' | 'light'>('dark')

  useEffect(() => {
    let raf = 0
    const update = () => {
      const stage = document.getElementById('stage')
      const sb = stage ? stage.getBoundingClientRect().bottom : 0
      setTone(sb > 72 ? 'dark' : 'light')
    }
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <header className="nv2" data-tone={tone}>
      <div className="nv2-in">
        <a className="nv2-logo" href="#inicio" aria-label="Winflow, inicio">
          <img className="nv2-mark nv2-on-dark" src="/brand/winflow-mark-light.png" alt="" width={374} height={188} />
          <img className="nv2-mark nv2-on-light" src="/brand/winflow-mark.png" alt="" width={374} height={188} />
          <img className="nv2-word nv2-on-dark" src="/brand/winflow-word-light.png" alt="" width={582} height={114} />
          <img className="nv2-word nv2-on-light" src="/brand/winflow-word-dark.png" alt="" width={582} height={114} />
        </a>
        <nav aria-label="Principal">
          <a href="#como">Cómo funciona</a>
          <a href="#estilos">Estilos</a>
          <a href="#producto">Producto</a>
          <a href="#piloto">Piloto fundador</a>
          <a href="#preguntas">Preguntas</a>
          <a className="nv2-login" href={loggedIn ? '/panel' : '/login'}>{loggedIn ? 'Ir a mi panel' : 'Entrar'}</a>
          <a className="lp-btn lp-btn-primary lp-btn-small nv2-cta" href="#solicitar">Solicitar piloto</a>
        </nav>
      </div>
    </header>
  )
}
