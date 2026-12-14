import { NextResponse, type NextRequest } from 'next/server'
import { sanityWriteClient } from '@/src/libs/sanity'
import { bookingAdmin, bookingSecret, getBookingForReview } from '@/src/libs/booking/server'
import { bookingLinkPath } from '@/src/libs/booking/calendar'
import { cancelToken } from '@/src/libs/booking/token'
import { notifyNewBooking } from '@/src/libs/booking/notify'

export const dynamic = 'force-dynamic'

const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } })

/**
 * Admin confirms or declines a pending request with the review link: { id, token, action: 'confirm' | 'decline' }.
 * Only a pending booking can change, and the patch is tied to the revision we read, so a double tap sends one email.
 * Declined = status "cancelled" + declinedAt, which frees the spots like any cancel.
 */
export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => null)) as { id?: unknown; token?: unknown; action?: unknown; message?: unknown } | null
  if (!sanityWriteClient) return json({ error: 'not_configured' }, 503)
  const action = body?.action
  if (action !== 'confirm' && action !== 'decline') return json({ error: 'invalid' }, 400)
  // The link alone is not enough: only the admin's Google account may confirm or decline.
  if (!(await bookingAdmin()).admin) return json({ error: 'forbidden' }, 403)

  try {
    const booking = await getBookingForReview(body?.id, body?.token)
    if (!booking) return json({ error: 'invalid' }, 404)
    if (booking.status !== 'pending') return json({ error: 'already', status: booking.declinedAt ? 'declined' : booking.status }, 409)

    const now = new Date().toISOString()
    // Optional note from the admin to the guest, only on decline.
    const message = action === 'decline' && typeof body?.message === 'string' ? body.message.trim().slice(0, 600) : ''
    try {
      await sanityWriteClient
        .patch(booking._id)
        .ifRevisionId(booking._rev)
        .set(action === 'confirm' ? { status: 'confirmed', confirmedAt: now } : { status: 'cancelled', declinedAt: now, ...(message ? { declineMessage: message } : {}) })
        .commit()
    } catch (error) {
      // Revision mismatch: someone (or a second tap) changed it first. Anything else goes to the 500 below.
      if ((error as { statusCode?: number }).statusCode === 409) return json({ error: 'already' }, 409)
      throw error
    }

    const id = body!.id as string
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
    return json({ ok: true, status: action === 'confirm' ? 'confirmed' : 'declined', emailed: sent.guest === 'sent' })
  } catch (error) {
    console.error('[booking] review failed:', (error as Error).message)
    return json({ error: 'server' }, 500)
  }
}
