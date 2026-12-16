import { NextResponse } from 'next/server'
import { supabaseServer } from '@/lib/supabase/server'

// Public program settings for the landing-page calculator.
export async function GET() {
  const sb = await supabaseServer()
  const { data } = await sb.from('settings').select('price_per_liter,liters_per_barrel,barrels_per_lot,hold_months,exit_low,exit_high,evaporation_pct,lots_available').eq('id', 1).single()
  return NextResponse.json(data ?? {}, { headers: { 'Cache-Control': 'public, max-age=60' } })
}
