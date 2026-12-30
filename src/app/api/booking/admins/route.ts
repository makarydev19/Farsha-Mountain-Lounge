import { NextResponse } from 'next/server'
import { sanityWriteClient } from '@/src/libs/sanity'
import { adminList, bookingAdmin } from '@/src/libs/booking/server'

export const dynamic = 'force-dynamic'

const json = (body: unknown, status = 200) => NextResponse.json(body, { status })
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Any admin adds or removes an admin email. Owners (BOOKING_ADMIN_EMAILS in Vercel) can't be removed here. */
export async function POST(req: Request) {
  if (!sanityWriteClient) return json({ ok: false, error: 'not_configured' }, 503)
  if (!(await bookingAdmin()).admin) return json({ ok: false, error: 'forbidden' }, 403)
  const body = (await req.json().catch(() => null)) as { action?: string; email?: string } | null
  const email = body?.email?.trim().toLowerCase() ?? ''
  if (!EMAIL_RE.test(email) || email.length > 200) return json({ ok: false, error: 'bad_email' }, 400)

  const { owners, added } = await adminList()
  if (body?.action === 'remove' && owners.includes(email)) return json({ ok: false, error: 'owner' }, 400)
  const next = body?.action === 'remove' ? added.filter(e => e !== email) : body?.action === 'add' ? [...new Set([...added, email])] : null
  if (!next) return json({ ok: false, error: 'bad_action' }, 400)

  await sanityWriteClient.createIfNotExists({ _id: 'admins.booking', _type: 'bookingAdmins', emails: [] })
  await sanityWriteClient.patch('admins.booking').set({ emails: next }).commit()
  return json({ ok: true, added: next })
}
