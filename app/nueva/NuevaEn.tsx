// Versión en inglés de la landing (copia de Nueva.tsx con los textos traducidos; no se sincroniza sola con la versión en español).
import { Fragment, type CSSProperties } from 'react'
import PilotForm from '../_landing/PilotForm'
import ProcessDemo from '../_landing/ProcessDemoEn'
import { SiteFooter } from '../_landing/Landing'
import FlowField from './FlowField'
import Intro from './Intro'
import { INTRO_SCRIPT } from './introScript'
import Nav from './Nav'
import PbFlow from './PbFlow'
import Reel from './Reel'
import TypeLead from './TypeLead'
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

export default function NuevaEn({ loggedIn = false }: { loggedIn?: boolean }) {
  return (
    <div className="lp lp2" lang="en">
      <script dangerouslySetInnerHTML={{ __html: INTRO_SCRIPT }} />
      <Intro />
      <Nav loggedIn={loggedIn} lang="en" />

      <main>
        {/* ── Arranque: el logo ya pasó, queda el eslogan sobre las ondas ── */}
        <div className="stage" id="stage">
          <section className="lp-hero lp-hero2" id="inicio">
            <FlowField className="lp-hero-ribbons" count={20} tone="dark" amp={54} seed={1.3} band={[0.2, 0.86]} radius={230} />
            <div className="lp-hero-in lp-hero-c">
              <h1>
                <span className="h1-l1"><Words text="Proposals that sound like your brand." /></span>
                <span className="lp-h1-2">
                  <Words text="And a follow-up that never slips." from={6} />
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
              <TypeLead lang="en" />
              <div className="lp-cta rv-fade">
                <a className="lp-btn lp-btn-primary lp-btn-go" href="#solicitar">Request pilot<svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M4 10h11m-4.500-4.500L15 10l-4.500 4.500" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></a>
                <a className="lp-btn lp-btn-ghost" href="#como">See how it works</a>
              </div>
              <p className="lp-note rv-fade">First month free, no card needed, for businesses in the founding pilot.</p>
            </div>
          </section>
          <Edge className="edge-stage" />
        </div>

        {/* ── Lo que hace ── */}
        <ul className="st" aria-label="What Winflow does">
          <li><b>Your tone, your brand, your colors and your logo</b><span>We learn from how you do it.</span></li>
          <li><b>Facts checked by filters</b><span>And the final decision is still yours.</span></li>
          <li><b>Its own page and PDF</b><span>Your client opens it from a link.</span></li>
          <li><b>Follow-up without having to remember</b><span>It goes out on its own, at each client’s pace.</span></li>
        </ul>

        {/* ── Cómo funciona (recorrido animado) ── */}
        <section className="lp-how lp-how2" id="como">
          <FlowField count={14} tone="light" className="lp-how-ribbons" seed={2.1}/>
          <div className="lp-how-in">
            <h2>Your proposal ready in 6 simple steps.</h2>
            <ProcessDemo />
          </div>
        </section>

        {/* ── Estilos de propuesta ── */}
        <section className="sty" id="estilos">
          <FlowField count={12} tone="light" className="sty-waves" seed={3.3}/>
          <div className="sty-in">
            <div className="sty-head">
              <h2>Each proposal, made for your prospect’s industry.</h2>
              <p className="lp-sub">
                Winflow reads what your prospect does and proposes a design made for their sector, with your logo and your colors. You can change it.
              </p>
            </div>
            <Reel lang="en" />
          </div>
        </section>

        {/* ── Problema: un hilo que se rompe ── */}
        <section className="pb" id="problema">
          <h2>A deal is rarely lost on the call. It is lost in what comes after.</h2>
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
                <h3>The proposal takes too long</h3>
                <p>Each one is built from scratch between a thousand other tasks, and while you finish it the prospect goes cold.</p>
              </li>
              <li>
                <h3>It sounds like a template</h3>
                <p>A generic PDF doesn’t tell the prospect you understood their business. One made with generic AI, even less.</p>
              </li>
              <li>
                <h3>The follow-up falls through</h3>
                <p>Without a timely reminder, a sent proposal goes unanswered and nobody notices.</p>
              </li>
            </ol>
          </PbFlow>
        </section>

        {/* ── Producto ── */}
        <section className="lp-section lp-product" id="producto">
          <h2>Your voice, your brand and facts that hold up.</h2>

          <div className="lp-feature">
            <div className="lp-feature-copy">
              <h3>Sounds like you, not like an AI</h3>
              <p>
                Winflow writes from your company profile: your tone of voice, your services and prices, your success stories and real examples of how you write. The result carries your logo and your colors, and reads as if you had written it on a good day.
              </p>
            </div>
            <div className="lp-feature-visual" aria-hidden="true">
              <FlowField count={13} tone="dark" className="fv-waves" seed={0.4} speed={0.8}/>
              <div className="lp-mini">
                <p className="lp-mini-h">Company profile</p>
                <div className="lp-mini-row"><span className="lp-mini-logo">EB</span><div><b>Estudio Brújula</b><span>Marketing for local businesses</span></div></div>
                <p className="lp-mini-l">Brand colors</p>
                <div className="lp-swatches"><i style={{ background: '#1f3a5f' }} /><i style={{ background: '#e0a458' }} /><i style={{ background: '#f4efe6' }} /><i style={{ background: '#2b2b2b' }} /></div>
                <p className="lp-mini-l">Tone of voice</p>
                <div className="lp-tags"><span>Warm</span><span>Direct</span><span>No jargon</span><span>Friendly with clients</span></div>
              </div>
            </div>
          </div>

          <div className="lp-feature lp-feature-rev">
            <div className="lp-feature-copy">
              <h3>A second check before sending</h3>
              <p>
                Every proposal goes through a second review: we check that the figures, deadlines and claims match what you have loaded about your company and what we know about the prospect. If something changes, we automatically show you what was detected, what was changed and why. You have the final say.
              </p>
            </div>
            <div className="lp-feature-visual" aria-hidden="true">
              <FlowField count={13} tone="dark" className="fv-waves" seed={2.4} speed={0.8}/>
              <div className="lp-mini">
                <p className="lp-mini-h"><span className="lp-badge ok">Verified</span> We corrected 1 sentence</p>
                <p className="lp-mini-l">It said</p>
                <p className="lp-quote lp-quote-old">“63% of restaurants lose customers by answering late.”</p>
                <p className="lp-mini-l">Now it says</p>
                <p className="lp-quote lp-quote-new">“Answering messages late is costing you bookings.”</p>
                <p className="lp-mini-l">Why</p>
                <p className="lp-mini-p">The figure was not in your data or on the prospect’s website.</p>
              </div>
            </div>
          </div>

          <div className="lp-feature">
            <div className="lp-feature-copy">
              <h3>Its own link, with a PDF option</h3>
              <p>
                Each proposal lives on its own web link with your brand, and your client can also download it as a PDF. They can accept or book a call from there. You see when they open it.
              </p>
            </div>
            <div className="lp-feature-visual" aria-hidden="true">
              <FlowField count={13} tone="dark" className="fv-waves" seed={4.1} speed={0.8}/>
              <div className="lp-mini">
                <p className="lp-mini-h">Casa Olmo picks a plan</p>
                <div className="lp-opts">
                  <div><span>Essential</span><b>Social media</b><small>Calendar and monthly report</small></div>
                  <div className="rec"><em>Recommended</em><span>Growth</span><b>Social and campaigns</b><small>Plus a website, one-time</small></div>
                </div>
                <div className="lp-mock-actions"><span className="p">Accept proposal</span><span>Download PDF</span></div>
              </div>
            </div>
          </div>

          <div className="lp-feature lp-feature-rev">
            <div className="lp-feature-copy">
              <h3>Automatic follow-up, at each client’s pace</h3>
              <p>
                Reminders written in your tone. You choose the pace (fast, normal or slow) or let Winflow adjust it by industry and type of prospect, because not every client decides the same way. They stop when the prospect accepts or when you send a new proposal, and you can pause them whenever you like.
              </p>
            </div>
            <div className="lp-feature-visual" aria-hidden="true">
              <FlowField count={13} tone="dark" className="fv-waves" seed={5.2} speed={0.8}/>
              <div className="lp-mini">
                <p className="lp-mini-h">Casa Olmo follow-ups</p>
                <ul className="lp-timeline">
                  <li className="done"><b>Day 3</b><span>Sent · Asks if they could review the proposal</span></li>
                  <li className="next"><b>Day 7</b><span>Scheduled · Goes out on its own</span></li>
                  <li><b>Day 14</b><span>Scheduled · Final reminder</span></li>
                </ul>
                <div className="lp-tags"><span>Pace tuned to the industry</span><span>Pause</span></div>
              </div>
            </div>
          </div>

          <div className="lp-feature">
            <div className="lp-feature-copy">
              <h3>Your video calls, connected</h3>
              <p>
                Paste your Zoom, Google Meet or Microsoft Teams meeting link and a bot joins the video call, with notice to the participants, and transcribes it. Winflow builds the proposal from what was said, with nothing to download or upload. For phone calls, you still paste your notes or the transcript.
              </p>
            </div>
            <div className="lp-feature-visual" aria-hidden="true">
              <FlowField count={13} tone="dark" className="fv-waves" seed={1.1} speed={0.8}/>
              <div className="lp-mini">
                <p className="lp-mini-h">From the call to the proposal</p>
                <div className="lp-conns is-live">
                  <div><b>Zoom</b><em>Available</em></div>
                  <div><b>Google Meet</b><em>Available</em></div>
                  <div><b>Teams</b><em>Available</em></div>
                </div>
                <div className="lp-conn-now"><span className="lp-badge ok">By phone</span><b>Pasted notes or transcript</b></div>
              </div>
            </div>
          </div>
        </section>

        {/* ── Piloto fundador ── */}
        <section className="lp-pilot" id="piloto">
          <div className="lp-pilot-in">
            <h2>Enjoy the benefits of early access.</h2>
            <p className="lp-sub">
              We are opening Winflow to a small group of businesses that sell with proposals. It is a single all-inclusive plan; the only thing that changes over time is the price.
            </p>
            <ol className="lp-pt">
              <li className="now">
                <span className="lp-pt-when">Month 1</span>
                <b className="lp-pt-price">Free</b>
                <p>Try it with your own prospects. No card.</p>
              </li>
              <li>
                <span className="lp-pt-when">Months 2 to 4</span>
                <b className="lp-pt-price">~$275 <small>MXN/month</small></b>
                <p>Half the price of the Starter plan.</p>
              </li>
              <li>
                <span className="lp-pt-when">From month 5 on</span>
                <b className="lp-pt-price">From $549 <small>MXN/month</small></b>
                <p>Reference price of the Starter plan. We confirm it with you before charging.</p>
              </li>
            </ol>
            <ul className="lp-checks">
              <li>All features during the pilot, without the Starter plan limits.</li>
              <li>We help you load your brand, services and stories.</li>
              <li>Limited spots, so we can look after each business closely.</li>
            </ul>
            <a className="lp-btn lp-btn-primary" href="#solicitar">I want a spot</a>
          </div>
        </section>

        {/* ── Preguntas ── */}
        <section className="lp-section lp-faq" id="preguntas">
          <div className="lp-faq-head">
            <h2>What people usually ask us.</h2>
            <p className="lp-sub">Any other question? Write to us at <a href="mailto:hola@winflowapp.com">hola@winflowapp.com</a>.</p>
          </div>
          <div className="lp-faq-list">
            <details>
              <summary>Can the AI make up facts in my proposals?</summary>
              <p>
                Any AI can be wrong, which is why the second check exists: it verifies that figures, deadlines and claims match what you loaded and the prospect’s website. Anything without support is corrected or flagged for you to review. And nothing is sent without your approval.
              </p>
            </details>
            <details>
              <summary>Do proposals go out under my company’s name?</summary>
              <p>Yes. They carry your logo, your colors and your company name, and when the prospect replies, the reply comes to you.</p>
            </details>
            <details>
              <summary>What kind of businesses is it for?</summary>
              <p>
                For any business or professional who sells services or projects with a proposal involved: marketing or design agencies, consultancies, law and accounting firms, architecture studios, construction companies, technology companies, B2B suppliers, clinics and more. Today we are testing it with small agencies, but if you also sell with proposals, Winflow is for you.
              </p>
            </details>
            <details>
              <summary>Do I need a card for the pilot?</summary>
              <p>No. The first month is free with no card. Before any charge we confirm the price with you and you decide whether to continue.</p>
            </details>
            <details>
              <summary>What happens to my data and my prospects’ data?</summary>
              <p>
                They are yours. We do not sell them or use them for advertising, and you can ask for them to be deleted. The details are in the{' '}
                <a href="/privacidad">privacy notice (in Spanish)</a>.
              </p>
            </details>
            <details>
              <summary>Does it connect to my calls or my CRM?</summary>
              <p>
                To your video calls, yes: Zoom, Google Meet and Microsoft Teams. A bot joins the meeting (you let the participants know and admit it from the waiting room) and transcribes it. To phone calls, no: there you paste your notes or the transcript. It does not connect to a CRM yet.
              </p>
            </details>
            <details>
              <summary>Does Winflow work in English?</summary>
              <p>
                Today Winflow is built for Spanish-speaking markets: the app and the proposals it writes are in Spanish. English proposals
                are on our list. Tell us in the form if you need them and we will prioritize it.
              </p>
            </details>
          </div>
        </section>

        {/* ── Solicitar piloto ── */}
        <section className="lp-request lp-request2" id="solicitar">
          <FlowField count={12} tone="light" className="lp-request-ribbons" seed={4.4}/>
          <div className="lp-request-in">
            <div className="lp-request-copy">
              <h2>Request your spot in the founding pilot.</h2>
              <ol className="lp-next">
                <li><b>You tell us about your company</b><span>It takes a minute.</span></li>
                <li><b>We write to you</b><span>To schedule a short kickoff.</span></li>
                <li><b>We load your brand together</b><span>And you send your first proposal.</span></li>
              </ol>
            </div>
            <PilotForm lang="en" />
          </div>
        </section>
      </main>

      <Edge className="edge-foot" fill="#0b202b" />
      <SiteFooter loggedIn={loggedIn} lang="en" />
    </div>
  )
}
