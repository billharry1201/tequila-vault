import { requireAdmin } from '@/lib/auth'
import { Shell } from '../../components/Shell'
import { usd, litersAtExit, day, type Settings } from '@/lib/format'
import { saveSettings } from '../actions'

export const metadata = { title: 'Program settings' }
export const dynamic = 'force-dynamic'

const FIELDS: [keyof Settings, string, string][] = [
  ['price_per_liter', 'Entry price per liter ($)', '0.01'], ['liters_per_barrel', 'Liters per barrel', '1'],
  ['barrels_per_lot', 'Barrels per lot', '1'], ['hold_months', 'Hold period (months)', '1'],
  ['exit_low', 'Exit price, low ($/L)', '0.5'], ['exit_high', 'Exit price, high ($/L)', '0.5'],
  ['evaporation_pct', 'Evaporation per year (%)', '0.1'], ['lots_available', 'Lots available', '1'],
]

export default async function SettingsPage() {
  const { sb, profile } = await requireAdmin()
  const { data: s } = await sb.from('settings').select('*').eq('id', 1).single<Settings & { updated_at: string }>()
  if (!s) return <Shell profile={profile} active="settings"><p>Settings row missing. Run the database setup script.</p></Shell>
  const lot = s.price_per_liter * s.liters_per_barrel * s.barrels_per_lot
  const exitL = litersAtExit(s) * s.barrels_per_lot
  return (
    <Shell profile={profile} active="settings">
      <h1>Program settings</h1>
      <p className="muted" style={{ marginTop: 8 }}>These numbers drive the calculator on the public page and the projections investors see. Last changed {day(s.updated_at)}.</p>
      <div className="two sec">
        <form action={saveSettings} className="card f">
          <div className="cols">{FIELDS.map(([k, label, step]) => (
            <label key={k}>{label}<input name={k} type="number" step={step} min="0" defaultValue={s[k]} required /></label>))}</div>
          <button className="btn gold">Save settings</button>
        </form>
        <div className="card">
          <h2>What this works out to</h2>
          <div className="kpis" style={{ gridTemplateColumns: '1fr' }}>
            <div><small>One lot costs</small><b>{usd(lot)}</b></div>
            <div><small>Liters per barrel at exit</small><b>{litersAtExit(s).toFixed(1)} L</b></div>
            <div><small>One lot at exit</small><b>{usd(exitL * s.exit_low)}–{usd(exitL * s.exit_high)}</b></div>
            <div><small>Multiple</small><b>{(exitL * s.exit_low / lot).toFixed(2)}–{(exitL * s.exit_high / lot).toFixed(2)}×</b></div>
          </div>
        </div>
      </div>
    </Shell>
  )
}
