/**
 * Server-only booking data access. Uses the WRITE client (token, no CDN, `cache: 'no-store'`):
 * booking documents live under the private `booking.` ID path, which a public dataset never serves
 * without a token, and availability must always be read fresh (a closed day stops bookings at once).
 */
import { sanityWriteClient } from '@/src/libs/sanity'
import {
  type AvailabilityPayload,
  type BookingLite,
  type BookingSettings,
  type RawSettings,
  addDays,
  cairoNow,
  computeAvailability,
  normalizeSettings
} from './logic'

export const bookingConfigured = () => Boolean(sanityWriteClient)

const NO_STORE = { cache: 'no-store' as const }

/** Only published, non-cancelled bookings under the private `booking.` path count towards capacity. */
const BOOKING_FILTER = `_type == "booking" && _id in path("booking.*") && status != "cancelled"`

const snapshotQuery = `{
  "settings": *[_id == "bookingSettings"][0]{ enabled, horizonDays, minDaysAhead, maxPersons, slots[]{ _key, start, end, capacity, labelEn, labelAr, active } },
  "closed": *[_type == "bookingDay" && !(_id in path("drafts.**")) && closed == true && date >= $from && date <= $to].date,
  "bookings": *[${BOOKING_FILTER} && date >= $from && date <= $to]{ date, slotKey, persons }
}`

type Snapshot = { settings: RawSettings; closed: string[] | null; bookings: BookingLite[] | null }

export async function getAvailability(range?: { from?: string; to?: string }): Promise<{ settings: BookingSettings; payload: AvailabilityPayload }> {
  if (!sanityWriteClient) throw new Error('Booking backend is not configured')
  const now = cairoNow()
  // Fetch a generous window first; settings may narrow it.
  const from = range?.from ?? now.date
  const to = range?.to ?? addDays(now.date, 365)
  const snap = await sanityWriteClient.fetch<Snapshot>(snapshotQuery, { from, to }, NO_STORE)
  const settings = normalizeSettings(snap.settings)
  const payload = computeAvailability({
    settings,
    now,
    from,
    to,
    closedDates: snap.closed ?? [],
    bookings: snap.bookings ?? []
  })
  return { settings, payload }
}

export async function hasDuplicate(phone: string, date: string, slotKey: string): Promise<boolean> {
  if (!sanityWriteClient) return false
  const n = await sanityWriteClient.fetch<number>(
    `count(*[${BOOKING_FILTER} && phone == $phone && date == $date && slotKey == $slotKey])`,
    { phone, date, slotKey },
    NO_STORE
  )
  return n > 0
}

export async function slotBookingsInOrder(date: string, slotKey: string) {
  if (!sanityWriteClient) return []
  return sanityWriteClient.fetch<{ _id: string; persons: number }[]>(
    `*[${BOOKING_FILTER} && date == $date && slotKey == $slotKey] | order(_createdAt asc, _id asc){ _id, persons }`,
    { date, slotKey },
    NO_STORE
  )
}

/* ── Tiny in-memory rate limiter (best effort: per server instance) ───────── */

const hits = new Map<string, number[]>()

export function rateLimited(key: string, limit = 5, windowMs = 10 * 60 * 1000): boolean {
  const now = Date.now()
  const recent = (hits.get(key) ?? []).filter(t => now - t < windowMs)
  recent.push(now)
  hits.set(key, recent)
  if (hits.size > 5000) {
    for (const [k, v] of hits) if (!v.some(t => now - t < windowMs)) hits.delete(k)
  }
  return recent.length > limit
}
