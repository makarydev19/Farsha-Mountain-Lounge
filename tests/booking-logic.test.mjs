// Run with: npm test  (Node 22 strips the TypeScript types of logic.ts on import)
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  DEFAULT_SETTINGS,
  addDays,
  bookingRef,
  cairoNow,
  checkBookable,
  computeAvailability,
  isValidDate,
  normalizePhone,
  normalizeSettings,
  overCapacity,
  slotLabel,
  validateBookingInput,
  normalizeInstagram,
  isAdminEmail
} from '../src/libs/booking/logic.ts'

const settings = { ...DEFAULT_SETTINGS, minDaysAhead: 0, horizonDays: 10, maxPersons: 10 }
const now = { date: '2026-12-02', minutes: 10 * 60 } // 10:00 in Sharm

const snapshot = (overrides = {}) =>
  computeAvailability({ settings, now, from: now.date, to: addDays(now.date, 30), closedDates: [], bookings: [], ...overrides })

test('cairoNow uses Africa/Cairo, not UTC', () => {
  // 2026-12-02 23:30 UTC is already 2026-12-03 01:30 in Cairo (UTC+2 in winter)
  const c = cairoNow(new Date('2026-12-02T23:30:00Z'))
  assert.equal(c.date, '2026-12-03')
  assert.equal(c.minutes, 90)
})

test('isValidDate is strict', () => {
  assert.ok(isValidDate('2026-12-31'))
  assert.ok(!isValidDate('2026-02-30'))
  assert.ok(!isValidDate('2026-2-3'))
  assert.ok(!isValidDate('2026-12-31T00:00'))
  assert.ok(!isValidDate(20261231))
})

test('window: past dates and beyond the horizon are not offered', () => {
  const a = snapshot()
  assert.equal(a.minDate, '2026-12-02')
  assert.equal(a.maxDate, '2026-12-12')
  assert.equal(a.days.length, 11)
  assert.equal(checkBookable(a, '2026-12-01', 'midday', 2).code, 'out_of_range')
  assert.equal(checkBookable(a, '2026-12-13', 'midday', 2).code, 'out_of_range')
})

test('minDaysAhead = 1 blocks today', () => {
  const a = computeAvailability({ settings: { ...settings, minDaysAhead: 1 }, now, from: now.date, to: '2026-12-20', closedDates: [], bookings: [] })
  assert.equal(a.minDate, '2026-12-03')
  assert.equal(checkBookable(a, '2026-12-02', 'afternoon', 1).code, 'out_of_range')
  assert.ok(checkBookable(a, '2026-12-03', 'morning', 1).ok)
})

test('today: slots that already started are closed (Cairo time)', () => {
  const a = snapshot()
  const today = a.days[0]
  assert.equal(today.slots.find(s => s.key === 'morning').reason, 'started')
  assert.equal(checkBookable(a, now.date, 'morning', 1).code, 'started')
  assert.ok(checkBookable(a, now.date, 'midday', 1).ok)
})

test('capacity counts persons and closes a full slot automatically', () => {
  const a = snapshot({
    bookings: [
      { date: '2026-12-05', slotKey: 'midday', persons: 30 },
      { date: '2026-12-05', slotKey: 'midday', persons: 8 },
      { date: '2026-12-05', slotKey: 'afternoon', persons: 40 }
    ]
  })
  const day = a.days.find(d => d.date === '2026-12-05')
  const midday = day.slots.find(s => s.key === 'midday')
  assert.equal(midday.booked, 38)
  assert.equal(midday.remaining, 2)
  assert.ok(checkBookable(a, '2026-12-05', 'midday', 2).ok)
  assert.deepEqual(checkBookable(a, '2026-12-05', 'midday', 3), { ok: false, code: 'full', remaining: 2 })
  assert.equal(day.slots.find(s => s.key === 'afternoon').reason, 'full')
})

test('a closed day refuses every slot; other days stay open', () => {
  const a = snapshot({ closedDates: ['2026-12-06'] })
  const day = a.days.find(d => d.date === '2026-12-06')
  assert.equal(day.reason, 'closed')
  assert.equal(day.open, false)
  assert.equal(checkBookable(a, '2026-12-06', 'midday', 1).code, 'closed')
  assert.ok(checkBookable(a, '2026-12-07', 'midday', 1).ok)
})

