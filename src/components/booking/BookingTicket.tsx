'use client'

import { useRef, useState } from 'react'
import toast from 'react-hot-toast'
import type { Locale } from '@/src/content/site'
import { booking as copy, t } from '@/src/content/site'
import { googleCalendarUrl, icsFile, type CalendarEvent } from '@/src/libs/booking/calendar'
import { bookingUrl } from '@/src/libs/metadata'

export type TicketData = {
  ref: string
  date: string
  start: string
  end: string
  /** Time slot name in the page's language */
  label: string
  persons: number
  name: string
  cancelled?: boolean
  /** Cancelled by staff (request declined), shows "Not confirmed" instead of "Cancelled". */
  declined?: boolean
  /** A request staff haven't confirmed yet. */
  pending?: boolean
}

const num = (n: number, locale: Locale) => new Intl.NumberFormat(locale === 'ar' ? 'ar-EG' : 'en-GB').format(n)
const dayFmt = (date: string, locale: Locale) =>
  new Intl.DateTimeFormat(locale === 'ar' ? 'ar-EG' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(`${date}T00:00:00Z`)
  )

function download(href: string, filename: string) {
  const a = document.createElement('a')
  a.href = href
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
}

/**
 * The guest's beach ticket (day, time, persons, reference) with "Save as image", "Add to calendar",
 * and links to reopen or cancel it. Used on the booking success screen and on /reservations/ticket.
 */
export default function BookingTicket({ data, locale, ticketUrl, cancelUrl }: { data: TicketData; locale: Locale; ticketUrl?: string; cancelUrl?: string }) {
  const card = useRef<HTMLDivElement>(null)
  const [saving, setSaving] = useState(false)
  // bookingUrl, not location: this also renders on the server, where there is no location.
  const abs = (path: string) => new URL(path, bookingUrl).href

  const event = (): CalendarEvent => ({
    ref: data.ref,
    date: data.date,
    start: data.start,
    end: data.end,
    persons: data.persons,
    title: `Farsha Beach · ${data.label}`,
    url: abs(ticketUrl ?? '/reservations')
  })

  async function saveImage() {
    if (!card.current) return
    setSaving(true)
    try {
      const { toPng } = await import('html-to-image')
      download(await toPng(card.current, { pixelRatio: 2, cacheBust: true }), `farsha-ticket-${data.ref}.png`)
    } catch {
      toast.error(t(copy.errServer, locale))
    } finally {
      setSaving(false)
    }
  }

  function saveIcs() {
    const url = URL.createObjectURL(new Blob([icsFile(event())], { type: 'text/calendar;charset=utf-8' }))
    download(url, `farsha-beach-${data.date}.ics`)
    setTimeout(() => URL.revokeObjectURL(url), 2000)
  }

  const copyLink = (path: string) =>
    navigator.clipboard
      ?.writeText(abs(path))
      .then(() => toast.success(t(copy.cancelCopied, locale)))
      .catch(() => undefined)

  const row = 'flex items-baseline justify-between gap-4 border-b border-dashed border-[#151d4a]/20 py-2.5 last:border-0'

  return (
    <div className='mx-auto w-full max-w-md'>
      <div ref={card} className='relative overflow-hidden rounded-md bg-bone text-[#151d4a] shadow-[0_18px_34px_-18px_rgb(0_0_0/0.65)]'>
        <div className='flex items-center justify-between bg-navy px-5 py-3 text-cream'>
          <span className='display text-2xl'>{t(copy.ticketTitle, locale)}</span>
          <span className='eyebrow opacity-80'>Farsha · Sharm</span>
        </div>

        <div className='px-5 pt-3 pb-4'>
          <div className={row}>
            <span className='eyebrow opacity-70'>{t(copy.ticketDay, locale)}</span>
            <span className='text-end text-lg font-semibold'>{dayFmt(data.date, locale)}</span>
          </div>
          <div className={row}>
            <span className='eyebrow opacity-70'>{t(copy.ticketTime, locale)}</span>
            <bdi className='text-end text-lg font-semibold'>{data.label}</bdi>
          </div>
          <div className={row}>
            <span className='eyebrow opacity-70'>{t(copy.persons, locale)}</span>
            <span className='text-lg font-semibold'>{num(data.persons, locale)}</span>
          </div>
          <div className={row}>
            <span className='eyebrow opacity-70'>{t(copy.ticketName, locale)}</span>
            <bdi className='truncate text-lg font-semibold'>{data.name}</bdi>
          </div>
        </div>

        {/* Perforation: the tear line between ticket and stub */}
        <div aria-hidden className='relative mx-5 border-t-2 border-dashed border-[#151d4a]/30' />

        <div className='px-5 pt-4 pb-5 text-center'>
          <p className='eyebrow opacity-70'>{t(copy.doneRef, locale)}</p>
          <p className='display mt-1 text-5xl tracking-wide' dir='ltr'>
            {data.ref}
          </p>
          {!data.pending && <p className='mt-2 text-sm opacity-80'>{t(copy.ticketGate, locale)}</p>}
        </div>

        {(data.cancelled || data.pending) && (
          <span
            className={`display pointer-events-none absolute inset-x-0 top-1/2 mx-auto w-fit -translate-y-1/2 -rotate-12 rounded border-4 px-4 py-1 text-4xl ${data.cancelled ? 'border-[#b42318] text-[#b42318]' : 'border-[#a8781e] bg-bone/80 text-[#a8781e]'}`}
          >
            {t(data.cancelled ? (data.declined ? copy.ticketDeclined : copy.ticketCancelled) : copy.ticketPending, locale)}
          </span>
        )}
      </div>

      {data.pending && !data.cancelled && <p className='mt-4 text-center font-semibold'>{t(copy.ticketPendingNote, locale)}</p>}

      {!data.cancelled && !data.pending && (
        <div className='mt-5 flex flex-wrap justify-center gap-2.5'>
          <button type='button' onClick={saveImage} disabled={saving} className='btn bg-navy text-cream disabled:opacity-60'>
            {t(copy.saveImage, locale)}
          </button>
          <a href={googleCalendarUrl(event())} target='_blank' rel='noreferrer' className='btn btn-ghost'>
            {t(copy.addGoogle, locale)}
          </a>
          <button type='button' onClick={saveIcs} className='btn btn-ghost'>
            {t(copy.addIcs, locale)}
          </button>
        </div>
      )}

      {(ticketUrl || cancelUrl) && !data.cancelled && (
        <p className='mt-5 text-center text-sm leading-relaxed'>
          {ticketUrl && (
            <button type='button' onClick={() => copyLink(ticketUrl)} className='font-semibold underline decoration-2 underline-offset-4'>
              {t(copy.ticketLinkCopy, locale)}
            </button>
          )}
          {ticketUrl && cancelUrl && <span className='mx-2 opacity-50'>·</span>}
          {cancelUrl && (
            <a href={cancelUrl} className='font-semibold underline decoration-2 underline-offset-4'>
              {t(copy.cancelLink, locale)}
            </a>
          )}
          <span className='mt-1 block opacity-75'>{t(copy.cancelSave, locale)}</span>
        </p>
      )}
    </div>
  )
}
