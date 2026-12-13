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
 *  - Guest confirmation email (Gmail SMTP)             GMAIL_USER + GMAIL_APP_PASSWORD (only when the guest gave an email)
 *  - Guest confirmation WhatsApp (Meta Cloud API)     WHATSAPP_TOKEN + WHATSAPP_PHONE_NUMBER_ID [+ WHATSAPP_TEMPLATE]
 */
import nodemailer from 'nodemailer'
import { siteUrl } from '@/src/libs/metadata'
import { whatsappLink } from './logic'

export type BookingNotice = {
  ref: string
  date: string
  slotLabel: string
  persons: number
  name: string
  phone: string
  email: string | null
  note: string | null
  locale: 'en' | 'ar'
  createdAt: string
  /** e.g. "34 / 40" persons booked in this slot after this booking */
  slotFill?: string
  /** The guest cancelled with their link: the spots are free again. */
  cancelled?: boolean
  /** The day's bookings as .xlsx (base64), attached to the supervisor email only. */
  xlsx?: { filename: string; content: string } | null
  /** Site paths (no origin) of the guest's ticket and cancel pages, for the guest email. */
  ticketPath?: string
  cancelPath?: string
}

const TIMEOUT_MS = 6000
const env = (k: string) => process.env[k]?.trim() || undefined

function prettyDate(date: string) {
  return new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(`${date}T00:00:00Z`)
  )
}

