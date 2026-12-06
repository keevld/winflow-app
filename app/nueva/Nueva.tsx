/* eslint-disable @next/next/no-img-element */
import PilotCounter from './PilotCounter'
import Run, { type RunStep } from './Run'
import './nueva.css'

// Hojas del recorrido del producto. Son ejemplos con datos ficticios (agencia y prospecto de muestra), marcados como tales.

function NotesSheet() {
  return (
    <div className="sheet sheet--typed" style={{ '--r': '-0.8deg' } as React.CSSProperties}>
      <p className="sheet-head">Notas de la llamada</p>
      <table className="typed">
        <tbody>
          <tr><th scope="row">Prospecto</th><td>Mariana, Casa Olmo</td></tr>
          <tr><th scope="row">Lo que dijo</th><td>Publican sin calendario. Quieren más reservas en la segunda sucursal.</td></tr>
          <tr><th scope="row">Presupuesto</th><td>Alrededor de $10,000 al mes</td></tr>
          <tr><th scope="row">Decide</th><td>En dos semanas</td></tr>
        </tbody>
      </table>
      <p className="sheet-foot">Ejemplo con datos ficticios</p>
    </div>
  )
}

function SlideSheet() {
  return (
    <div className="sheet sheet--photo" style={{ '--r': '1.2deg' } as React.CSSProperties}>
      <img src="/nueva/editorial.webp" width={1120} height={630} alt="Portada de una propuesta de ejemplo para Casa Olmo, en diapositivas con el color de la agencia" />
      <p className="sheet-foot">Propuesta de ejemplo</p>
    </div>
  )
}

function CheckSheet() {
  return (
    <div className="sheet sheet--typed" style={{ '--r': '0.6deg' } as React.CSSProperties}>
      <p className="sheet-head">Corregimos una frase</p>
      <table className="typed">
        <tbody>
          <tr><th scope="row">Decía</th><td className="strike">«Somos la agencia número uno de la región.»</td></tr>
          <tr><th scope="row">Ahora dice</th><td>«Somos una agencia que trabaja con negocios locales.»</td></tr>
          <tr><th scope="row">Por qué</th><td>«Número uno» no está en tus datos y no se puede comprobar.</td></tr>
        </tbody>
      </table>
      <p className="sheet-foot">Ejemplo con datos ficticios</p>
    </div>
  )
}

function FollowSheet() {
  return (
    <div className="sheet sheet--typed" style={{ '--r': '-0.5deg' } as React.CSSProperties}>
      <p className="sheet-head">Seguimiento a Casa Olmo</p>
      <table className="typed">
        <tbody>
          <tr><th scope="row">Día 3</th><td>Enviado: «¿Pudiste revisar la propuesta?»</td></tr>
          <tr><th scope="row">Día 7</th><td>Programado, sale solo</td></tr>
          <tr><th scope="row">Día 14</th><td>Último recordatorio</td></tr>
        </tbody>
      </table>
      <p className="sheet-foot">Ejemplo con datos ficticios</p>
    </div>
  )
}

const STEPS: RunStep[] = [
  { title: 'Cuéntale tu llamada', text: 'Pega tus notas. Winflow ya conoce tu tono, tus servicios y tus precios.', sheet: <NotesSheet /> },
  { title: 'Sale diseñada', text: 'Una propuesta en diapositivas, con tu logo, tus colores y página propia.', sheet: <SlideSheet /> },
  { title: 'Se revisa antes de salir', text: 'Un segundo filtro corrige lo que no tiene respaldo. Tú tienes la última palabra.', sheet: <CheckSheet /> },
  { title: 'Alguien le da seguimiento', text: 'Recordatorios con tu tono, al ritmo de cada cliente. Los pausas cuando quieras.', sheet: <FollowSheet /> },
]

