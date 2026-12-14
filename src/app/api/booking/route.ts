import { randomUUID } from 'node:crypto'
import { NextResponse, type NextRequest } from 'next/server'
import { sanityWriteClient } from '@/src/libs/sanity'
import { bookingRef, checkBookable, overCapacity, validateBookingInput } from '@/src/libs/booking/logic'
import { LIMITS, bookingOpen, bookingSecret, dayXlsxAttachment, getAvailability, hasDuplicate, rateLimited, recentBookingCounts, slotBookingsInOrder } from '@/src/libs/booking/server'
import { cancelToken, hashIp, reviewToken } from '@/src/libs/booking/token'
import { bookingLinkPath } from '@/src/libs/booking/calendar'
import { notifyNewBooking } from '@/src/libs/booking/notify'
import { bookingUrl } from '@/src/libs/metadata'

export const dynamic = 'force-dynamic'

const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } })

/**
 * Creates a beach booking REQUEST (status "pending", holds its spots). The admin confirms or declines it
 * on /reservations/review, which emails the guest. No login, no payment.
 * Order: honeypot → rate limit → validation → UNCACHED availability re-check (closed day / full slot)
 * → 24 h limit per phone and per IP (stored in Sanity) → duplicate check → create under the private `booking.` ID path → over-capacity race check → notify.
 */
