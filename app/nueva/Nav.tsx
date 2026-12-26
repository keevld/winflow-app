'use client'

/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from 'react'

// Barra fija: transparente sobre el azul del arranque; marfil en las secciones claras.
export default function Nav({ loggedIn = false, lang = 'es' }: { loggedIn?: boolean; lang?: 'es' | 'en' }) {
  const en = lang === 'en'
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
        <a className="nv2-logo" href="#inicio" aria-label={en ? 'Winflow, home' : 'Winflow, inicio'}>
          <img className="nv2-mark nv2-on-dark" src="/brand/winflow-mark-light.png" alt="" width={374} height={188} />
          <img className="nv2-mark nv2-on-light" src="/brand/winflow-mark.png" alt="" width={374} height={188} />
          <img className="nv2-word nv2-on-dark" src="/brand/winflow-word-light.png" alt="" width={582} height={114} />
          <img className="nv2-word nv2-on-light" src="/brand/winflow-word-dark.png" alt="" width={582} height={114} />
        </a>
        <nav aria-label={en ? 'Main' : 'Principal'}>
          <a href="#como">{en ? 'How it works' : 'Cómo funciona'}</a>
          <a href="#estilos">{en ? 'Styles' : 'Estilos'}</a>
          <a href="#producto">{en ? 'Product' : 'Producto'}</a>
          <a href="#piloto">{en ? 'Founding pilot' : 'Piloto fundador'}</a>
          <a href="#preguntas">{en ? 'FAQ' : 'Preguntas'}</a>
          {!loggedIn && <a className="nv2-login" href="/login">{en ? 'Log in' : 'Entrar'}</a>}
          <a className={`lp-btn lp-btn-primary lp-btn-small nv2-cta${loggedIn ? ' nv2-cta-in' : ''}`} href="#solicitar">{en ? 'Request pilot' : 'Solicitar piloto'}</a>
          {loggedIn && <a className="lp-btn lp-btn-small nv2-dash" href="/panel">{en ? 'My dashboard' : 'Mi panel'}</a>}
          <span className="nv2-lang" role="group" aria-label={en ? 'Language' : 'Idioma'}>
            <a className="nv2-lang-a" href="/" hrefLang="es-MX" lang="es" aria-current={en ? undefined : 'true'}>ES</a>
            <i aria-hidden="true">|</i>
            <a className="nv2-lang-a" href="/en" hrefLang="en" lang="en" aria-current={en ? 'true' : undefined}>EN</a>
          </span>
        </nav>
      </div>
    </header>
  )
}
