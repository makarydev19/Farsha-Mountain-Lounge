import { NextResponse, type NextRequest } from 'next/server'
import { sanityWriteClient } from '@/src/libs/sanity'
import { dayXlsxAttachment, getBookingForCancel } from '@/src/libs/booking/server'
import { notifyNewBooking } from '@/src/libs/booking/notify'

export const dynamic = 'force-dynamic'

const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } })

/** Guest cancels with the link from their success screen: { id, token }. Marks the booking cancelled (never deletes). */
export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => null)) as { id?: unknown; token?: unknown } | null
  if (!sanityWriteClient) return json({ error: 'not_configured' }, 503)

  try {
    const booking = await getBookingForCancel(body?.id, body?.token)
    if (!booking) return json({ error: 'invalid' }, 404)
    if (booking.status === 'cancelled') return json({ ok: true, already: true })
    if (booking.tooLate) return json({ error: 'too_late' }, 409)

    await sanityWriteClient.patch(booking._id).set({ status: 'cancelled', cancelledAt: new Date().toISOString() }).commit()

    const sent = await notifyNewBooking({
      kind: 'cancelled',
      ref: booking.ref,
      date: booking.date,
      slotLabel: booking.slotLabel,
      persons: booking.persons,
      name: booking.name,
      phone: booking.phone,
      email: booking.email ?? null,
      instagram: booking.instagram ?? null,
      note: booking.note ?? null,
      locale: booking.locale === 'ar' ? 'ar' : 'en',
      createdAt: new Date().toISOString(),
      xlsx: process.env.RESEND_API_KEY ? await dayXlsxAttachment(booking.date) : null
    })
    console.info(`[booking] ${booking.ref} cancelled, notifications:`, JSON.stringify(sent))
    return json({ ok: true })
  } catch (error) {
    console.error('[booking] cancel failed:', (error as Error).message)
    return json({ error: 'server' }, 500)
  }
}
