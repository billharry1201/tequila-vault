export const usd = (n: number | string | null | undefined) =>
  '$' + Math.round(Number(n ?? 0)).toLocaleString('en-US')

export const day = (d: string | null | undefined) =>
  d ? new Date(d.length === 10 ? d + 'T12:00:00' : d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—'

export type Settings = {
  price_per_liter: number; liters_per_barrel: number; barrels_per_lot: number; hold_months: number
  exit_low: number; exit_high: number; evaporation_pct: number; lots_available: number
}

/** Months a barrel has spent in oak, and its tequila category at that age. */
export function stage(fill: string | null) {
  if (!fill) return { months: 0, name: 'Not yet filled' }
  const f = new Date(fill + 'T12:00:00'), n = new Date()
  const months = Math.max(0, (n.getFullYear() - f.getFullYear()) * 12 + n.getMonth() - f.getMonth() - (n.getDate() < f.getDate() ? 1 : 0))
  const name = months < 2 ? 'Blanco' : months < 12 ? 'Reposado' : months < 36 ? 'Añejo' : 'Extra añejo'
  return { months, name }
}

/** Liters left per barrel at exit, after yearly evaporation. */
export const litersAtExit = (s: Settings, litersPerBarrel = s.liters_per_barrel) =>
  litersPerBarrel * Math.pow(1 - s.evaporation_pct / 100, s.hold_months / 12)
