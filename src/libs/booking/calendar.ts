/** Client-safe helpers for the guest's ticket: links and "Add to calendar" (Google link + .ics file). */
// No imports on purpose: the Node test runner loads this file directly.
const CAIRO_TZ = 'Africa/Cairo'

/** /reservations/ticket?b=…&t=… (or /cancel), Arabic under /ar. Same signed token for both. */
export const bookingLinkPath = (locale: 'en' | 'ar', kind: 'ticket' | 'cancel' | 'review', id: string, token: string) =>
  `${locale === 'ar' ? '/ar' : ''}/reservations/${kind}?b=${encodeURIComponent(id)}&t=${encodeURIComponent(token)}`

/** Minutes east of UTC for Africa/Cairo at that instant (Egypt has summer time, so it isn't fixed). */
function cairoOffsetMinutes(at: Date): number {
  const name = new Intl.DateTimeFormat('en-US', { timeZone: CAIRO_TZ, timeZoneName: 'longOffset' })
    .formatToParts(at)
    .find(p => p.type === 'timeZoneName')?.value
  const m = name?.match(/GMT([+-])(\d{2}):?(\d{2})?/)
  return m ? (m[1] === '-' ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3] ?? 0)) : 120
}

/** "2026-12-06" + "09:00" in Sharm time → the real UTC instant. */
export function cairoToUtc(date: string, hhmm: string): Date {
  const naive = Date.parse(`${date}T${hhmm}:00Z`)
  const first = naive - cairoOffsetMinutes(new Date(naive)) * 60000
  // Re-check at the corrected instant in case the guess crossed a clock change.
  return new Date(naive - cairoOffsetMinutes(new Date(first)) * 60000)
}

const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')

export type CalendarEvent = { ref: string; date: string; start: string; end: string; persons: number; title: string; url: string }

function times(e: CalendarEvent) {
  const start = cairoToUtc(e.date, e.start)
  let end = cairoToUtc(e.date, e.end)
  if (end <= start) end = new Date(end.getTime() + 24 * 3600 * 1000) // slot that ends after midnight
  return { start, end }
}

const details = (e: CalendarEvent) => `Reference ${e.ref} · ${e.persons} persons\n${e.url}`
const LOCATION = 'Farsha Mountain Lounge, Um El-Sid Hill, Sharm El-Sheikh'

export function googleCalendarUrl(e: CalendarEvent): string {
  const { start, end } = times(e)
  const u = new URL('https://calendar.google.com/calendar/render')
  u.searchParams.set('action', 'TEMPLATE')
  u.searchParams.set('text', e.title)
  u.searchParams.set('dates', `${stamp(start)}/${stamp(end)}`)
  u.searchParams.set('details', details(e))
  u.searchParams.set('location', LOCATION)
  return u.href
}

const icsText = (s: string) => s.replace(/[\\;,]/g, c => `\\${c}`).replace(/\n/g, '\\n')

export function icsFile(e: CalendarEvent, now = new Date()): string {
  const { start, end } = times(e)
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Farsha//Beach booking//EN',
    'BEGIN:VEVENT',
    `UID:${e.ref}@farsha`,
    `DTSTAMP:${stamp(now)}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${icsText(e.title)}`,
    `DESCRIPTION:${icsText(details(e))}`,
    `LOCATION:${icsText(LOCATION)}`,
    `URL:${e.url}`,
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n')
}
