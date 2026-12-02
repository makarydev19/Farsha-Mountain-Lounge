import { randomUUID } from 'node:crypto'
import { NextResponse, type NextRequest } from 'next/server'
import { sanityWriteClient } from '@/src/libs/sanity'
import { bookingRef, checkBookable, overCapacity, validateBookingInput } from '@/src/libs/booking/logic'
import { getAvailability, hasDuplicate, rateLimited, slotBookingsInOrder } from '@/src/libs/booking/server'
import { notifyNewBooking } from '@/src/libs/booking/notify'

export const dynamic = 'force-dynamic'

const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } })

/**
 * Creates a beach booking. No login, no payment.
 * Order: honeypot → rate limit → validation → UNCACHED availability re-check (closed day / full slot)
 * → duplicate check → create under the private `booking.` ID path → over-capacity race check → notify.
 */
export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null
  if (!body || typeof body !== 'object') return json({ error: 'invalid' }, 400)

  // Honeypot: real guests never see or fill this field. Pretend success so bots learn nothing.
  if (typeof body.website === 'string' && body.website.trim() !== '') {
    return json({ ok: true, booking: { ref: 'FB-000000' } }, 201)
  }
  // Humans take more than a couple of seconds to fill the form.
  const elapsed = Number(body.elapsedMs)
  if (Number.isFinite(elapsed) && elapsed >= 0 && elapsed < 2500) return json({ error: 'too_fast' }, 429)

  const ip = (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || req.headers.get('x-real-ip') || 'unknown'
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

  try {
    if (await hasDuplicate(input.phone, input.date, input.slotKey)) return json({ error: 'duplicate' }, 409)

    const uuid = randomUUID()
    const ref = bookingRef(uuid)
    const createdAt = new Date().toISOString()
    const locale = body.locale === 'ar' ? 'ar' : 'en'
    const userEmail = typeof body.userEmail === 'string' ? body.userEmail.slice(0, 120) : undefined

    // `booking.` prefix = sub-path ID: never readable from a public dataset without a token.
    const doc = await sanityWriteClient.create({
      _id: `booking.${uuid}`,
      _type: 'booking',
      ref,
      status: 'confirmed',
      date: input.date,
      slotKey: slot.key,
      slotLabel: slot.labelEn,
      slotStart: slot.start,
      persons: input.persons,
      name: input.name,
      phone: input.phone,
      email: input.email ?? undefined,
      note: input.note ?? undefined,
      locale,
      signedInAs: userEmail,
      createdAt
    })

    // Two guests may have taken the last spots at the same moment: the later one loses.
    const ordered = await slotBookingsInOrder(input.date, slot.key)
    if (overCapacity(ordered, doc._id, slot.capacity)) {
      await sanityWriteClient.delete(doc._id).catch(() => undefined)
      return json({ error: 'full', remaining: 0 }, 409)
    }
    const bookedNow = ordered.reduce((sum, b) => sum + (Number(b.persons) || 0), 0)

    await notifyNewBooking({
      ref,
      date: input.date,
      slotLabel: slot.labelEn,
      persons: input.persons,
      name: input.name,
      phone: input.phone,
      email: input.email,
      note: input.note,
      locale,
      createdAt,
      slotFill: `${bookedNow} / ${slot.capacity}`
    })

    return json({ ok: true, booking: { ref, date: input.date, slotKey: slot.key, persons: input.persons } }, 201)
  } catch (error) {
    console.error('[booking] create failed:', (error as Error).message)
    return json({ error: 'server' }, 500)
  }
}
