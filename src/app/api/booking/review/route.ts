import { NextResponse, type NextRequest } from 'next/server'
import { sanityWriteClient } from '@/src/libs/sanity'
import { bookingAdmin, bookingSecret, getBookingById, getPendingBookings, setDayClosed, type CancelView } from '@/src/libs/booking/server'
import { bookingLinkPath } from '@/src/libs/booking/calendar'
import { cancelToken } from '@/src/libs/booking/token'
import { notifyNewBooking } from '@/src/libs/booking/notify'

export const dynamic = 'force-dynamic'
// "Decline all" emails every guest one by one.
export const maxDuration = 300

const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } })

/**
 * Admin (signed in) confirms or declines a pending request: { id, action: 'confirm' | 'decline', message? }.
 * { action: 'close_day', date, closed } closes or re-opens a date for online booking.
 * { action: 'decline_all', message? } declines every pending request (admin's Requests page).
 * Only a pending booking can change, and the patch is tied to the revision we read, so a double tap sends one email.
 * Declined = status "cancelled" + declinedAt, which frees the spots like any cancel.
 */
export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => null)) as { id?: unknown; action?: unknown; message?: unknown; date?: unknown; closed?: unknown } | null
  if (!sanityWriteClient) return json({ error: 'not_configured' }, 503)
  const action = body?.action
  if (action !== 'confirm' && action !== 'decline' && action !== 'decline_all' && action !== 'close_day') return json({ error: 'invalid' }, 400)
  // Only a signed-in admin account may change anything here.
  if (!(await bookingAdmin()).admin) return json({ error: 'forbidden' }, 403)
  // Optional note from the admin to the guest, only on decline.
  const message = action !== 'confirm' && typeof body?.message === 'string' ? body.message.trim().slice(0, 600) : ''

  try {
    if (action === 'close_day') {
      const date = typeof body?.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(body.date) ? body.date : null
      if (!date) return json({ error: 'invalid' }, 400)
      await setDayClosed(date, body?.closed === true)
      return json({ ok: true, closed: body?.closed === true })
    }
    if (action === 'decline_all') {
      let declined = 0
      let emailed = 0
      for (const b of await getPendingBookings()) {
        const r = await decide(b.id, b, 'decline', message)
        if (r.ok) declined++
        if (r.emailed) emailed++
      }
      return json({ ok: true, declined, emailed })
    }

    const booking = await getBookingById(body?.id)
    if (!booking) return json({ error: 'invalid' }, 404)
    if (booking.status !== 'pending') return json({ error: 'already', status: booking.declinedAt ? 'declined' : booking.status }, 409)
    const r = await decide(body!.id as string, booking, action, message)
    if (!r.ok) return json({ error: 'already' }, 409)
    return json({ ok: true, status: action === 'confirm' ? 'confirmed' : 'declined', emailed: r.emailed })
  } catch (error) {
    console.error('[booking] review failed:', (error as Error).message)
    return json({ error: 'server' }, 500)
  }
}

/** Patch one pending booking and email the guest. ok=false when someone changed it first. */
async function decide(id: string, booking: CancelView, action: 'confirm' | 'decline', message: string) {
  const now = new Date().toISOString()
  try {
    await sanityWriteClient!
      .patch(booking._id)
      .ifRevisionId(booking._rev)
      .set(action === 'confirm' ? { status: 'confirmed', confirmedAt: now } : { status: 'cancelled', declinedAt: now, ...(message ? { declineMessage: message } : {}) })
      .commit()
  } catch (error) {
    // Revision mismatch: someone (or a second tap) changed it first. Anything else goes to the 500.
    if ((error as { statusCode?: number }).statusCode === 409) return { ok: false, emailed: false }
    throw error
  }

  const locale = booking.locale === 'ar' ? 'ar' : 'en'
  const secret = bookingSecret()
  const sent = await notifyNewBooking({
    kind: action === 'confirm' ? 'confirmed' : 'declined',
    ref: booking.ref,
    date: booking.date,
    slotLabel: (locale === 'ar' ? booking.slot?.labelAr : booking.slot?.labelEn) || booking.slotLabel,
    persons: booking.persons,
    name: booking.name,
    phone: booking.phone,
    email: booking.email ?? null,
    note: booking.note ?? null,
    adminMessage: message || null,
    locale,
    createdAt: booking.createdAt ?? now,
    ticketPath: bookingLinkPath(locale, 'ticket', id, cancelToken(id, secret)),
    cancelPath: bookingLinkPath(locale, 'cancel', id, cancelToken(id, secret))
  })
  console.info(`[booking] ${booking.ref} ${action === 'confirm' ? 'confirmed' : 'declined'}, notifications:`, JSON.stringify(sent))
  return { ok: true, emailed: sent.guest === 'sent' }
}
