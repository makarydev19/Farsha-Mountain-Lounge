/**
 * Beach booking: pure logic shared by the API routes, the form and the Studio tool.
 *
 * Keep this file free of imports (no `@/` aliases, no Next, no Sanity) so it can run anywhere,
 * including `node --test tests/booking-logic.test.mjs` with Node's built-in type stripping.
 * Do not use TS-only runtime syntax here (enums, namespaces, parameter properties).
 */

export const CAIRO_TZ = 'Africa/Cairo'

/* ── Types ────────────────────────────────────────────────────────────────── */

export type SlotDef = {
  /** Stable id (Sanity array `_key`). Stored on each booking so renaming a slot never orphans bookings. */
  key: string
  /** "HH:MM", 24h, Sharm time */
  start: string
  end: string
  /** Max number of PERSONS for this slot on one day. */
  capacity: number
  labelEn?: string
  labelAr?: string
  active?: boolean
}

export type BookingSettings = {
  enabled: boolean
  slots: SlotDef[]
  /** How many days ahead guests can book (counted from today in Sharm). */
  horizonDays: number
  /** 0 = same-day booking allowed, 1 = from tomorrow (the beach rule says "a day in advance"). */
  minDaysAhead: number
  /** Max persons per single booking. Bigger groups are pointed to Instagram/WhatsApp. */
  maxPersons: number
}

export const DEFAULT_SETTINGS: BookingSettings = {
  enabled: true,
  slots: [
    { key: 'morning', start: '09:00', end: '12:00', capacity: 40, active: true },
    { key: 'midday', start: '12:00', end: '15:00', capacity: 40, active: true },
    { key: 'afternoon', start: '15:00', end: '18:00', capacity: 40, active: true }
  ],
  horizonDays: 60,
  minDaysAhead: 1,
  maxPersons: 10
}

/** Raw shape of the `bookingSettings` Sanity document (every field optional). */
export type RawSettings = {
  enabled?: boolean | null
  horizonDays?: number | null
  minDaysAhead?: number | null
  maxPersons?: number | null
  slots?: Array<{
    _key?: string
    start?: string | null
    end?: string | null
    capacity?: number | null
    labelEn?: string | null
    labelAr?: string | null
    active?: boolean | null
  }> | null
} | null

export type BookingLite = { date: string; slotKey: string; persons: number }

export type SlotAvailability = {
  key: string
  start: string
  end: string
  labelEn: string
  labelAr: string
  capacity: number
  booked: number
  remaining: number
  open: boolean
  reason?: 'full' | 'closed' | 'started'
}

export type DayAvailability = {
  date: string
  open: boolean
  reason?: 'closed' | 'disabled'
  slots: SlotAvailability[]
}

/** Public availability payload (no personal data: only counts and flags). */
export type AvailabilityPayload = {
  today: string
  minDate: string
  maxDate: string
  maxPersons: number
  days: DayAvailability[]
}

/* ── Settings ─────────────────────────────────────────────────────────────── */

const HHMM = /^([01]\d|2[0-3]):([0-5]\d)$/

const clampInt = (v: unknown, min: number, max: number, fallback: number) => {
  const n = typeof v === 'number' && Number.isFinite(v) ? Math.round(v) : NaN
  return Number.isNaN(n) ? fallback : Math.min(max, Math.max(min, n))
}

/** Turns the (possibly empty or half-filled) Studio document into safe settings. */
export function normalizeSettings(raw: RawSettings): BookingSettings {
  if (!raw) return DEFAULT_SETTINGS
  const slots: SlotDef[] = (raw.slots ?? [])
    .filter(s => s && s._key && s.start && s.end && HHMM.test(s.start) && HHMM.test(s.end) && s.start < s.end)
    .map(s => ({
      key: String(s._key),
      start: String(s.start),
      end: String(s.end),
      capacity: clampInt(s.capacity, 0, 10000, 0),
      labelEn: s.labelEn?.trim() || undefined,
      labelAr: s.labelAr?.trim() || undefined,
      active: s.active !== false
    }))
    .sort((a, b) => a.start.localeCompare(b.start))
  return {
    enabled: raw.enabled !== false,
    slots: slots.length ? slots : DEFAULT_SETTINGS.slots,
    horizonDays: clampInt(raw.horizonDays, 1, 365, DEFAULT_SETTINGS.horizonDays),
    minDaysAhead: clampInt(raw.minDaysAhead, 0, 30, DEFAULT_SETTINGS.minDaysAhead),
    maxPersons: clampInt(raw.maxPersons, 1, 100, DEFAULT_SETTINGS.maxPersons)
  }
}

