// Separación silábica del español para títulos largos: inserta guiones suaves (U+00AD) para que, si una palabra no cabe
// en el renglón, se corte por sílabas («Entrega-/bles») y no a media sílaba. Aproximación práctica, no un silabeador completo.

const SOFT = '\u00ad'
const VOWELS = 'aeiouáéíóúüAEIOUÁÉÍÓÚÜ'
const WEAK = 'iuüIUÜ'
const isV = (c: string) => VOWELS.includes(c)
const isWeak = (c: string) => WEAK.includes(c)
// Grupos de consonantes que no se separan (la segunda es l o r) y dígrafos que cuentan como una sola consonante.
const INSEP = /^(pr|pl|br|bl|fr|fl|tr|dr|cr|cl|gr|gl|kr|kl)$/i
const DIGRAPH = /^(ch|ll|rr)$/i

/** Posiciones (en letras) donde se puede cortar la palabra. */
function breaks(word: string): number[] {
  const w = [...word]
  // 1) Núcleos vocálicos: dos vocales juntas forman diptongo si alguna es débil sin tilde; si no, hiato.
  const nuclei: [number, number][] = []
  let i = 0
  while (i < w.length) {
    if (!isV(w[i])) { i++; continue }
    let j = i
    while (j + 1 < w.length && isV(w[j + 1]) && (isWeak(w[j]) || isWeak(w[j + 1]))) j++
    nuclei.push([i, j])
    i = j + 1
  }
  const out: number[] = []
  for (let n = 0; n + 1 < nuclei.length; n++) {
    const a = nuclei[n][1] + 1, b = nuclei[n + 1][0]
    // consonantes entre núcleos, con dígrafos como una unidad
    const units: string[] = []
    for (let k = a; k < b; k++) {
      const two = (w[k] + (w[k + 1] ?? '')).toLowerCase()
      if (k + 1 < b && DIGRAPH.test(two)) { units.push(w[k] + w[k + 1]); k++ } else units.push(w[k])
    }
    const len = (arr: string[]) => arr.reduce((s, u) => s + u.length, 0)
    let cut: number
    if (units.length === 0) cut = a
    else if (units.length === 1) cut = a
    else if (units.length === 2) cut = INSEP.test(units.join('')) ? a : a + len(units.slice(0, 1))
    else if (units.length === 3) cut = a + len(units.slice(0, INSEP.test(units.slice(1).join('')) ? 1 : 2))
    else cut = a + len(units.slice(0, 2))
    out.push(cut)
  }
  return out
}

/** Inserta guiones suaves en las palabras largas de un texto. */
export function hyphenateEs(text: string, minLen = 8): string {
  return text.replace(/[A-Za-zÁÉÍÓÚÜáéíóúüÑñ]{2,}/g, word => {
    if (word.length < minLen) return word
    const cuts = breaks(word).filter(p => p >= 2 && word.length - p >= 3)
    if (!cuts.length) return word
    let res = '', last = 0
    for (const p of cuts) { res += word.slice(last, p) + SOFT; last = p }
    return res + word.slice(last)
  })
}
