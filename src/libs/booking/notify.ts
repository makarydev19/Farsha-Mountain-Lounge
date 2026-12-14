/**
 * New-booking notifications for the beach supervisor. Server only, every channel optional:
 * a channel runs only when its env vars exist, each has its own timeout, and a failure is logged,
 * never thrown (the booking is already saved when these run).
 *
 *  - Email (Resend REST API)          RESEND_API_KEY + BOOKING_NOTIFY_EMAIL [+ BOOKING_EMAIL_FROM]
 *  - WhatsApp (CallMeBot)              CALLMEBOT_WHATSAPP_PHONE + CALLMEBOT_API_KEY
 *  - Telegram (Bot API)                TELEGRAM_BOT_TOKEN + TELEGRAM_CHAT_ID
 *  - Google Sheets (Apps Script hook)  GOOGLE_SHEETS_WEBHOOK_URL [+ GOOGLE_SHEETS_WEBHOOK_SECRET]
 *  - Your own webhook (e.g. n8n → WhatsApp Cloud API)  BOOKING_WEBHOOK_URL [+ BOOKING_WEBHOOK_SECRET]
 *  - Guest emails (Gmail SMTP)                        GMAIL_USER + GMAIL_APP_PASSWORD
 *
 * Flow: a guest sends a request (kind "request": supervisor channels + "we got your request" to the guest)
 * → the admin confirms or declines on the review page (guest email only) → the guest may cancel ("cancelled": all channels).
 */
import nodemailer from 'nodemailer'
import { bookingUrl, siteUrl } from '@/src/libs/metadata'
import { whatsappLink } from './logic'

export type BookingNotice = {
  ref: string
  date: string
  slotLabel: string
  persons: number
  name: string
  phone: string
  email: string | null
  instagram?: string | null
  note: string | null
  /** Admin's own words to the guest (written when declining). */
  adminMessage?: string | null
  locale: 'en' | 'ar'
  createdAt: string
  /** e.g. "34 / 40" persons booked in this slot after this booking */
  slotFill?: string
  /** What happened. "cancelled" = the guest cancelled with their link: the spots are free again. */
  kind: 'request' | 'confirmed' | 'declined' | 'cancelled'
  /** The day's bookings as .xlsx (base64), attached to the supervisor email only. */
  xlsx?: { filename: string; content: string } | null
  /** Site paths (no origin) of the guest's ticket and cancel pages, for the guest email. */
  ticketPath?: string
  cancelPath?: string
  /** Site path of the admin's Confirm / Decline page, for the supervisor messages. */
  reviewPath?: string
}

const TIMEOUT_MS = 6000
const env = (k: string) => process.env[k]?.trim() || undefined

function prettyDate(date: string) {
  return new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(`${date}T00:00:00Z`)
  )
}

// Guest and review links open on the booking site.
const origin = () => bookingUrl

export function noticeLines(b: BookingNotice): string[] {
  return [
    b.kind === 'cancelled' ? `CANCELLED beach booking ${b.ref} (spots are free again)` : `New beach booking REQUEST ${b.ref}`,
    ...(b.reviewPath ? [`Confirm or decline: ${origin()}${b.reviewPath}`] : []),
    `Date: ${prettyDate(b.date)} (${b.date})`,
    `Time: ${b.slotLabel}`,
    `Persons: ${b.persons}${b.slotFill ? `  (slot now ${b.slotFill})` : ''}`,
    `Name: ${b.name}`,
    `Phone: ${b.phone}`,
    `WhatsApp: ${whatsappLink(b.phone)}`,
    ...(b.email ? [`Email: ${b.email}`] : []),
    ...(b.instagram ? [`Instagram: ${b.instagram}`] : []),
    ...(b.note ? [`Note: ${b.note}`] : []),
    `Studio: ${siteUrl}/studio/bookings`
  ]
}

const escapeHtml = (s: string) => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string)

async function ok(res: Response, channel: string) {
  if (!res.ok) throw new Error(`${channel} responded ${res.status}: ${(await res.text().catch(() => '')).slice(0, 200)}`)
}

/** Resend: POST https://api.resend.com/emails (Bearer key; from, to[], subject, text, html, reply_to). */
async function sendEmail(b: BookingNotice) {
  const key = env('RESEND_API_KEY')
  const to = env('BOOKING_NOTIFY_EMAIL')
  if (!key || !to) return 'skipped'
  const lines = noticeLines(b)
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: env('BOOKING_EMAIL_FROM') ?? 'Farsha Beach Bookings <onboarding@resend.dev>',
      to: to.split(',').map(s => s.trim()).filter(Boolean),
      subject: `${b.kind === 'cancelled' ? 'CANCELLED: ' : 'Request to confirm: '}Beach booking ${b.ref}: ${b.persons} × ${b.slotLabel}, ${prettyDate(b.date)}`,
      text: lines.join('\n'),
      html: `<div style="font-family:system-ui,sans-serif;font-size:15px;line-height:1.6">${lines
        .map((l, i) => (i === 0 ? `<h2 style="margin:0 0 8px">${escapeHtml(l)}</h2>` : `<div>${escapeHtml(l)}</div>`))
        .join('')}${
        b.reviewPath
          ? `<p style="margin:18px 0"><a href="${origin()}${b.reviewPath}" style="display:inline-block;background:#23306b;color:#fff;padding:12px 22px;border-radius:6px;font-weight:700;text-decoration:none">Review: confirm or decline</a></p>`
          : ''
      }</div>`,
      ...(b.email ? { reply_to: b.email } : {}),
      ...(b.xlsx ? { attachments: [b.xlsx] } : {})
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS)
  })
  await ok(res, 'Resend')
  return 'sent'
}