const STYLES = [
  { id: 'editorial', name: 'Editorial', alt: 'Propuesta de ejemplo en estilo Editorial: portada azul con tipografía serif', r: '-1.4deg' },
  { id: 'impacto', name: 'Impacto', alt: 'Propuesta de ejemplo en estilo Impacto: fondo rojo con tipografía negra enorme', r: '0deg' },
  { id: 'noir', name: 'Noir', alt: 'Propuesta de ejemplo en estilo Noir: fondo oscuro con un brillo violeta', r: '0.9deg' },
  { id: 'limpio', name: 'Limpio', alt: 'Propuesta de ejemplo en estilo Limpio: fondo blanco con tarjetas suaves', r: '0deg' },
  { id: 'degradado', name: 'Degradado', alt: 'Propuesta de ejemplo en estilo Degradado: portada rosa con manchas de color', r: '0deg' },
]

const FAQ = [
  { q: '¿Puede la IA inventar datos?', a: 'Puede equivocarse, y por eso hay un segundo filtro: revisa que cifras, plazos y afirmaciones coincidan con lo que cargaste y con el sitio del prospecto. Lo que no tiene respaldo se corrige o se te marca. Nada sale sin que lo apruebes.' },
  { q: '¿Salen a nombre de mi agencia?', a: 'Sí. Llevan tu logo, tus colores y tu nombre, y cuando el prospecto responde, la respuesta te llega a ti.' },
  { q: '¿Para qué agencias es?', a: 'Para agencias y estudios pequeños que venden servicios con propuesta de por medio: marketing, redes, diseño, desarrollo web, contenido o consultoría.' },
  { q: '¿Se conecta con mis llamadas o mi CRM?', a: 'Todavía no. Hoy pegas tus notas o la transcripción. Conectar Zoom, Meet y Teams es lo siguiente en la lista.' },
  { q: '¿Qué pasa con mis datos?', a: 'Son tuyos. No los vendemos ni los usamos para publicidad, y puedes pedir que se borren. El detalle está en el aviso de privacidad.' },
]

