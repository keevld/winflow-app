import { splitTotals, type PriceItem } from '@/lib/commercial'

// Formato de montos de la propuesta comercial (lo comparten el diseño clásico y el diseño por industria).

// Montos sin ceros de relleno y con la moneda, porque la empresa puede vender en varios países de LATAM.
export const money = (n: number, cur: string) => {
  try {
    return `${new Intl.NumberFormat('es-MX', { style: 'currency', currency: cur, minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(n)} ${cur}`
  } catch {
    return `${n.toLocaleString('es-MX')} ${cur}`
  }
}

// Muestra por separado lo mensual y lo de una sola vez, para no sumar peras con manzanas.
export const itemsTotalsText = (items: PriceItem[]) => {
  const { recurring, once } = splitTotals(items)
  const parts = [
    ...Object.entries(recurring).map(([cur, v]) => `${money(v, cur)}/mes`),
    ...Object.entries(once).map(([cur, v]) => `${money(v, cur)}${Object.keys(recurring).length ? ' una sola vez' : ''}`),
  ]
  return parts.length ? parts.join(' + ') : 'Por definir'
}

export const longDateIso = (iso: string) =>
  new Date(`${iso.slice(0, 10)}T12:00:00`).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' })