test('booking switched off globally', () => {
  const a = computeAvailability({ settings: { ...settings, enabled: false }, now, from: now.date, to: '2026-12-10', closedDates: [], bookings: [] })
  assert.ok(a.days.every(d => d.reason === 'disabled' && !d.open))
  assert.equal(checkBookable(a, '2026-12-05', 'midday', 1).code, 'closed')
})

test('unknown slot and too many persons', () => {
  const a = snapshot()
  assert.equal(checkBookable(a, '2026-12-05', 'nope', 1).code, 'unknown_slot')
  assert.equal(checkBookable(a, '2026-12-05', 'midday', 11).code, 'too_many')
})

test('availability payload carries no personal data', () => {
  const a = snapshot({ bookings: [{ date: '2026-12-05', slotKey: 'midday', persons: 3, name: 'X', phone: '+20100' }] })
  const json = JSON.stringify(a)
  assert.ok(!json.includes('+20100'))
  assert.ok(!json.includes('"name"'))
})

test('overCapacity: only the bookings that arrived late are rejected', () => {
  const ordered = [
    { _id: 'a', persons: 30 },
    { _id: 'b', persons: 8 },
    { _id: 'c', persons: 4 }
  ]
  assert.equal(overCapacity(ordered, 'a', 40), false)
  assert.equal(overCapacity(ordered, 'b', 40), false)
  assert.equal(overCapacity(ordered, 'c', 40), true)
})

test('normalizeSettings: empty doc falls back to defaults; bad slots are dropped', () => {
  assert.deepEqual(normalizeSettings(null), DEFAULT_SETTINGS)
  const s = normalizeSettings({
    enabled: true,
    horizonDays: 5000,
    slots: [
      { _key: 'b', start: '15:00', end: '18:00', capacity: 20 },
      { _key: 'a', start: '09:00', end: '12:00', capacity: 10, labelEn: 'Morning' },
      { _key: 'bad', start: '25:00', end: '12:00', capacity: 10 },
      { _key: 'rev', start: '12:00', end: '09:00', capacity: 10 }
    ]
  })
  assert.deepEqual(s.slots.map(x => x.key), ['a', 'b'])
  assert.equal(s.horizonDays, 365)
  assert.equal(slotLabel(s.slots[0], 'en'), 'Morning')
  assert.equal(slotLabel(s.slots[1], 'en'), '3 pm – 6 pm')
  assert.equal(slotLabel(s.slots[1], 'ar'), '٣ م – ٦ م')
  assert.equal(slotLabel({ start: '09:30', end: '12:00' }, 'en'), '9:30 am – 12 pm')
})

test('normalizePhone', () => {
  assert.equal(normalizePhone('010 1234 5678'), '+201012345678')
  assert.equal(normalizePhone('٠١٠١٢٣٤٥٦٧٨'), '+201012345678')
  assert.equal(normalizePhone('+44 7700 900123'), '+447700900123')
  assert.equal(normalizePhone('0044 7700 900123'), '+447700900123')
  assert.equal(normalizePhone('(+20) 10-1234-5678'), null) // "(" before "+" is not a phone start
  assert.equal(normalizePhone('+20 (10) 1234-5678'), '+201012345678')
  assert.equal(normalizePhone('12345'), null)
  assert.equal(normalizePhone('call me'), null)
})

test('validateBookingInput: happy path normalises everything', () => {
  const r = validateBookingInput(
    { name: '  Mona   Ali ', phone: '٠١٠١٢٣٤٥٦٧٨', email: ' Mona@Example.com ', instagram: '@Mona.Ali_', date: '2026-12-05', slotKey: 'midday', persons: '٤', note: ' bday ' },
    10
  )
  assert.ok(r.ok)
  assert.deepEqual(r.value, {
    name: 'Mona Ali',
    phone: '+201012345678',
    email: 'mona@example.com',
    instagram: 'https://www.instagram.com/mona.ali_/',
    date: '2026-12-05',
    slotKey: 'midday',
    persons: 4,
    note: 'bday'
  })
})

