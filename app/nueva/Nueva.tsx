import { Fragment, type CSSProperties } from 'react'
import PilotForm from '../_landing/PilotForm'
import ProcessDemo from '../_landing/ProcessDemo'
import { SiteFooter } from '../_landing/Landing'
import FlowField from './FlowField'
import Intro from './Intro'
import { INTRO_SCRIPT } from './introScript'
import Nav from './Nav'
import PbFlow from './PbFlow'
import Reel from './Reel'
import '../_landing/landing.css'
import './nueva.css'

// Borde ondulado entre secciones: la forma de las líneas del logo en vez de un corte recto.
function Edge({ className = '', fill = 'var(--paper)', flip = false }: { className?: string; fill?: string; flip?: boolean }) {
  return (
    <svg className={`edge ${className}`} viewBox="0 0 1440 96" preserveAspectRatio="none" aria-hidden="true" focusable="false" style={flip ? { transform: 'scaleY(-1)' } : undefined}>
      <path d="M0 96 V52 C 210 8 420 104 700 56 S 1220 6 1440 58 V96 Z" fill={fill} />
    </svg>
  )
}


// Texto que entra palabra por palabra (la animación la maneja el CSS con --i).
function Words({ text, from = 0, cls = 'wz' }: { text: string; from?: number; cls?: string }) {
  return (
    <>
      {text.split(' ').map((w, i) => (
        <Fragment key={i}>
          <span className={cls} style={{ '--i': from + i } as CSSProperties}>{w}</span>{' '}
        </Fragment>
      ))}
    </>
  )
}

// Frases con color propio, que entran en cadena (cada parte continúa el conteo de la anterior).
function Phrases({ parts }: { parts: [string, string?][] }) {
  let n = 0
  return (
    <>
      {parts.map(([t, c], k) => {
        const el = <Words key={k} text={t} from={n} cls={`wz wz-p ${c ?? ''}`} />
        n += t.split(' ').length
        return el
      })}
    </>
  )
}

