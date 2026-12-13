import { NextResponse } from 'next/server'
import { bookingConfigured, bookingOpen, getAvailability } from '@/src/libs/booking/server'

export const dynamic = 'force-dynamic'

const noStore = { 'Cache-Control': 'no-store, max-age=0' }

/**
 * Public availability for the booking form: per day and slot only counts, remaining capacity and
 * closed flags. Never any guest data. 503 when the booking backend is not configured (the form then
 * shows the "book on Instagram / WhatsApp" fallback).
 */
export async function GET() {
  if (!bookingOpen()) return NextResponse.json({ error: 'coming_soon' }, { status: 503, headers: noStore })
  if (!bookingConfigured()) {
    return NextResponse.json({ error: 'not_configured' }, { status: 503, headers: noStore })
  }
  try {
    const { payload } = await getAvailability()
    return NextResponse.json(payload, { headers: noStore })
  } catch (error) {
    console.error('[booking] availability failed:', (error as Error).message)
    return NextResponse.json({ error: 'unavailable' }, { status: 503, headers: noStore })
  }
}