test('validateBookingInput: errors', () => {
  const r = validateBookingInput({ name: 'x', phone: 'abc', email: 'nope', instagram: 'not a handle', date: '2026-02-30', slotKey: 'a b', persons: 0, note: 'http://a http://b' }, 10)
  assert.ok(!r.ok)
  assert.deepEqual(r.errors, { name: 'invalid', phone: 'invalid', email: 'invalid', instagram: 'invalid', date: 'invalid', slotKey: 'invalid', persons: 'range', note: 'invalid' })
  const empty = validateBookingInput({}, 10)
  assert.deepEqual(empty.errors, { name: 'required', phone: 'required', email: 'required', instagram: 'required', date: 'required', slotKey: 'required', persons: 'required' })
  assert.equal(validateBookingInput({ name: 'Visit www.spam.com', phone: '01012345678', date: '2026-12-05', slotKey: 'a', persons: 2 }, 10).errors.name, 'invalid')
  assert.equal(validateBookingInput({ name: 'Ok Name', phone: '01012345678', date: '2026-12-05', slotKey: 'a', persons: 11 }, 10).errors.persons, 'range')
  assert.equal(validateBookingInput(null, 10).ok, false)
})

test('normalizeInstagram: handles and profile links', () => {
  const ok = 'https://www.instagram.com/farsha.lounge/'
  for (const v of ['farsha.lounge', '@farsha.lounge', ' @Farsha.Lounge ', 'instagram.com/farsha.lounge', 'https://www.instagram.com/farsha.lounge/?hl=en', 'http://m.instagram.com/farsha.lounge', 'instagr.am/farsha.lounge'])
    assert.equal(normalizeInstagram(v), ok, v)
  for (const v of ['', 'farsha lounge', 'https://facebook.com/farsha', 'instagram.com/p/abc123', '.farsha', 'far..sha', 'a'.repeat(31), 'https://evil.com/instagram.com/x', 42])
    assert.equal(normalizeInstagram(v), null, String(v))
})

test('bookingRef is short and readable', () => {
  const ref = bookingRef('3f2c9a1b-0000-4000-8000-000000000000')
  assert.match(ref, /^FB-[2-9A-HJ-NP-Z]{6}$/)
  assert.equal(ref, bookingRef('3f2c9a1b-0000-4000-8000-000000000000'))
})

/* ── Cancel links ─────────────────────────────────────────────────────────── */
import { cancelTooLate } from '../src/libs/booking/logic.ts'
import { cancelToken, hashIp, reviewToken, validCancelToken, validReviewToken } from '../src/libs/booking/token.ts'

test('cancel token: only the right id + secret pass', () => {
  const id = '3f2c1a9e-1b2c-4d5e-8f90-112233445566'
  const tok = cancelToken(id, 's3cret')
  assert.equal(validCancelToken(id, tok, 's3cret'), true)
  assert.equal(validCancelToken(id, tok, 'other'), false)
  assert.equal(validCancelToken('3f2c1a9e-1b2c-4d5e-8f90-112233445567', tok, 's3cret'), false)
  assert.equal(validCancelToken(id, tok.slice(1), 's3cret'), false)
  assert.equal(validCancelToken(id, tok, ''), false)
  assert.equal(validCancelToken('../drafts.x', tok, 's3cret'), false)
  assert.notEqual(hashIp('1.2.3.4', 'a'), hashIp('1.2.3.4', 'b'))
})

test('review token: separate from the guest token, so a guest link cannot confirm itself', () => {
  const id = '3f2c1a9e-1b2c-4d5e-8f90-112233445566'
  assert.equal(validReviewToken(id, reviewToken(id, 's3cret'), 's3cret'), true)
  assert.equal(validReviewToken(id, cancelToken(id, 's3cret'), 's3cret'), false)
  assert.equal(validCancelToken(id, reviewToken(id, 's3cret'), 's3cret'), false)
  assert.equal(validReviewToken(id, reviewToken(id, 's3cret'), ''), false)
})

test('cancel is allowed until the slot starts (Cairo time)', () => {
  const now = { date: '2026-12-02', minutes: 12 * 60 }
  assert.equal(cancelTooLate('2026-12-03', '09:00', now), false)
  assert.equal(cancelTooLate('2026-12-01', '15:00', now), true)
  assert.equal(cancelTooLate('2026-12-02', '15:00', now), false)
  assert.equal(cancelTooLate('2026-12-02', '12:00', now), true)
})

/* ── Ticket calendar ─────────────────────────────────────────────────────── */
import { bookingLinkPath, cairoToUtc, googleCalendarUrl, icsFile } from '../src/libs/booking/calendar.ts'

test('Sharm time → UTC follows Egypt winter (+2) and summer (+3) time', () => {
  assert.equal(cairoToUtc('2026-12-06', '09:00').toISOString(), '2026-12-06T07:00:00.000Z')
  assert.equal(cairoToUtc('2026-07-15', '09:00').toISOString(), '2026-07-15T06:00:00.000Z')
})