/** CallMeBot: GET https://api.callmebot.com/whatsapp.php?phone=…&text=…&apikey=… (free, personal use). */
async function sendWhatsApp(b: BookingNotice) {
  const phone = env('CALLMEBOT_WHATSAPP_PHONE')
  const apikey = env('CALLMEBOT_API_KEY')
  if (!phone || !apikey) return 'skipped'
  const url = new URL('https://api.callmebot.com/whatsapp.php')
  url.searchParams.set('phone', phone)
  url.searchParams.set('text', noticeLines(b).join('\n'))
  url.searchParams.set('apikey', apikey)
  const res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) })
  await ok(res, 'CallMeBot')
  return 'sent'
}

/** Telegram: POST https://api.telegram.org/bot<token>/sendMessage { chat_id, text }. */
async function sendTelegram(b: BookingNotice) {
  const token = env('TELEGRAM_BOT_TOKEN')
  const chatId = env('TELEGRAM_CHAT_ID')
  if (!token || !chatId) return 'skipped'
  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, text: noticeLines(b).join('\n'), disable_web_page_preview: true }),
    signal: AbortSignal.timeout(TIMEOUT_MS)
  })
  await ok(res, 'Telegram')
  return 'sent'
}

/** Google Apps Script web app (see README → "Google Sheet"): appends one row per booking. */
async function appendSheet(b: BookingNotice) {
  const url = env('GOOGLE_SHEETS_WEBHOOK_URL')
  if (!url) return 'skipped'
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      secret: env('GOOGLE_SHEETS_WEBHOOK_SECRET') ?? '',
      ref: b.ref,
      date: b.date,
      slot: b.slotLabel,
      name: b.kind === 'cancelled' ? `CANCELLED · ${b.name}` : `REQUEST · ${b.name}`,
      persons: b.persons,
      phone: b.phone,
      email: b.email ?? '',
      instagram: b.instagram ?? '',
      note: b.note ?? '',
      createdAt: b.createdAt
    }),
    redirect: 'follow',
    signal: AbortSignal.timeout(TIMEOUT_MS)
  })
  await ok(res, 'Google Sheets')
  return 'sent'
}

/** Generic JSON webhook (n8n, Make, your own server). The secret goes in the X-Farsha-Secret header. */
async function sendWebhook(b: BookingNotice) {
  const url = env('BOOKING_WEBHOOK_URL')
  if (!url) return 'skipped'
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Farsha-Secret': env('BOOKING_WEBHOOK_SECRET') ?? '' },
    body: JSON.stringify({
      event: b.kind === 'cancelled' ? 'booking.cancelled' : 'booking.requested',
      ref: b.ref,
      date: b.date,
      dateText: prettyDate(b.date),
      slot: b.slotLabel,
      persons: b.persons,
      name: b.name,
      phone: b.phone,
      email: b.email ?? '',
      instagram: b.instagram ?? '',
      reviewUrl: b.reviewPath ? `${origin()}${b.reviewPath}` : '',
      note: b.note ?? '',
      slotFill: b.slotFill ?? '',
      createdAt: b.createdAt,
      text: noticeLines(b).join('\n')
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS)
  })
  await ok(res, 'Webhook')
  return 'sent'
}

