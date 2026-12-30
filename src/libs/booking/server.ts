/**
 * Server-only booking data access. Uses the WRITE client (token, no CDN, `cache: 'no-store'`):
 * booking documents live under the private `booking.` ID path, which a public dataset never serves
 * without a token, and availability must always be read fresh (a closed day stops bookings at once).
 */
import { getServerSession } from 'next-auth'
import { authOptions } from '@/src/libs/auth'
import { sanityWriteClient } from '@/src/libs/sanity'
import { UUID_RE, validCancelToken, validReviewToken } from './token'
import { buildDayXlsx, type ExportBooking } from '@/studio/exportXlsx'
import {
  type AvailabilityPayload,
  type BookingLite,
  type BookingSettings,
  type RawSettings,
  addDays,
  cairoNow,
  cancelTooLate,
  isAdminEmail,
  computeAvailability,
  normalizeSettings,
  slotLabel
} from './logic'

export const bookingConfigured = () => Boolean(sanityWriteClient)

/** Online booking is "coming soon" until BOOKING_OPEN=true is set in Vercel (then redeploy). */
export const bookingOpen = () => process.env.BOOKING_OPEN?.trim() === 'true'

/** Admins: the owners in BOOKING_ADMIN_EMAILS (Vercel, can't be removed here) plus the ones added on the Requests page (Sanity doc `admins.booking`, private path). */
export async function adminList(): Promise<{ owners: string[]; added: string[] }> {
  const owners = (process.env.BOOKING_ADMIN_EMAILS ?? '').split(',').map(e => e.trim().toLowerCase()).filter(Boolean)
  const added = sanityWriteClient
    ? ((await sanityWriteClient.fetch<string[] | null>(`*[_id == "admins.booking"][0].emails`, {}, { cache: 'no-store' }).catch(() => null)) ?? [])
    : []
  return { owners, added: added.filter(e => !owners.includes(e)) }
}

/** The signed-in account, and whether it may confirm / decline requests and add admins. */
export async function bookingAdmin(): Promise<{ email: string | null; admin: boolean }> {
  const session = await getServerSession(authOptions).catch(() => null)
  const email = session?.user?.email ?? null
  if (!email) return { email, admin: false }
  const { owners, added } = await adminList()
  return { email, admin: isAdminEmail(email, [...owners, ...added].join(',')) }
}

const NO_STORE = { cache: 'no-store' as const }

/** Bookings under the private `booking.` path count towards capacity unless cancelled (or declined, which is stored as cancelled). Pending requests hold their spots. */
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

/** Signs cancel links and salts IP hashes. NEXTAUTH_SECRET already exists on every deploy. */
export const bookingSecret = () => process.env.NEXTAUTH_SECRET?.trim() ?? ''

/** Max bookings per 24 h. Counted in Sanity, so it holds across serverless instances.
 *  The IP limit is loose on purpose: hotel Wi-Fi and mobile carriers put many guests behind one IP. */
export const LIMITS = { phone: 5, ip: 20 }

/** Bookings made in the last 24 h from this phone or this connection. Cancelled ones count too, so book → cancel can't reset it. */
export async function recentBookingCounts(phone: string, ipHash: string): Promise<{ phone: number; ip: number }> {
  if (!sanityWriteClient) return { phone: 0, ip: 0 }
  const all = `_type == "booking" && _id in path("booking.*") && createdAt > $since`
  return sanityWriteClient.fetch(
    `{ "phone": count(*[${all} && phone == $phone]), "ip": count(*[${all} && ipHash == $ipHash]) }`,
    { since: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), phone, ipHash },
    NO_STORE
  )
}

export type CancelView = {
  _id: string
  _rev: string
  ref: string
  status: string
  date: string
  slotLabel: string
  slotStart?: string
  persons: number
  name: string
  phone: string
  email?: string
  instagram?: string
  note?: string
  locale?: 'en' | 'ar'
  createdAt?: string
  declinedAt?: string
  declineMessage?: string
  /** From the current slot settings, for the ticket (falls back to the stored English label). */
  slot?: { start?: string; end?: string; labelEn?: string; labelAr?: string } | null
  tooLate: boolean
}

/** The booking behind a guest's ticket / cancel link, or null when the link is wrong. */
export const getBookingForCancel = (id: unknown, token: unknown) => (validCancelToken(id, token, bookingSecret()) ? bookingById(id) : Promise.resolve(null))

/** The booking behind the admin's review link (Confirm / Decline), or null when the link is wrong. */
export const getBookingForReview = (id: unknown, token: unknown) => (validReviewToken(id, token, bookingSecret()) ? bookingById(id) : Promise.resolve(null))