test('calendar files: right times, escaped text, overnight slots end the next day', () => {
  const e = { ref: 'FB-AAA', date: '2026-12-06', start: '21:00', end: '01:00', persons: 2, title: 'Farsha Beach, night', url: 'https://x.test/t' }
  const ics = icsFile(e, new Date('2026-12-01T00:00:00Z'))
  assert.match(ics, /DTSTART:20261206T190000Z/)
  assert.match(ics, /DTEND:20261206T230000Z/)
  assert.match(ics, /SUMMARY:Farsha Beach\\, night/)
  assert.match(googleCalendarUrl(e), /dates=20261206T190000Z%2F20261206T230000Z/)
  assert.equal(bookingLinkPath('ar', 'ticket', 'id', 'a&b'), '/ar/reservations/ticket?b=id&t=a%26b')
})

/* ── Site routing (booking host / coming soon / Arabic off) ───────────────── */
import { siteRoute } from '../src/libs/siteRouting.ts'

test('siteRoute: booking host, main host, Arabic off', () => {
  const base = { search: '', mainOpen: false, arabic: false, bookingOrigin: 'https://farsha-booking.vercel.app', mainOrigin: 'https://farsha-mountain-lounge.vercel.app' }
  const r = (host, path, extra = {}) => siteRoute({ ...base, host, path, ...extra })
  const B = 'farsha-booking.vercel.app'
  const M = 'farsha-mountain-lounge.vercel.app'
  // booking site
  assert.deepEqual(r(B, '/'), { type: 'rewrite', path: '/login' })
  assert.deepEqual(r(B, '/reservations/ticket'), { type: 'next' })
  assert.deepEqual(r(B, '/walk'), { type: 'redirect', url: 'https://farsha-booking.vercel.app/' })
  assert.deepEqual(r(B, '/studio/bookings'), { type: 'next' })
  assert.deepEqual(r(B, '/login', { search: '?callbackUrl=x' }), { type: 'next' })
  assert.deepEqual(r(B, '/reservations/review', { search: '?b=1&t=2' }), { type: 'next' })
  assert.deepEqual(r(B, '/ar/reservations/cancel', { search: '?b=1&t=2' }), { type: 'redirect', url: 'https://farsha-booking.vercel.app/reservations/cancel?b=1&t=2' })
  // main site is off: everything goes to the booking site
  assert.deepEqual(r(M, '/'), { type: 'redirect', url: 'https://farsha-booking.vercel.app/' })
  assert.deepEqual(r(M, '/studio'), { type: 'redirect', url: 'https://farsha-booking.vercel.app/studio' })
  assert.deepEqual(r(M, '/reservations/review', { search: '?b=1&t=2' }), { type: 'redirect', url: 'https://farsha-booking.vercel.app/reservations/review?b=1&t=2' })
  assert.deepEqual(r(M, '/reservations'), { type: 'redirect', url: 'https://farsha-booking.vercel.app/reservations' })
  // previews and localhost: coming soon
  const P = 'localhost:3000'
  assert.deepEqual(r(P, '/'), { type: 'rewrite', path: '/coming-soon' })
  assert.deepEqual(r(P, '/login'), { type: 'next' })
  assert.deepEqual(r(P, '/anything'), { type: 'redirect', url: '/' })
  // previews keep reservations testable; phase 2 opens the main site
  assert.deepEqual(r('farsha-git-x.vercel.app', '/reservations'), { type: 'next' })
  assert.deepEqual(r(M, '/', { mainOpen: true }), { type: 'next' })
  assert.deepEqual(r(M, '/ar', { arabic: true, mainOpen: true }), { type: 'next' })
})

test('isAdminEmail: only listed emails, case-insensitive, unset = nobody', () => {
  assert.equal(isAdminEmail('Admin@Example.com', ' admin@example.com , other@x.com'), true)
  assert.equal(isAdminEmail('other@x.com', 'admin@example.com,other@x.com'), true)
  assert.equal(isAdminEmail('guest@example.com', 'admin@example.com'), false)
  assert.equal(isAdminEmail('admin@example.com', undefined), false)
  assert.equal(isAdminEmail('', ''), false)
  assert.equal(isAdminEmail(null, 'admin@example.com'), false)
})