/** Guest email in their language, from your Gmail (App Password, not the real password): request received, confirmed, declined or cancelled. */
async function sendGuestEmail(b: BookingNotice) {
  const user = env('GMAIL_USER')
  const pass = env('GMAIL_APP_PASSWORD')
  if (!user || !pass || !b.email) return 'skipped'
  const ar = b.locale === 'ar'
  const day = new Intl.DateTimeFormat(ar ? 'ar-EG' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(`${b.date}T00:00:00Z`)
  )
  const T = ar
    ? {
        hi: `أهلاً ${b.name}،`, ref: 'كود الحجز', day: 'اليوم', time: 'الميعاد', persons: 'عدد الأشخاص', ticket: b.kind === 'request' ? 'شوف طلبك' : 'افتح تذكرتك', cancel: 'مش هتقدر تيجي؟ الغي الحجز',
        gate: 'ورّي التذكرة أو كود الحجز على الباب. رسوم الدخول بتتدفع على البيتش.',
        request: ['وصلنا طلب حجزك في بيتش فرشة. هنراجعه ونبعتلك إيميل التأكيد قريب.', `استلمنا طلب حجزك ${b.ref}`],
        confirmed: ['حجزك في بيتش فرشة اتأكد!', `اتأكد حجزك! تذكرة البيتش ${b.ref}`],
        declined: ['للأسف مش هنقدر نأكد طلب حجزك المرة دي. ابعتلنا على إنستجرام لو حابب تختار ميعاد تاني.', `طلب الحجز ${b.ref}`],
        cancelled: ['حجزك في بيتش فرشة اتلغى. نتمنى نشوفك مرة تانية!', `اتلغى حجزك ${b.ref}`]
      }
    : {
        hi: `Hi ${b.name},`, ref: 'Reference', day: 'Day', time: 'Time', persons: 'Persons', ticket: b.kind === 'request' ? 'See your request' : 'Open your ticket', cancel: 'Can’t make it? Cancel this booking',
        gate: 'Show the ticket or reference at the gate. The entrance fee is paid at the beach.',
        request: ['We got your Farsha beach booking request. We’ll check it and email you the confirmation soon.', `We got your booking request ${b.ref}`],
        confirmed: ['Your Farsha beach booking is confirmed!', `Confirmed! Your Farsha beach ticket ${b.ref}`],
        declined: ['Sorry, we can’t confirm your booking request this time. Message us on Instagram if you’d like another time.', `Your booking request ${b.ref}`],
        cancelled: ['Your Farsha beach booking has been cancelled. We hope to see you another time!', `Booking ${b.ref} cancelled`]
      }
  const [message, subject] = T[b.kind]
  const live = b.kind === 'request' || b.kind === 'confirmed'
  const links: [string, string][] = [
    ...(live && b.ticketPath ? [[T.ticket, b.ticketPath] as [string, string]] : []),
    ...(live && b.cancelPath ? [[T.cancel, b.cancelPath] as [string, string]] : [])
  ]
  const rows: [string, string][] = [[T.ref, b.ref], [T.day, day], [T.time, b.slotLabel], [T.persons, String(b.persons)]]
  const html = `<div dir="${ar ? 'rtl' : 'ltr'}" style="font-family:system-ui,sans-serif;font-size:15px;line-height:1.6;color:#151d4a;max-width:520px">
    <p>${escapeHtml(T.hi)}</p><p><strong>${escapeHtml(message)}</strong></p>
    ${b.adminMessage ? `<p style="white-space:pre-wrap;border-inline-start:3px solid #d9a441;padding:4px 12px" dir="auto">${escapeHtml(b.adminMessage)}</p>` : ''}
    <table style="border-collapse:collapse;margin:12px 0">${rows
      .map(([k, v]) => `<tr><td style="padding:4px 16px 4px 0;color:#6b7095">${escapeHtml(k)}</td><td style="padding:4px 0;font-weight:600" dir="auto">${escapeHtml(v)}</td></tr>`)
      .join('')}</table>
    ${b.kind === 'confirmed' ? `<p style="color:#6b7095">${escapeHtml(T.gate)}</p>` : ''}
    ${links.map(([label, path]) => `<p style="margin:14px 0"><a href="${origin()}${path}" style="color:#23306b;font-weight:600">${escapeHtml(label)}</a></p>`).join('')}
    <p style="margin-top:24px">Farsha Mountain Lounge · Sharm El-Sheikh</p></div>`
  const text = [T.hi, message, ...(b.adminMessage ? ['', b.adminMessage, ''] : []), ...rows.map(([k, v]) => `${k}: ${v}`), ...links.map(([label, path]) => `${label}: ${origin()}${path}`)].join('\n')

  const transport = nodemailer.createTransport({ service: 'gmail', auth: { user, pass }, connectionTimeout: TIMEOUT_MS, greetingTimeout: TIMEOUT_MS, socketTimeout: TIMEOUT_MS })
  await transport.sendMail({ from: { name: 'Farsha Beach', address: user }, to: b.email, subject, text, html })
  return 'sent'
}

/** New request or guest cancel: every configured channel. Confirm / decline: only the guest's email. Never throws. */
export async function notifyNewBooking(b: BookingNotice) {
  const all = { email: sendEmail, whatsapp: sendWhatsApp, telegram: sendTelegram, sheet: appendSheet, webhook: sendWebhook, guest: sendGuestEmail }
  const channels: Partial<typeof all> = b.kind === 'request' || b.kind === 'cancelled' ? all : { guest: sendGuestEmail }
  const names = Object.keys(channels) as (keyof typeof all)[]
  const results = await Promise.allSettled(names.map(n => channels[n]!(b)))
  const summary: Record<string, string> = {}
  results.forEach((r, i) => {
    summary[names[i]] = r.status === 'fulfilled' ? r.value : 'failed'
    if (r.status === 'rejected') console.error(`[booking] ${names[i]} notification failed:`, (r.reason as Error)?.message ?? r.reason)
  })
  return summary
}
