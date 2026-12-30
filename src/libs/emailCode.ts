/**
 * Sign-in by a 6-digit code sent from the Gmail account (GMAIL_USER + GMAIL_APP_PASSWORD).
 * The code's hash sits in Sanity under the private `loginCode.` path: 10 minutes, 5 tries, one new code a minute.
 */
import { createHash, randomInt, timingSafeEqual } from 'node:crypto'
import nodemailer from 'nodemailer'
import { sanityWriteClient } from './sanity'

const TTL_MS = 10 * 60_000
const RESEND_MS = 60_000
const MAX_TRIES = 5
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const sha = (s: string) => createHash('sha256').update(s).digest('hex')
const docId = (email: string) => `loginCode.${sha(email).slice(0, 40)}`
const codeHash = (email: string, code: string) => sha(`${process.env.NEXTAUTH_SECRET}:${email}:${code}`)

type CodeDoc = { _id: string; _rev: string; hash: string; expiresAt: string; sentAt: string; tries: number }

export const emailCodeEnabled = () => Boolean(sanityWriteClient && process.env.NEXTAUTH_SECRET && process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD)

export async function sendLoginCode(raw: string): Promise<'sent' | 'wait' | 'bad_email' | 'off'> {
  const email = raw.trim().toLowerCase()
  if (!EMAIL_RE.test(email) || email.length > 200) return 'bad_email'
  if (!emailCodeEnabled()) return 'off'
  const id = docId(email)
  const old = await sanityWriteClient!.fetch<CodeDoc | null>(`*[_id == $id][0]`, { id }, { cache: 'no-store' })
  if (old && Date.now() - Date.parse(old.sentAt) < RESEND_MS) return 'wait'

  const code = String(randomInt(0, 1_000_000)).padStart(6, '0')
  const now = new Date()
  await sanityWriteClient!.createOrReplace({ _id: id, _type: 'loginCode', hash: codeHash(email, code), sentAt: now.toISOString(), expiresAt: new Date(+now + TTL_MS).toISOString(), tries: 0 })

  const user = process.env.GMAIL_USER!.trim()
  const transport = nodemailer.createTransport({ service: 'gmail', auth: { user, pass: process.env.GMAIL_APP_PASSWORD!.trim() }, connectionTimeout: 10_000, greetingTimeout: 10_000, socketTimeout: 10_000 })
  await transport.sendMail({
    from: { name: 'Farsha Beach', address: user },
    to: email,
    subject: `${code} is your Farsha sign-in code`,
    text: `Your Farsha sign-in code is ${code}\n\nIt works for 10 minutes. If you didn't ask for it, ignore this email.`,
    html: `<div style="font-family:system-ui,sans-serif;font-size:15px;line-height:1.6;color:#151d4a;max-width:520px"><p>Your Farsha sign-in code:</p><p style="font-size:32px;font-weight:700;letter-spacing:6px;margin:12px 0">${code}</p><p style="color:#6b7095">It works for 10 minutes. If you didn't ask for it, ignore this email.</p></div>`
  })
  return 'sent'
}

/** True once for the right code; a wrong one uses up a try. The code is deleted when used. */
export async function checkLoginCode(raw: string, code: string): Promise<boolean> {
  const email = raw.trim().toLowerCase()
  if (!emailCodeEnabled() || !/^\d{6}$/.test(code)) return false
  const doc = await sanityWriteClient!.fetch<CodeDoc | null>(`*[_id == $id][0]`, { id: docId(email) }, { cache: 'no-store' })
  if (!doc || Date.parse(doc.expiresAt) < Date.now() || doc.tries >= MAX_TRIES) return false
  // Spend the try first, tied to this revision: parallel guesses can't share one try.
  const spent = await sanityWriteClient!.patch(doc._id).ifRevisionId(doc._rev).inc({ tries: 1 }).commit().then(() => true, () => false)
  if (!spent || !timingSafeEqual(Buffer.from(doc.hash), Buffer.from(codeHash(email, code)))) return false
  await sanityWriteClient!.delete(doc._id).catch(() => {})
  return true
}