export function noticeLines(b: BookingNotice): string[] {
  return [
    b.cancelled ? `CANCELLED beach booking ${b.ref} (spots are free again)` : `New beach booking ${b.ref}`,
    `Date: ${prettyDate(b.date)} (${b.date})`,
    `Time: ${b.slotLabel}`,
    `Persons: ${b.persons}${b.slotFill ? `  (slot now ${b.slotFill})` : ''}`,
    `Name: ${b.name}`,
    `Phone: ${b.phone}`,
    `WhatsApp: ${whatsappLink(b.phone)}`,
    ...(b.email ? [`Email: ${b.email}`] : []),
    ...(b.note ? [`Note: ${b.note}`] : []),
    `Studio: ${siteUrl.replace(/\/$/, '')}/studio/bookings`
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
      subject: `${b.cancelled ? 'CANCELLED: ' : ''}Beach booking ${b.ref}: ${b.persons} × ${b.slotLabel}, ${prettyDate(b.date)}`,
      text: lines.join('\n'),
      html: `<div style="font-family:system-ui,sans-serif;font-size:15px;line-height:1.6">${lines
        .map((l, i) => (i === 0 ? `<h2 style="margin:0 0 8px">${escapeHtml(l)}</h2>` : `<div>${escapeHtml(l)}</div>`))
        .join('')}</div>`,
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
      name: b.cancelled ? `CANCELLED · ${b.name}` : b.name,
      persons: b.persons,
      phone: b.phone,
      email: b.email ?? '',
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
      event: b.cancelled ? 'booking.cancelled' : 'booking.created',
      ref: b.ref,
      date: b.date,
      dateText: prettyDate(b.date),
      slot: b.slotLabel,
      persons: b.persons,
      name: b.name,
      phone: b.phone,
      email: b.email ?? '',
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

/** Guest confirmation / cancellation, in the guest's language, from your Gmail (App Password, not the real password). */
async function sendGuestEmail(b: BookingNotice) {
  const user = env('GMAIL_USER')
  const pass = env('GMAIL_APP_PASSWORD')
  if (!user || !pass || !b.email) return 'skipped'
  const ar = b.locale === 'ar'
  const origin = siteUrl.replace(/\/$/, '')
  const day = new Intl.DateTimeFormat(ar ? 'ar-EG' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(`${b.date}T00:00:00Z`)
  )
  const L = ar
    ? { hi: `أهلاً ${b.name}،`, ok: 'حجزك في بيتش فرشة اتأكد.', gone: 'حجزك في بيتش فرشة اتلغى. نتمنى نشوفك مرة تانية!', ref: 'كود الحجز', day: 'اليوم', time: 'الميعاد', persons: 'عدد الأشخاص', ticket: 'افتح تذكرتك', cancel: 'مش هتقدر تيجي؟ الغي الحجز', gate: 'ورّي التذكرة أو كود الحجز على الباب. رسوم الدخول بتتدفع على البيتش.', subject: b.cancelled ? `اتلغى حجزك ${b.ref}` : `تذكرة البيتش ${b.ref}` }
    : { hi: `Hi ${b.name},`, ok: 'Your Farsha beach booking is confirmed.', gone: 'Your Farsha beach booking has been cancelled. We hope to see you another time!', ref: 'Reference', day: 'Day', time: 'Time', persons: 'Persons', ticket: 'Open your ticket', cancel: 'Can’t make it? Cancel this booking', gate: 'Show the ticket or reference at the gate. The entrance fee is paid at the beach.', subject: b.cancelled ? `Booking ${b.ref} cancelled` : `Your Farsha beach ticket ${b.ref}` }
  const rows: [string, string][] = [[L.ref, b.ref], [L.day, day], [L.time, b.slotLabel], [L.persons, String(b.persons)]]
  const link = (path: string, label: string) => `<p style="margin:14px 0"><a href="${origin}${path}" style="color:#1f7f9a;font-weight:600">${escapeHtml(label)}</a></p>`
  const html = `<div dir="${ar ? 'rtl' : 'ltr'}" style="font-family:system-ui,sans-serif;font-size:15px;line-height:1.6;color:#2a1c14;max-width:520px">
    <p>${escapeHtml(L.hi)}</p><p><strong>${escapeHtml(b.cancelled ? L.gone : L.ok)}</strong></p>
    <table style="border-collapse:collapse;margin:12px 0">${rows
      .map(([k, v]) => `<tr><td style="padding:4px 16px 4px 0;color:#7a6a5c">${escapeHtml(k)}</td><td style="padding:4px 0;font-weight:600" dir="auto">${escapeHtml(v)}</td></tr>`)
      .join('')}</table>
    ${!b.cancelled && b.ticketPath ? link(b.ticketPath, L.ticket) : ''}
    ${!b.cancelled ? `<p style="color:#7a6a5c">${escapeHtml(L.gate)}</p>` : ''}
    ${!b.cancelled && b.cancelPath ? link(b.cancelPath, L.cancel) : ''}
    <p style="margin-top:24px">Farsha Mountain Lounge · Sharm El-Sheikh</p></div>`
  const text = [L.hi, b.cancelled ? L.gone : L.ok, ...rows.map(([k, v]) => `${k}: ${v}`), ...(!b.cancelled && b.ticketPath ? [`${L.ticket}: ${origin}${b.ticketPath}`] : []), ...(!b.cancelled && b.cancelPath ? [`${L.cancel}: ${origin}${b.cancelPath}`] : [])].join('\n')

  const transport = nodemailer.createTransport({ service: 'gmail', auth: { user, pass }, connectionTimeout: TIMEOUT_MS, greetingTimeout: TIMEOUT_MS, socketTimeout: TIMEOUT_MS })
  await transport.sendMail({ from: { name: 'Farsha Beach', address: user }, to: b.email, subject: L.subject, text, html })
  return 'sent'
}

/**
 * Guest confirmation on WhatsApp through Meta's WhatsApp Cloud API. Meta only lets a business start a chat
 * with an approved template, so this sends WHATSAPP_TEMPLATE (default "farsha_booking_confirmation") in the
 * guest's language ("en" or "ar" version of the same template). Body variables:
 * {{1}} name · {{2}} reference · {{3}} day · {{4}} time · {{5}} persons · {{6}} ticket link. New bookings only.
 */
async function sendGuestWhatsApp(b: BookingNotice) {
  const token = env('WHATSAPP_TOKEN')
  const phoneId = env('WHATSAPP_PHONE_NUMBER_ID')
  if (!token || !phoneId || b.cancelled) return 'skipped'
  const ar = b.locale === 'ar'
  const day = new Intl.DateTimeFormat(ar ? 'ar-EG' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(`${b.date}T00:00:00Z`))
  const ticket = b.ticketPath ? `${siteUrl.replace(/\/$/, '')}${b.ticketPath}` : siteUrl
  const values = [b.name, b.ref, day, b.slotLabel, String(b.persons), ticket]
  const res = await fetch(`https://graph.facebook.com/v21.0/${encodeURIComponent(phoneId)}/messages`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      to: b.phone.replace(/\D/g, ''),
      type: 'template',
      template: {
        name: env('WHATSAPP_TEMPLATE') ?? 'farsha_booking_confirmation',
        language: { code: ar ? 'ar' : 'en' },
        // Meta rejects newlines/tabs and long runs of spaces inside a variable.
        components: [{ type: 'body', parameters: values.map(text => ({ type: 'text', text: text.replace(/\s+/g, ' ').trim() })) }]
      }
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS)
  })
  await ok(res, 'WhatsApp Cloud API')
  return 'sent'
}

/** Runs every configured channel in parallel. Never throws. */
export async function notifyNewBooking(b: BookingNotice) {
  const channels = { email: sendEmail, whatsapp: sendWhatsApp, telegram: sendTelegram, sheet: appendSheet, webhook: sendWebhook, guest: sendGuestEmail, guestWhatsapp: sendGuestWhatsApp }
  const names = Object.keys(channels) as (keyof typeof channels)[]
  const results = await Promise.allSettled(names.map(n => channels[n](b)))
  const summary: Record<string, string> = {}
  results.forEach((r, i) => {
    summary[names[i]] = r.status === 'fulfilled' ? r.value : 'failed'
    if (r.status === 'rejected') console.error(`[booking] ${names[i]} notification failed:`, (r.reason as Error)?.message ?? r.reason)
  })
  return summary
}