/* ── Time (always Sharm El-Sheikh / Africa/Cairo) ─────────────────────────── */

const cairoFmt = new Intl.DateTimeFormat('en-CA', {
  timeZone: CAIRO_TZ,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23'
})

/** Today's date ("YYYY-MM-DD") and minutes since midnight, in Sharm. */
export function cairoNow(now: Date = new Date()): { date: string; minutes: number } {
  const p = Object.fromEntries(cairoFmt.formatToParts(now).map(x => [x.type, x.value]))
  const hour = Number(p.hour) % 24
  return { date: `${p.year}-${p.month}-${p.day}`, minutes: hour * 60 + Number(p.minute) }
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

/** Strict "YYYY-MM-DD" that is also a real calendar date (no 2026-02-30). */
export function isValidDate(value: unknown): value is string {
  if (typeof value !== 'string' || !ISO_DATE.test(value)) return false
  const d = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value
}

export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

export function dateRange(from: string, to: string): string[] {
  const out: string[] = []
  for (let d = from; d <= to && out.length < 400; d = addDays(d, 1)) out.push(d)
  return out
}

export const toMinutes = (hhmm: string) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3, 5))

export function bookingWindow(settings: BookingSettings, today: string) {
  return { minDate: addDays(today, settings.minDaysAhead), maxDate: addDays(today, settings.horizonDays) }
}

/* ── Labels ───────────────────────────────────────────────────────────────── */

const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩'
const toArabicDigits = (s: string) => s.replace(/\d/g, d => AR_DIGITS[Number(d)])

function clock(hhmm: string, locale: 'en' | 'ar') {
  const h = Number(hhmm.slice(0, 2))
  const m = hhmm.slice(3, 5)
  const h12 = h % 12 === 0 ? 12 : h % 12
  const base = m === '00' ? String(h12) : `${h12}:${m}`
  if (locale === 'ar') return `${toArabicDigits(base)} ${h < 12 ? 'ص' : 'م'}`
  return `${base} ${h < 12 ? 'am' : 'pm'}`
}

/** "9 am – 12 pm" / "٩ ص – ١٢ م" unless the supervisor typed a label in Studio. */
export function slotLabel(slot: Pick<SlotDef, 'start' | 'end' | 'labelEn' | 'labelAr'>, locale: 'en' | 'ar'): string {
  const custom = locale === 'ar' ? slot.labelAr : slot.labelEn
  if (custom) return custom
  return `${clock(slot.start, locale)} – ${clock(slot.end, locale)}`
}

/* ── Availability ─────────────────────────────────────────────────────────── */

export function computeAvailability(input: {
  settings: BookingSettings
  /** Cairo "now" */
  now: { date: string; minutes: number }
  from: string
  to: string
  closedDates: Iterable<string>
  bookings: BookingLite[]
}): AvailabilityPayload {
  const { settings, now } = input
  const { minDate, maxDate } = bookingWindow(settings, now.date)
  const from = input.from < minDate ? minDate : input.from
  const to = input.to > maxDate ? maxDate : input.to
  const closed = new Set(input.closedDates)

  const booked = new Map<string, number>()
  for (const b of input.bookings) {
    const k = `${b.date}|${b.slotKey}`
    booked.set(k, (booked.get(k) ?? 0) + (Number(b.persons) || 0))
  }
  const activeSlots = settings.slots.filter(s => s.active !== false)

  const days: DayAvailability[] = dateRange(from, to).map(date => {
    const dayClosed = closed.has(date)
    const slots: SlotAvailability[] = activeSlots.map(s => {
      const count = booked.get(`${date}|${s.key}`) ?? 0
      const remaining = Math.max(0, s.capacity - count)
      let reason: SlotAvailability['reason']
      if (!settings.enabled || dayClosed) reason = 'closed'
      else if (date === now.date && now.minutes >= toMinutes(s.start)) reason = 'started'
      else if (remaining <= 0) reason = 'full'
      return {
        key: s.key,
        start: s.start,
        end: s.end,
        labelEn: slotLabel(s, 'en'),
        labelAr: slotLabel(s, 'ar'),
        capacity: s.capacity,
        booked: count,
        remaining,
        open: !reason,
        ...(reason ? { reason } : {})
      }
    })
    const reason: DayAvailability['reason'] = !settings.enabled ? 'disabled' : dayClosed ? 'closed' : undefined
    return { date, open: !reason && slots.some(s => s.open), ...(reason ? { reason } : {}), slots }
  })

  return { today: now.date, minDate, maxDate, maxPersons: settings.maxPersons, days }
}