/** Every request still waiting for confirm / decline, oldest first (admin's Requests page and "Decline all"). */
export async function getPendingBookings(): Promise<(CancelView & { id: string; reviewUrl?: string })[]> {
  if (!sanityWriteClient) return []
  const ids = await sanityWriteClient.fetch<string[]>(
    `*[_type == "booking" && _id in path("booking.*") && status == "pending"] | order(createdAt asc)._id`,
    {},
    NO_STORE
  )
  const views = await Promise.all(
    ids.map(async full => {
      const id = full.slice('booking.'.length)
      const view = await bookingById(id)
      const reviewUrl = await sanityWriteClient!.fetch<string | null>(`*[_id == $id][0].reviewUrl`, { id: full }, NO_STORE)
      return view ? { ...view, id, reviewUrl: reviewUrl ?? undefined } : null
    })
  )
  return views.filter(v => v !== null)
}

/** Admin only (callers check bookingAdmin): the booking by id, no review link needed. */
export const getBookingById = (id: unknown) => (typeof id === 'string' && UUID_RE.test(id) ? bookingById(id) : Promise.resolve(null))

export type AdminDay = {
  date: string
  closed: boolean
  bookings: { id: string; ref: string; status: string; name: string; persons: number; slotLabel: string; phone: string; instagram?: string; note?: string }[]
}

/** Admin dashboard: today and later, every day with live bookings or closed, bookings by time then request time. */
export async function getAdminDays(): Promise<AdminDay[]> {
  if (!sanityWriteClient) return []
  const today = cairoNow().date
  const r = await sanityWriteClient.fetch<{ bookings: (AdminDay['bookings'][number] & { _id: string; date: string })[]; closed: string[] }>(
    `{
      "bookings": *[${BOOKING_FILTER} && date >= $today] | order(date asc, slotStart asc, createdAt asc){ _id, ref, status, date, name, persons, slotLabel, phone, instagram, note },
      "closed": *[_type == "bookingDay" && !(_id in path("drafts.**")) && closed == true && date >= $today].date
    }`,
    { today },
    NO_STORE
  )
  const days = new Map<string, AdminDay>()
  const day = (date: string) => days.get(date) ?? days.set(date, { date, closed: false, bookings: [] }).get(date)!
  for (const date of r.closed ?? []) day(date).closed = true
  for (const { _id, date, ...b } of r.bookings ?? []) day(date).bookings.push({ ...b, id: _id.slice('booking.'.length) })
  return [...days.values()].sort((a, b) => a.date.localeCompare(b.date))
}

/** Close or re-open one date for online booking, like Studio's "Close this day". */
export async function setDayClosed(date: string, closed: boolean) {
  const ids = await sanityWriteClient!.fetch<string[]>(`*[_type == "bookingDay" && date == $date && !(_id in path("drafts.**"))]._id`, { date }, NO_STORE)
  if (!ids.length) return sanityWriteClient!.createIfNotExists({ _id: `bookingDay-${date}`, _type: 'bookingDay', date, closed })
  const tx = sanityWriteClient!.transaction()
  ids.forEach(id => tx.patch(id, p => p.set({ closed })))
  return tx.commit()
}

async function bookingById(id: string): Promise<CancelView | null> {
  if (!sanityWriteClient) return null
  const doc = await sanityWriteClient.fetch<Omit<CancelView, 'tooLate'> | null>(
    `*[_id == $id][0]{ _id, _rev, ref, status, date, slotKey, slotLabel, slotStart, persons, name, phone, email, instagram, note, locale, createdAt, declinedAt, declineMessage,
      "slot": *[_id == "bookingSettings"][0].slots[_key == ^.slotKey][0]{ start, end, labelEn, labelAr } }`,
    { id: `booking.${id}` },
    NO_STORE
  )
  return doc ? { ...doc, tooLate: cancelTooLate(doc.date, doc.slotStart, cairoNow()) } : null
}

/** The day's bookings (cancelled ones struck through) as an .xlsx, base64, for the supervisor's email. Null if it fails. */
export async function dayXlsxAttachment(date: string): Promise<{ filename: string; content: string } | null> {
  if (!sanityWriteClient) return null
  try {
    const data = await sanityWriteClient.fetch<{ settings: RawSettings; bookings: ExportBooking[] }>(
      `{
        "settings": *[_id == "bookingSettings"][0]{ enabled, horizonDays, minDaysAhead, maxPersons, slots[]{ _key, start, end, capacity, labelEn, labelAr, active } },
        "bookings": *[_type == "booking" && _id in path("booking.*") && date == $date]{ ref, status, date, slotKey, slotLabel, slotStart, persons, name, phone, email, instagram, note, staffNote, createdAt }
      }`,
      { date },
      NO_STORE
    )
    const slots = normalizeSettings(data.settings).slots.map(s => ({ key: s.key, label: slotLabel(s, 'en'), capacity: s.capacity, active: s.active }))
    const buffer = await buildDayXlsx(date, slots, data.bookings ?? [])
    return { filename: `farsha-beach-bookings-${date}.xlsx`, content: Buffer.from(buffer as ArrayBuffer).toString('base64') }
  } catch (error) {
    console.error('[booking] xlsx attachment failed:', (error as Error).message)
    return null
  }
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