export default function Nueva({ loggedIn = false }: { loggedIn?: boolean }) {
  return (
    <div className="nv">
      <a className="skip" href="#contenido">Saltar al contenido</a>

      <header className="nav">
        <div className="nav-in">
          <a className="nav-logo" href="/nueva" aria-label="Winflow, inicio">
            <img src="/brand/winflow-mark.png" alt="" width={374} height={188} />
            <img src="/brand/winflow-word-dark.png" alt="Winflow" width={582} height={114} />
          </a>
          <nav aria-label="Principal">
            <a href="#como">Cómo funciona</a>
            <a href="#estilos">Estilos</a>
            <a href="#precio">Precio</a>
            <a href="#preguntas">Preguntas</a>
            <a href={loggedIn ? '/panel' : '/login'}>{loggedIn ? 'Ir a mi panel' : 'Entrar'}</a>
            <a className="btn btn--primary btn--small" href="#solicitar">Pedir lugar</a>
          </nav>
        </div>
      </header>

      <main id="contenido">
        {/* Portada: el producto y el formulario del piloto */}
        <section className="hero container">
          <h1>Propuestas que suenan <span className="h1-end">a tu agencia.</span></h1>
          <div className="hero-copy">
            <p className="lead">Winflow las escribe con tu voz y les da seguimiento.</p>
            <PilotCounter />
          </div>
          <div className="hero-board" aria-hidden="false">
            <div className="sheet sheet--photo" style={{ '--r': '1.6deg' } as React.CSSProperties}>
              <img src="/nueva/editorial.webp" width={1120} height={630} alt="Portada de una propuesta de ejemplo para Casa Olmo, hecha con Winflow" fetchPriority="high" />
            </div>
          </div>
        </section>

        {/* ¿Por qué se pierde un trato? */}
        <section className="wall container" aria-labelledby="h-trato">
          <h2 id="h-trato">¿Por qué se pierde un trato?</h2>
          <div className="wall-sheets">
            <article className="sheet wall-a" style={{ '--r': '-1.2deg' } as React.CSSProperties}>
              <h3 className="poster">La propuesta tarda</h3>
              <p>Cada una se arma desde cero y, mientras la terminas, el prospecto se enfría.</p>
            </article>
            <article className="sheet sheet--fluoro wall-b" style={{ '--r': '1deg' } as React.CSSProperties}>
              <h3 className="poster">Suena a plantilla</h3>
              <p>Un PDF genérico no dice que entendiste su negocio.</p>
            </article>
            <article className="sheet wall-c">
              <h3 className="poster">El seguimiento se cae</h3>
              <p>Sin un recordatorio a tiempo, nadie responde y nadie se entera.</p>
            </article>
          </div>
        </section>

        {/* ¿Cómo funciona? */}
        <section className="how container" id="como" aria-labelledby="h-como">
          <h2 id="h-como">¿Cómo funciona?</h2>
          <Run steps={STEPS} />
        </section>

        {/* ¿Se verá como todas las demás? */}
        <section className="styles" id="estilos" aria-labelledby="h-estilos">
          <div className="container">
            <h2 id="h-estilos">¿Se verá como todas las demás?</h2>
            <p className="lead">No. Cada propuesta sale en uno de cinco estilos, con el color de tu marca. Tú eliges o dejas que Winflow elija.</p>
            <ul className="styles-board">
              {STYLES.map(s => (
                <li key={s.id} className={`sheet sheet--photo style-${s.id}`} style={{ '--r': s.r } as React.CSSProperties}>
                  <img src={`/nueva/${s.id}.webp`} width={1120} height={630} alt={s.alt} loading="lazy" />
                  <p className="sheet-foot">{s.name}</p>
                </li>
              ))}
            </ul>
            <p className="styles-note">Ejemplos con agencias y clientes ficticios. En la web se presentan en pantalla completa y con movimiento si quieres; el PDF sale estático.</p>
          </div>
        </section>

        {/* Preguntas */}
        <section className="faq container" id="preguntas" aria-labelledby="h-faq">
          <h2 id="h-faq">¿Qué más suelen preguntar?</h2>
          <div className="faq-list">
            {FAQ.map(f => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Precio */}
        <section className="price container" id="precio" aria-labelledby="h-precio">
          <h2 id="h-precio">¿Cuánto cuesta el piloto?</h2>
          <div className="sheet sheet--typed price-sheet" style={{ '--r': '0.5deg' } as React.CSSProperties}>
            <table className="typed typed--price">
              <tbody>
                <tr><th scope="row">Mes 1</th><td><b>Gratis</b>, sin tarjeta.</td></tr>
                <tr><th scope="row">Meses 2 a 4</th><td><b>~$275 MXN al mes</b>, la mitad del plan Starter.</td></tr>
                <tr><th scope="row">Del mes 5</th><td><b>Desde $549 MXN al mes.</b> Te lo confirmamos antes de cobrar.</td></tr>
              </tbody>
            </table>
            <p className="sheet-foot">Todas las funciones durante el piloto. Cupo limitado.</p>
          </div>
        </section>

        {/* Cierre */}
        <section className="band" aria-label="Pedir lugar">
          <div className="container band-in">
            <p className="band-line">Tu próxima propuesta, con diseño propio.</p>
            <a className="btn btn--primary" href="#solicitar">Pedir mi lugar</a>
          </div>
        </section>
      </main>

      <footer className="foot container">
        <p className="foot-line">Hecho en Lisboa, para agencias que venden en español.</p>
        <nav aria-label="Pie">
          <a href="#como">Cómo funciona</a>
          <a href="#precio">Precio</a>
          <a href="/privacidad">Aviso de privacidad</a>
          <a href="mailto:hola@winflowapp.com">hola@winflowapp.com</a>
          <a href={loggedIn ? '/panel' : '/login'}>{loggedIn ? 'Ir a mi panel' : 'Entrar'}</a>
        </nav>
        <p className="foot-legal">© 2026 Winflow</p>
      </footer>
    </div>
  )
}