export type BookableResult =
  | { ok: true; slot: SlotAvailability }
  | { ok: false; code: 'closed' | 'full' | 'started' | 'out_of_range' | 'unknown_slot' | 'too_many'; remaining?: number }

/** Final server-side gate for one request, run against an uncached availability snapshot. */
export function checkBookable(payload: AvailabilityPayload, date: string, slotKey: string, persons: number): BookableResult {
  if (date < payload.minDate || date > payload.maxDate) return { ok: false, code: 'out_of_range' }
  const day = payload.days.find(d => d.date === date)
  if (!day) return { ok: false, code: 'out_of_range' }
  if (day.reason) return { ok: false, code: 'closed' }
  const slot = day.slots.find(s => s.key === slotKey)
  if (!slot) return { ok: false, code: 'unknown_slot' }
  if (slot.reason === 'closed') return { ok: false, code: 'closed' }
  if (slot.reason === 'started') return { ok: false, code: 'started' }
  if (persons > payload.maxPersons) return { ok: false, code: 'too_many' }
  if (slot.remaining < persons) return { ok: false, code: 'full', remaining: slot.remaining }
  return { ok: true, slot }
}

/**
 * After creating a booking, decide whether it pushed the slot over capacity (two guests booking the last
 * spots at the same moment). Bookings are ordered by creation; only the late ones are rejected.
 */
export function overCapacity(ordered: { _id: string; persons: number }[], ownId: string, capacity: number): boolean {
  let total = 0
  for (const b of ordered) {
    total += Number(b.persons) || 0
    if (b._id === ownId) return total > capacity
  }
  return false
}

/* ── Input validation ─────────────────────────────────────────────────────── */

/** Arabic-Indic (٠-٩) and Persian (۰-۹) digits → ASCII. */
export function normalizeDigits(value: string): string {
  return value
    .replace(/[٠-٩]/g, d => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, d => String(d.charCodeAt(0) - 0x06f0))
}

/**
 * Normalises a phone / WhatsApp number to "+<country><number>" when it can.
 * Egyptian mobiles typed locally ("010 1234 5678") become +2010…. Returns null when it is not a phone number.
 */
export function normalizePhone(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const raw = normalizeDigits(value).trim()
  if (!/^[+\d][\d\s\-().]*$/.test(raw)) return null
  let digits = raw.replace(/\D/g, '')
  const international = raw.startsWith('+') || digits.startsWith('00')
  if (digits.startsWith('00')) digits = digits.slice(2)
  if (!international && /^01\d{9}$/.test(digits)) digits = `20${digits.slice(1)}`
  if (digits.length < 8 || digits.length > 15) return null
  return `+${digits}`
}

/** wa.me link for a normalised phone ("+2010…" → "https://wa.me/2010…"). */
export const whatsappLink = (phone: string) => `https://wa.me/${phone.replace(/\D/g, '')}`

/**
 * Instagram handle or profile link → "https://www.instagram.com/<handle>/". Null when it isn't one.
 * Accepts "@farsha.lounge", "farsha.lounge", "instagram.com/farsha.lounge", "https://www.instagram.com/farsha.lounge/?hl=en".
 */
