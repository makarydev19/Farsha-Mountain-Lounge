import { NextResponse } from 'next/server'
import { sendLoginCode } from '@/src/libs/emailCode'
import { rateLimited } from '@/src/libs/booking/server'

export const dynamic = 'force-dynamic'

/** Step 1 of email sign-in: email a 6-digit code. Step 2 is next-auth's "email-code" provider. */
export async function POST(req: Request) {
  const ip = req.headers.get('x-real-ip') || (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || 'unknown'
  // Guest booking emails share this Gmail: cap codes per IP and overall. shortcut: per-instance memory, move to Sanity if abused.
  if (rateLimited(`login-code:${ip}`) || rateLimited('login-code:all', 60, 60 * 60 * 1000)) return NextResponse.json({ ok: false, error: 'wait' }, { status: 429 })
  const body = (await req.json().catch(() => null)) as { email?: string } | null
  try {
    const result = await sendLoginCode(String(body?.email ?? ''))
    const status = { sent: 200, wait: 429, bad_email: 400, off: 503 }[result]
    return NextResponse.json({ ok: result === 'sent', error: result === 'sent' ? undefined : result }, { status })
  } catch (e) {
    console.error('[login-code]', e)
    return NextResponse.json({ ok: false, error: 'send_failed' }, { status: 502 })
  }
}