export async function POST(req: NextRequest) {
  if (!bookingOpen()) return json({ error: 'coming_soon' }, 503)
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null
  if (!body || typeof body !== 'object') return json({ error: 'invalid' }, 400)

  // Honeypot: real guests never see or fill this field. Pretend success so bots learn nothing.
  if (typeof body.website === 'string' && body.website.trim() !== '') {
    return json({ ok: true, booking: { ref: 'FB-000000' }, cancel: { id: randomUUID(), token: 'x'.repeat(32) } }, 201)
  }
  // Humans take more than a couple of seconds to fill the form.
  const elapsed = Number(body.elapsedMs)
  if (Number.isFinite(elapsed) && elapsed >= 0 && elapsed < 2500) return json({ error: 'too_fast' }, 429)

  // Vercel sets x-real-ip itself and overwrites x-forwarded-for, so neither can be spoofed by the client there.
  const ip = req.headers.get('x-real-ip') || (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || 'unknown'
  if (rateLimited(`booking:${ip}`)) return json({ error: 'rate_limited' }, 429)

  if (!sanityWriteClient) return json({ error: 'not_configured' }, 503)

  let snapshot
  try {
    snapshot = await getAvailability()
  } catch (error) {
    console.error('[booking] availability check failed:', (error as Error).message)
    return json({ error: 'server' }, 503)
  }
  const { settings, payload } = snapshot

  const parsed = validateBookingInput(body, settings.maxPersons)
  if (!parsed.ok) return json({ error: 'invalid', fields: parsed.errors, maxPersons: settings.maxPersons }, 400)
  const input = parsed.value

  const gate = checkBookable(payload, input.date, input.slotKey, input.persons)
  if (!gate.ok) return json({ error: gate.code, remaining: gate.remaining ?? 0, maxPersons: settings.maxPersons }, 409)
  const slot = gate.slot

  const secret = bookingSecret()
  const ipHash = hashIp(ip, secret)

  try {
    const recent = await recentBookingCounts(input.phone, ipHash)
    // No IP header = one shared bucket for everyone, so only the phone limit applies then.
    if (recent.phone >= LIMITS.phone || (ip !== 'unknown' && recent.ip >= LIMITS.ip)) {
      console.warn(`[booking] 24h limit hit: phone ${recent.phone}/${LIMITS.phone}, ip ${recent.ip}/${LIMITS.ip}`)
      return json({ error: 'limit_reached' }, 429)
    }
    if (await hasDuplicate(input.phone, input.date, input.slotKey)) return json({ error: 'duplicate' }, 409)

    const uuid = randomUUID()
    const ref = bookingRef(uuid)
    const createdAt = new Date().toISOString()
    const locale = body.locale === 'ar' ? 'ar' : 'en'
    const userEmail = typeof body.userEmail === 'string' ? body.userEmail.slice(0, 120) : undefined
    const ticketPath = secret ? bookingLinkPath(locale, 'ticket', uuid, cancelToken(uuid, secret)) : undefined
    const cancelPath = secret ? bookingLinkPath(locale, 'cancel', uuid, cancelToken(uuid, secret)) : undefined
    // English on purpose: the review page is for staff.
    const reviewPath = secret ? bookingLinkPath('en', 'review', uuid, reviewToken(uuid, secret)) : undefined

    // While testing: BOOKING_AUTO_DECLINE (Vercel) holds a message; every request is declined at once with it.
    const autoDecline = process.env.BOOKING_AUTO_DECLINE?.trim().slice(0, 600)

    // `booking.` prefix = sub-path ID: never readable from a public dataset without a token.
    const doc = await sanityWriteClient.create({
      _id: `booking.${uuid}`,
      _type: 'booking',
      ref,
      status: autoDecline ? 'cancelled' : 'pending',
      ...(autoDecline ? { declinedAt: createdAt, declineMessage: autoDecline } : {}),
      date: input.date,
      slotKey: slot.key,
      slotLabel: slot.labelEn,
      slotStart: slot.start,
      persons: input.persons,
      name: input.name,
      phone: input.phone,
      email: input.email,
      instagram: input.instagram,
      reviewUrl: reviewPath ? `${bookingUrl}${reviewPath}` : undefined,
      note: input.note ?? undefined,
      locale,
      signedInAs: userEmail,
      ipHash,
      createdAt
    })

    if (autoDecline) {
      // Declined: the guest gets the decline email with the message, nobody else is notified.
      const sent = await notifyNewBooking({
        kind: 'declined',
        ref,
        date: input.date,
        slotLabel: slot.labelEn,
        persons: input.persons,
        name: input.name,
        phone: input.phone,
        email: input.email,
        note: input.note,
        adminMessage: autoDecline,
        locale,
        createdAt
      })
      console.info(`[booking] ${ref} auto-declined, notifications:`, JSON.stringify(sent))
      return json({ ok: true, declined: autoDecline, booking: { ref } }, 201)
    }

    // Two guests may have taken the last spots at the same moment: the later one loses.
    const ordered = await slotBookingsInOrder(input.date, slot.key)
    if (overCapacity(ordered, doc._id, slot.capacity)) {
      await sanityWriteClient.delete(doc._id).catch(() => undefined)
      return json({ error: 'full', remaining: 0 }, 409)
    }
    const bookedNow = ordered.reduce((sum, b) => sum + (Number(b.persons) || 0), 0)

    const sent = await notifyNewBooking({
      kind: 'request',
      ref,
      date: input.date,
      slotLabel: slot.labelEn,
      persons: input.persons,
      name: input.name,
      phone: input.phone,
      email: input.email,
      instagram: input.instagram,
      note: input.note,
      locale,
      createdAt,
      slotFill: `${bookedNow} / ${slot.capacity}`,
      xlsx: process.env.RESEND_API_KEY ? await dayXlsxAttachment(input.date) : null,
      ticketPath,
      cancelPath,
      reviewPath
    })
    console.info(`[booking] ${ref} notifications:`, JSON.stringify(sent))

    return json(
      {
        ok: true,
        booking: { ref, date: input.date, slotKey: slot.key, persons: input.persons },
        emailed: sent.guest === 'sent',
        ...(secret ? { cancel: { id: uuid, token: cancelToken(uuid, secret) } } : {})
      },
      201
    )
  } catch (error) {
    console.error('[booking] create failed:', (error as Error).message)
    return json({ error: 'server' }, 500)
  }
}