export function normalizeInstagram(value: unknown): string | null {
  if (typeof value !== 'string') return null
  let v = value.trim()
  const url = v.match(/^(?:https?:\/\/)?(?:www\.|m\.)?(?:instagram\.com|instagr\.am)\/([^/?#\s]+)\/?(?:[?#].*)?$/i)
  if (url) v = url[1]
  else if (/[/:\s]/.test(v)) return null
  v = v.replace(/^@/, '')
  // Instagram usernames: letters, digits, "." and "_", up to 30, no leading/trailing or double dot.
  if (!/^[A-Za-z0-9._]{1,30}$/.test(v) || /^\.|\.$|\.\./.test(v) || ['p', 'reel', 'reels', 'stories', 'explore'].includes(v.toLowerCase())) return null
  return `https://www.instagram.com/${v.toLowerCase()}/`
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const URLISH = /(https?:\/\/|www\.)/gi

export type BookingInput = {
  name: string
  phone: string
  email: string
  instagram: string
  date: string
  slotKey: string
  persons: number
  note: string | null
}

export type FieldError = 'required' | 'invalid' | 'too_long' | 'range'
export type ValidationResult =
  | { ok: true; value: BookingInput }
  | { ok: false; errors: Partial<Record<keyof BookingInput, FieldError>> }

const clean = (v: unknown) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim() : '')

/** Validates and normalises the raw JSON body. `maxPersons` comes from live settings. */
export function validateBookingInput(body: unknown, maxPersons: number): ValidationResult {
  const b = (body && typeof body === 'object' ? body : {}) as Record<string, unknown>
  const errors: Partial<Record<keyof BookingInput, FieldError>> = {}

  const name = clean(b.name)
  if (!name) errors.name = 'required'
  else if (name.length < 2 || /[<>]/.test(name) || name.match(URLISH)) errors.name = 'invalid'
  else if (name.length > 80) errors.name = 'too_long'

  let phone: string | null = null
  if (!clean(b.phone)) errors.phone = 'required'
  else {
    phone = normalizePhone(String(b.phone))
    if (!phone) errors.phone = 'invalid'
  }

  const emailRaw = clean(b.email).toLowerCase()
  if (!emailRaw) errors.email = 'required'
  else if (!EMAIL.test(emailRaw) || emailRaw.length > 120) errors.email = 'invalid'

  const instagram = normalizeInstagram(b.instagram)
  if (!clean(b.instagram)) errors.instagram = 'required'
  else if (!instagram) errors.instagram = 'invalid'

  const date = clean(b.date)
  if (!date) errors.date = 'required'
  else if (!isValidDate(date)) errors.date = 'invalid'

  const slotKey = clean(b.slotKey)
  if (!slotKey) errors.slotKey = 'required'
  else if (slotKey.length > 64 || !/^[\w-]+$/.test(slotKey)) errors.slotKey = 'invalid'

  const personsRaw = typeof b.persons === 'number' ? String(b.persons) : normalizeDigits(clean(b.persons))
  const persons = /^\d{1,3}$/.test(personsRaw) ? Number(personsRaw) : NaN
  if (!personsRaw) errors.persons = 'required'
  else if (!Number.isInteger(persons)) errors.persons = 'invalid'
  else if (persons < 1 || persons > maxPersons) errors.persons = 'range'

  const noteRaw = typeof b.note === 'string' ? b.note.trim() : ''
  if (noteRaw.length > 500) errors.note = 'too_long'
  else if ((noteRaw.match(URLISH) ?? []).length > 1) errors.note = 'invalid'

  if (Object.keys(errors).length) return { ok: false, errors }
  return {
    ok: true,
    value: { name, phone: phone as string, email: emailRaw, instagram: instagram as string, date, slotKey, persons, note: noteRaw || null }
  }
}

/** A guest can cancel online until their slot starts (Cairo time). */
export function cancelTooLate(date: string, slotStart: string | undefined, now: { date: string; minutes: number }): boolean {
  if (date !== now.date) return date < now.date
  return slotStart ? now.minutes >= toMinutes(slotStart) : false
}

/** Short, readable booking reference from a UUID, e.g. "FB-7K2Q9D" (no 0/O/1/I). */
export function bookingRef(uuid: string): string {
  const alphabet = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'
  const hex = uuid.replace(/-/g, '')
  let out = ''
  for (let i = 0; i < 6; i++) out += alphabet[parseInt(hex.slice(i * 2, i * 2 + 2), 16) % alphabet.length]
  return `FB-${out}`
}

/** Is this signed-in email one of the booking admins? `list` = BOOKING_ADMIN_EMAILS, comma separated. Unset = nobody. */
export function isAdminEmail(email: string | null | undefined, list: string | undefined): boolean {
  const e = email?.trim().toLowerCase()
  if (!e) return false
  return (list ?? '').split(',').some(a => a.trim().toLowerCase() === e)
}
