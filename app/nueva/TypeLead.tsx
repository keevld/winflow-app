import { Fragment, type CSSProperties } from 'react'

// El párrafo del arranque se escribe solo, letra por letra. Lo importante sale del texto corriente: cuando llega
// una frase clave, al terminar de escribirla, salta de la pantalla (crece de golpe, rebota y se enciende) y se queda grande y clara.
// Todo el tiempo se calcula aquí (determinista, igual en servidor y cliente) y la animación la mueve el CSS con --t.

type Seg = { t: string; em?: boolean }

const LINES: Seg[][] = [
  [
    { t: 'Winflow aprende ' },
    { t: 'cómo habla tu empresa', em: true },
    { t: ' y convierte lo que te contó tu cliente en ' },
    { t: 'una propuesta hecha para él,', em: true },
    { t: ' con tu marca y precios claros.' },
  ],
  [{ t: 'Después le da ' }, { t: 'seguimiento por ti.', em: true }],
]

const LINES_EN: Seg[][] = [
  [
    { t: 'Winflow learns ' },
    { t: 'how your company talks', em: true },
    { t: ' and turns what your client told you into ' },
    { t: 'a proposal made for them,', em: true },
    { t: ' with your brand and clear prices.' },
  ],
  [{ t: 'Then it ' }, { t: 'follows up for you.', em: true }],
]

const full = (lines: Seg[][]) => lines.map(l => l.map(s => s.t).join('')).join(' ')

const STEP = 13 // ms por letra
const jitter = (n: number) => ((n * 37) % 5) * 4 // un poco de irregularidad, siempre la misma

type Out = { ch: string; at: number; gap: number; last?: boolean }
type Chunk = { em: boolean; chars: Out[]; end: number }

function plan(LINES: Seg[][]): { lines: Chunk[][] } {
  let t = 0
  let n = 0
  const lines: Chunk[][] = []
  for (const line of LINES) {
    const chunks: Chunk[] = []
    for (const seg of line) {
      if (seg.em) t += 130 // una pausa corta antes de la frase clave
      const chars: Out[] = []
      for (const ch of seg.t) {
        const at = t
        t += STEP + jitter(n++) + (ch === ',' || ch === '.' ? 200 : 0)
        chars.push({ ch, at, gap: t - at })
      }
      const end = t // la frase clave "salta" justo cuando se termina de escribir
      if (seg.em) t += 330 // y se deja respirar un instante antes de seguir escribiendo
      chunks.push({ em: !!seg.em, chars, end })
    }
    lines.push(chunks)
    t += 320 // pausa entre renglones
  }
  const lastLine = lines[lines.length - 1]
  const lastChunk = lastLine[lastLine.length - 1]
  lastChunk.chars[lastChunk.chars.length - 1].last = true
  return { lines }
}

const PLAN = plan(LINES)
const PLAN_EN = plan(LINES_EN)

export default function TypeLead({ lang = 'es' }: { lang?: 'es' | 'en' }) {
  const PLAN_X = lang === 'en' ? PLAN_EN : PLAN
  const FULL = full(lang === 'en' ? LINES_EN : LINES)
  return (
    <p className="lp-lead lp-type">
      <span className="lead-sr">{FULL}</span>
      <span aria-hidden="true">
        {PLAN_X.lines.map((chunks, li) => (
          <span key={li} className={li ? 'lead-2' : 'lead-1'}>
            {chunks.map((c, ci) => {
              const chars = c.chars.map((o, k) => (
                <span
                  key={k}
                  className={`tc${o.last ? ' tc-last' : ''}`}
                  style={{ '--t': o.at, '--cs': `${o.gap}ms` } as CSSProperties}
                >
                  {o.ch}
                </span>
              ))
              return c.em ? (
                <span key={ci} className="tm" style={{ '--e': c.end } as CSSProperties}>
                  {chars}
                </span>
              ) : (
                <Fragment key={ci}>{chars}</Fragment>
              )
            })}
          </span>
        ))}
      </span>
    </p>
  )
}