export default function Nueva({ loggedIn = false }: { loggedIn?: boolean }) {
  return (
    <div className="lp lp2">
      <script dangerouslySetInnerHTML={{ __html: INTRO_SCRIPT }} />
      <Intro />
      <Nav loggedIn={loggedIn} />

      <main>
        {/* ── Arranque: el logo ya pasó, queda el eslogan sobre las ondas ── */}
        <div className="stage" id="stage">
          <section className="lp-hero lp-hero2" id="inicio">
            <FlowField className="lp-hero-ribbons" count={20} tone="dark" amp={54} seed={1.3} band={[0.2, 0.86]} radius={230} />
            <div className="lp-hero-in lp-hero-c">
              <h1>
                <span className="h1-l1"><Words text="Propuestas que suenan a tu agencia." /></span>
                <span className="lp-h1-2">
                  <Words text="Y un seguimiento que no se olvida." from={6} />
                  <svg className="h1-wave" viewBox="0 0 420 34" preserveAspectRatio="none" aria-hidden="true" focusable="false">
                    <defs>
                      <linearGradient id="h1w" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0" stopColor="#5fa3a0" />
                        <stop offset="0.55" stopColor="#8fc0ac" />
                        <stop offset="1" stopColor="#e8706f" />
                      </linearGradient>
                    </defs>
                    <path className="w1" d="M2 12 C 40 0, 70 0, 105 10 S 170 20, 210 9 S 280 -1, 318 9 S 385 18, 418 4" fill="none" stroke="url(#h1w)" strokeWidth="3.6" strokeLinecap="round" pathLength="1" />
                    <path className="w2" d="M2 20 C 40 8, 70 8, 105 18 S 170 28, 210 17 S 280 7, 318 17 S 385 26, 418 12" fill="none" stroke="url(#h1w)" strokeWidth="2" strokeLinecap="round" pathLength="1" />
                    <path className="w3" d="M2 28 C 40 16, 70 16, 105 26 S 170 36, 210 25 S 280 15, 318 25 S 385 34, 418 20" fill="none" stroke="url(#h1w)" strokeWidth="1.2" strokeLinecap="round" pathLength="1" />
                  </svg>
                </span>
              </h1>
              <p className="lp-lead">
                <Phrases
                  parts={[
                    ['Winflow aprende'],
                    ['cómo habla tu agencia', 'em-mint'],
                    ['y convierte lo que te contó el prospecto en'],
                    ['una propuesta hecha para él,', 'em-white'],
                    ['con tu marca y precios claros.'],
                  ]}
                />
                <span className="lead-2">
                  <Words cls="wz wz-p" text="Después le da" from={26} />
                  <Words cls="wz wz-p em-coral" text="seguimiento por ti." from={29} />
                </span>
              </p>
              <div className="lp-cta rv-fade">
                <a className="lp-btn lp-btn-primary lp-btn-go" href="#solicitar">Solicitar piloto<svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M4 10h11m-4.500-4.500L15 10l-4.500 4.500" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></a>
                <a className="lp-btn lp-btn-ghost" href="#como">Ver cómo funciona</a>
              </div>
              <p className="lp-note rv-fade">Primer mes gratis y sin tarjeta para las agencias del piloto fundador.</p>
            </div>
          </section>
          <Edge className="edge-stage" />
        </div>

        {/* ── Lo que hace ── */}
        <ul className="st" aria-label="Lo que hace Winflow">
          <li><b>Tu tono, tu marca, tus colores y tu logo</b><span>Aprendemos de cómo lo haces tú.</span></li>
          <li><b>Datos verificados con filtros</b><span>Y la decisión final sigue siendo tuya.</span></li>
          <li><b>Página propia y PDF</b><span>Tu cliente la abre desde un enlace.</span></li>
          <li><b>Seguimiento sin que te acuerdes</b><span>Sale solo, al ritmo de cada cliente.</span></li>
        </ul>

        {/* ── Cómo funciona (recorrido animado) ── */}
        <section className="lp-how lp-how2" id="como">
          <FlowField count={14} tone="light" className="lp-how-ribbons" seed={2.1}/>
          <div className="lp-how-in">
            <h2>Tu propuesta lista en 6 simples pasos.</h2>
            <p className="lp-sub">Se reproduce solo. También puedes dar clic en cualquier paso.</p>
            <ProcessDemo />
          </div>
        </section>

        {/* ── Problema: un hilo que se rompe ── */}
        <section className="pb" id="problema">
          <h2>Un trato casi nunca se pierde en la llamada. Se pierde en lo que viene después.</h2>
          <PbFlow>
            <svg className="pb-wave" viewBox="0 0 1000 190" preserveAspectRatio="none" aria-hidden="true" focusable="false">
              <defs>
                <linearGradient id="pbg" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0" stopColor="#173a4c" />
                  <stop offset="0.5" stopColor="#5fa3a0" />
                  <stop offset="1" stopColor="#e8706f" />
                </linearGradient>
              </defs>
              <path className="pb-line" d="M-10 96 C 70 96, 100 40, 167 40 S 330 150, 500 150 S 760 40, 833 40 S 940 96, 1010 96" fill="none" stroke="url(#pbg)" strokeWidth="2.2" vectorEffect="non-scaling-stroke" />
              <path className="pb-line pb-line-b" d="M-10 108 C 70 108, 100 52, 167 52 S 330 162, 500 162 S 760 52, 833 52 S 940 108, 1010 108" fill="none" stroke="url(#pbg)" strokeWidth="1.2" strokeOpacity="0.5" vectorEffect="non-scaling-stroke" />
            </svg>
            <i className="pb-dot pb-d1" aria-hidden="true" />
            <i className="pb-dot pb-d2" aria-hidden="true" />
            <i className="pb-dot pb-d3" aria-hidden="true" />
            <ol className="pb-items">
              <li>
                <h3>La propuesta tarda</h3>
                <p>Cada una se arma desde cero entre mil pendientes, y mientras la terminas el prospecto se enfría.</p>
              </li>
              <li>
                <h3>Suena a plantilla</h3>
                <p>Un PDF genérico no le dice al prospecto que entendiste su negocio. Y uno hecho con IA genérica, menos.</p>
              </li>
              <li>
                <h3>El seguimiento se cae</h3>
                <p>Sin un recordatorio a tiempo, la propuesta enviada se queda sin respuesta y nadie se entera.</p>
              </li>
            </ol>
          </PbFlow>
        </section>

        {/* ── Producto ── */}
        <section className="lp-section lp-product" id="producto">
          <h2>Tu voz, tu marca y datos que se sostienen.</h2>

          <div className="lp-feature">
            <div className="lp-feature-copy">
              <h3>Suena a ti, no a una IA</h3>
              <p>
                Winflow escribe a partir del perfil de tu agencia: tu tono de voz, tus servicios y precios, tus casos de éxito y ejemplos
                reales de cómo redactas. El resultado lleva tu logo y tus colores, y se lee como si lo hubieras escrito tú en un buen día.
              </p>
            </div>
            <div className="lp-feature-visual" aria-hidden="true">
              <FlowField count={13} tone="dark" className="fv-waves" seed={0.4} speed={0.8}/>
              <div className="lp-mini">
                <p className="lp-mini-h">Perfil de agencia</p>
                <div className="lp-mini-row"><span className="lp-mini-logo">EB</span><div><b>Estudio Brújula</b><span>Marketing para negocios locales</span></div></div>
                <p className="lp-mini-l">Colores de marca</p>
                <div className="lp-swatches"><i style={{ background: '#1f3a5f' }} /><i style={{ background: '#e0a458' }} /><i style={{ background: '#f4efe6' }} /><i style={{ background: '#2b2b2b' }} /></div>
                <p className="lp-mini-l">Tono de voz</p>
                <div className="lp-tags"><span>Cercano</span><span>Directo</span><span>Sin tecnicismos</span><span>Tutea al cliente</span></div>
              </div>
            </div>
          </div>

          <div className="lp-feature lp-feature-rev">
            <div className="lp-feature-copy">
              <h3>Un segundo filtro antes de enviar</h3>
              <p>
                Cada propuesta pasa por una segunda revisión: comprobamos que las cifras, los plazos y las afirmaciones coincidan con lo
                que tienes cargado de tu agencia y con lo que sabemos del prospecto. Si algo cambia, te mostramos automáticamente qué se
                detectó, qué se cambió y por qué. Tú tienes la última palabra.
              </p>
            </div>
            <div className="lp-feature-visual" aria-hidden="true">
              <FlowField count={13} tone="dark" className="fv-waves" seed={2.4} speed={0.8}/>
              <div className="lp-mini">
                <p className="lp-mini-h"><span className="lp-badge ok">Verificada</span> Corregimos 1 frase</p>
                <p className="lp-mini-l">Decía</p>
                <p className="lp-quote lp-quote-old">«El 63% de los restaurantes pierde clientes por responder tarde.»</p>
                <p className="lp-mini-l">Ahora dice</p>
                <p className="lp-quote lp-quote-new">«Responder tarde a los mensajes te está costando reservas.»</p>
                <p className="lp-mini-l">Por qué</p>
                <p className="lp-mini-p">La cifra no aparecía en tus datos ni en el sitio del prospecto.</p>
              </div>
            </div>
          </div>

          <div className="lp-feature">
            <div className="lp-feature-copy">
              <h3>Un enlace propio, con opción de PDF</h3>
              <p>
                Cada propuesta vive en un enlace de internet con tu marca, y tu cliente también puede descargarla en PDF. Las opciones
                de precio separan lo mensual de lo que se paga una sola vez, y puede aceptar o agendar una llamada desde ahí. Tú ves
                cuándo la abre.
              </p>
            </div>
            <div className="lp-feature-visual" aria-hidden="true">
              <FlowField count={13} tone="dark" className="fv-waves" seed={4.1} speed={0.8}/>
              <div className="lp-mini">
                <p className="lp-mini-h">Opciones de inversión</p>
                <div className="lp-opts">
                  <div><span>Esencial</span><b>$9,500<small>/mes</small></b></div>
                  <div className="rec"><em>Recomendada</em><span>Crecimiento</span><b>$17,500<small>/mes</small></b><small>+ $14,500 una sola vez</small></div>
                </div>
                <div className="lp-mock-actions"><span className="p">Aceptar propuesta</span><span>Descargar PDF</span></div>
              </div>
            </div>
          </div>

          <div className="lp-feature lp-feature-rev">
            <div className="lp-feature-copy">
              <h3>Seguimiento automático, al ritmo de cada cliente</h3>
              <p>
                Recordatorios escritos con tu tono. Tú eliges el ritmo (rápido, normal o pausado) o dejas que Winflow lo ajuste solo
                según el sector y el tipo de prospecto, porque no todos los clientes deciden igual. Se detienen cuando el prospecto
                acepta o cuando le envías una propuesta nueva, y puedes pausarlos cuando quieras.
              </p>
            </div>
            <div className="lp-feature-visual" aria-hidden="true">
              <FlowField count={13} tone="dark" className="fv-waves" seed={5.2} speed={0.8}/>
              <div className="lp-mini">
                <p className="lp-mini-h">Seguimientos de Casa Olmo</p>
                <ul className="lp-timeline">
                  <li className="done"><b>Día 3</b><span>Enviado · Pregunta si pudo revisar la propuesta</span></li>
                  <li className="next"><b>Día 7</b><span>Programado · Sale solo</span></li>
                  <li><b>Día 14</b><span>Programado · Último recordatorio</span></li>
                </ul>
                <div className="lp-tags"><span>Ritmo ajustado al sector</span><span>Pausar</span></div>
              </div>
            </div>
          </div>

          <div className="lp-feature">
            <div className="lp-feature-copy">
              <h3>Tus llamadas y videollamadas, conectadas <span className="lp-soon-tag">Próximamente</span></h3>
              <p>
                Hacia allá vamos: que Winflow tome los datos directo de tu llamada por Zoom, Meet o Teams, y la propuesta esté lista al
                colgar. Hoy ya puedes pegar tus notas o la transcripción y obtener el mismo resultado. Cuéntanos en el formulario cómo
                registras tus llamadas y lo priorizamos con eso.
              </p>
            </div>
            <div className="lp-feature-visual" aria-hidden="true">
              <FlowField count={13} tone="dark" className="fv-waves" seed={1.1} speed={0.8}/>
              <div className="lp-mini">
                <p className="lp-mini-h">De la llamada a la propuesta</p>
                <div className="lp-conns">
                  <div><b>Zoom</b><em>Próximamente</em></div>
                  <div><b>Google Meet</b><em>Próximamente</em></div>
                  <div><b>Teams</b><em>Próximamente</em></div>
                </div>
                <div className="lp-conn-now"><span className="lp-badge ok">Disponible hoy</span><b>Notas o transcripción pegadas</b></div>
              </div>
            </div>
          </div>
        </section>

        {/* ── Estilos de propuesta ── */}
        <section className="sty" id="estilos">
          <FlowField count={12} tone="light" className="sty-waves" seed={3.3}/>
          <div className="sty-in">
            <div className="sty-head">
              <h2>Cada propuesta, con el estilo de tu marca.</h2>
              <p className="lp-sub">
                Cinco estilos de diapositivas, con tu logo y tus colores. Winflow propone uno según tu marca y tu prospecto, y tú puedes cambiarlo.
              </p>
            </div>
            <Reel />
          </div>
        </section>

        {/* ── Piloto fundador ── */}
        <section className="lp-pilot" id="piloto">
          <div className="lp-pilot-in">
            <h2>Disfruta los beneficios del early access.</h2>
            <p className="lp-sub">
              Estamos abriendo Winflow a un grupo pequeño de agencias. Es un solo plan con todo incluido; lo único que cambia con el
              tiempo es el precio.
            </p>
            <ol className="lp-pt">
              <li className="now">
                <span className="lp-pt-when">Mes 1</span>
                <b className="lp-pt-price">Gratis</b>
                <p>Lo pruebas con tus propios prospectos. Sin tarjeta.</p>
              </li>
              <li>
                <span className="lp-pt-when">Meses 2 a 4</span>
                <b className="lp-pt-price">~$275 <small>MXN/mes</small></b>
                <p>La mitad del precio del plan Starter.</p>
              </li>
              <li>
                <span className="lp-pt-when">Del mes 5 en adelante</span>
                <b className="lp-pt-price">Desde $549 <small>MXN/mes</small></b>
                <p>Precio de referencia del plan Starter. Lo confirmamos contigo antes de cobrar.</p>
              </li>
            </ol>
            <ul className="lp-checks">
              <li>Todas las funciones durante el piloto, sin los límites del plan Starter.</li>
              <li>Te acompañamos a cargar tu marca, servicios y casos.</li>
              <li>Cupo limitado, para atender de cerca a cada agencia.</li>
            </ul>
            <a className="lp-btn lp-btn-primary" href="#solicitar">Quiero un lugar</a>
          </div>
        </section>

        {/* ── Preguntas ── */}
        <section className="lp-section lp-faq" id="preguntas">
          <div className="lp-faq-head">
            <h2>Lo que suelen preguntarnos.</h2>
            <p className="lp-sub">¿Tienes otra duda? Escríbenos a <a href="mailto:hola@winflowapp.com">hola@winflowapp.com</a>.</p>
          </div>
          <div className="lp-faq-list">
            <details>
              <summary>¿La IA puede inventar datos en mis propuestas?</summary>
              <p>
                Cualquier IA puede equivocarse, y por eso existe el segundo filtro: revisa que cifras, plazos y afirmaciones coincidan con
                lo que tú cargaste y con el sitio del prospecto. Lo que no tiene respaldo se corrige o se te marca para que lo revises.
                Además, nada se envía sin que tú lo apruebes.
              </p>
            </details>
            <details>
              <summary>¿Las propuestas salen a nombre de mi agencia?</summary>
              <p>Sí. Llevan tu logo, tus colores y el nombre de tu agencia, y cuando el prospecto responde, la respuesta te llega a ti.</p>
            </details>
            <details>
              <summary>¿Para qué tipo de agencias es?</summary>
              <p>
                Para agencias y estudios pequeños que venden servicios con propuesta de por medio: marketing, redes sociales, diseño,
                desarrollo web, contenido o consultoría.
              </p>
            </details>
            <details>
              <summary>¿Necesito tarjeta para el piloto?</summary>
              <p>No. El primer mes es gratis y sin tarjeta. Antes de cualquier cobro te confirmamos el precio y tú decides si sigues.</p>
            </details>
            <details>
              <summary>¿Qué pasa con mis datos y los de mis prospectos?</summary>
              <p>
                Son tuyos. No los vendemos ni los usamos para publicidad, y puedes pedir que se borren. El detalle está en el{' '}
                <a href="/privacidad">aviso de privacidad</a>.
              </p>
            </details>
            <details>
              <summary>¿Se conecta con mis llamadas o mi CRM?</summary>
              <p>
                Todavía no. Hoy capturas los datos del prospecto y pegas tus notas o la transcripción. La conexión con llamadas y
                videollamadas es lo siguiente en la lista.
              </p>
            </details>
          </div>
        </section>

        {/* ── Solicitar piloto ── */}
        <section className="lp-request lp-request2" id="solicitar">
          <FlowField count={12} tone="light" className="lp-request-ribbons" seed={4.4}/>
          <div className="lp-request-in">
            <div className="lp-request-copy">
              <h2>Pide tu lugar en el piloto fundador.</h2>
              <ol className="lp-next">
                <li><b>Nos cuentas de tu agencia</b><span>Toma un minuto.</span></li>
                <li><b>Te escribimos</b><span>Para agendar un arranque corto.</span></li>
                <li><b>Cargamos tu marca juntos</b><span>Y envías tu primera propuesta.</span></li>
              </ol>
            </div>
            <PilotForm />
          </div>
        </section>
      </main>

      <Edge className="edge-foot" fill="#0b202b" />
      <SiteFooter loggedIn={loggedIn} />
    </div>
  )
}
