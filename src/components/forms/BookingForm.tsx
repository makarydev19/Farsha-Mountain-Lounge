'use client'

import { SignOutButton } from '@/src/components/auth/AuthButtons'
import { useEffect, useId, useMemo, useRef, useState } from 'react'
import toast from 'react-hot-toast'
import type { L, Locale } from '@/src/content/site'
import { booking as copy, links, reservations, t } from '@/src/content/site'
import { bookingLinkPath } from '@/src/libs/booking/calendar'
import BookingTicket, { type TicketData } from '../booking/BookingTicket'
import type { AvailabilityPayload, DayAvailability, FieldError, SlotAvailability } from '@/src/libs/booking/logic'
import { normalizeInstagram, normalizePhone } from '@/src/libs/booking/logic'
import { cn } from '@/src/libs/utils'
import { ArrowIcon, InstagramIcon, PhoneIcon, UsersIcon } from '../ui/Icons'

type Field = 'name' | 'phone' | 'email' | 'instagram' | 'note' | 'date' | 'slotKey' | 'persons'
type Avail = { status: 'loading' } | { status: 'offline' } | { status: 'ready'; data: AvailabilityPayload }
type Done = { ticket: TicketData; ticketUrl?: string; cancelUrl?: string; emailed?: string; declined?: string }

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const fill = (s: L, locale: Locale, vars: Record<string, string | number>) =>
  Object.entries(vars).reduce((out, [k, v]) => out.replace(`{${k}}`, String(v)), t(s, locale))
const num = (n: number, locale: Locale) => new Intl.NumberFormat(locale === 'ar' ? 'ar-EG' : 'en-GB').format(n)
const dayFmt = (date: string, locale: Locale, opts: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(locale === 'ar' ? 'ar-EG' : 'en-GB', { ...opts, timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`))
const slotName = (s: SlotAvailability, locale: Locale) => (locale === 'ar' ? s.labelAr : s.labelEn)
/** "·" reads like the Arabic zero "٠" next to Arabic digits, so Arabic uses a comma. */
const separator = (locale: Locale) => (locale === 'ar' ? '، ' : ' · ')

/** Contact links shown in the fallback and next to the form. */
export function OtherWays({ locale, whatsapp, className }: { locale: Locale; whatsapp?: string | null; className?: string }) {
  return (
    <div className={cn('flex flex-wrap gap-3', className)}>
      <a href={links.instagram} target='_blank' rel='noreferrer' className='btn btn-accent'>
        <InstagramIcon width={20} height={20} /> {t(reservations.bookIg, locale)}
      </a>
      {whatsapp && (
        <a href={`https://wa.me/${whatsapp.replace(/\D/g, '')}`} target='_blank' rel='noreferrer' className='btn btn-ghost'>
          <PhoneIcon width={20} height={20} /> {t(reservations.bookWa, locale)}
        </a>
      )}
    </div>
  )
}

type SessionUser = { name?: string | null; email?: string | null }

/**
 * Beach booking form. No login and no payment; a guest who happens to be signed in (next-auth Google)
 * gets name and email prefilled. The session is read quietly with one fetch (no SessionProvider), so a
 * site without next-auth configured shows no auth errors. Availability (counts and closed flags only)
 * comes from /api/booking/availability.
 */
export default function BookingForm({ locale, whatsapp }: { locale: Locale; whatsapp?: string | null }) {
  const uid = useId()
  const sep = separator(locale)
  const [sessionUser, setSessionUser] = useState<SessionUser | null>(null)
  const session = sessionUser ? { user: sessionUser } : null
  const [avail, setAvail] = useState<Avail>({ status: 'loading' })
  const [reload, setReload] = useState(0)
  // `undefined` = untouched, so the session prefill and smart defaults can show through.
  const [values, setValues] = useState<Partial<Record<Field, string>>>({})
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({})
  const [sending, setSending] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)
  const [done, setDone] = useState<Done | null>(null)
  const mountedAt = useRef(0)
  const honeypot = useRef<HTMLInputElement>(null)
  const dayRow = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!mountedAt.current) mountedAt.current = performance.now()
  }, [])

  useEffect(() => {
    const ctrl = new AbortController()
    fetch('/api/booking/availability', { cache: 'no-store', signal: ctrl.signal })
      .then(async res => (res.ok ? setAvail({ status: 'ready', data: (await res.json()) as AvailabilityPayload }) : setAvail({ status: 'offline' })))
      .catch(err => {
        if ((err as Error).name !== 'AbortError') setAvail({ status: 'offline' })
      })
    return () => ctrl.abort()
  }, [reload])

  // Prefill only: read the next-auth session once the form is usable; any failure is ignored.
  const ready = avail.status === 'ready'
  useEffect(() => {
    if (!ready) return
    const ctrl = new AbortController()
    fetch('/api/auth/session', { signal: ctrl.signal })
      .then(res => (res.ok ? res.json() : null))
      .then((s: { user?: SessionUser } | null) => setSessionUser(s?.user?.name || s?.user?.email ? s.user : null))
      .catch(() => undefined)
    return () => ctrl.abort()
  }, [ready])

  const data = avail.status === 'ready' ? avail.data : null
  const days = useMemo(() => data?.days ?? [], [data])
  const firstOpen = days.find(d => d.open)?.date
  const date = values.date ?? firstOpen ?? ''
  const day: DayAvailability | undefined = days.find(d => d.date === date)
  const slotKey = day?.slots.some(s => s.key === values.slotKey && s.open) ? (values.slotKey as string) : ''
  const slot = day?.slots.find(s => s.key === slotKey)
  const maxPersons = data?.maxPersons ?? 10
  const persons = Number(values.persons ?? 2)
  // Email-code sign-ins have no real name: use the part of the email before "@" (makary194@gmail.com → makary194).
  const sessionName = (session?.user?.name || session?.user?.email || '').split('@')[0]
  const name = values.name ?? sessionName
  const email = values.email ?? session?.user?.email ?? ''
  const phone = values.phone ?? ''
  const instagram = values.instagram ?? ''
  const note = values.note ?? ''

  const label: Record<Field, string> = {
    name: t(copy.name, locale),
    phone: t(copy.phone, locale),
    email: t(copy.email, locale),
    instagram: t(copy.instagram, locale),
    note: t(copy.note, locale),
    date: t(copy.stepDay, locale),
    slotKey: t(copy.stepTime, locale),
    persons: t(copy.persons, locale)
  }

  const lower = (s: string) => (locale === 'en' ? s.charAt(0).toLowerCase() + s.slice(1) : s)
  const validate = (f: Field, v: string): string => {
    switch (f) {
      case 'name':
        return v.trim().length >= 2 ? '' : v.trim() ? t(copy.errName, locale) : fill(copy.errRequired, locale, { field: lower(label.name) })
      case 'phone':
        return !v.trim() ? fill(copy.errRequired, locale, { field: lower(label.phone) }) : normalizePhone(v) ? '' : t(copy.errPhone, locale)
      case 'email':
        return !v.trim() ? fill(copy.errRequired, locale, { field: lower(label.email) }) : EMAIL.test(v.trim()) ? '' : t(copy.errEmail, locale)
      case 'instagram':
        return !v.trim() ? fill(copy.errRequired, locale, { field: lower(label.instagram) }) : normalizeInstagram(v) ? '' : t(copy.errInstagram, locale)
      case 'note':
        return v.length > 500 ? t(copy.errNote, locale) : ''
      case 'date':
        return v ? '' : t(copy.errDate, locale)
      case 'slotKey':
        return v ? '' : t(copy.errSlot, locale)
      case 'persons': {
        const n = Number(v)
        return Number.isInteger(n) && n >= 1 && n <= maxPersons ? '' : fill(copy.errPersons, locale, { n: num(maxPersons, locale) })
      }
    }
  }
  const current: Record<Field, string> = { name, phone, email, instagram, note, date, slotKey, persons: String(persons) }

  const set = (f: Field, v: string) => {
    setValues(prev => ({ ...prev, [f]: v }))
    setServerError(null)
    if (errors[f] && !validate(f, v)) setErrors(prev => ({ ...prev, [f]: '' }))
  }
  const blur = (f: Field) => setErrors(prev => ({ ...prev, [f]: validate(f, current[f]) }))

  const scrollDays = (dir: 1 | -1) => {
    const el = dayRow.current
    if (!el) return
    const rtl = getComputedStyle(el).direction === 'rtl'
    el.scrollBy({ left: dir * (rtl ? -1 : 1) * el.clientWidth * 0.8, behavior: 'smooth' })
  }

  const serverMessage = (code: string, extra: { remaining?: number; maxPersons?: number }) => {
    switch (code) {
      case 'full':
        return extra.remaining ? fill(copy.errFullSome, locale, { n: num(extra.remaining, locale) }) : t(copy.errFull, locale)
      case 'closed':
      case 'out_of_range':
        return t(copy.errClosed, locale)
      case 'started':
        return t(copy.errStarted, locale)
      case 'duplicate':
        return t(copy.errDuplicate, locale)
      case 'too_fast':
        return t(copy.errTooFast, locale)
      case 'rate_limited':
        return t(copy.errRate, locale)
      case 'limit_reached':
        return t(copy.errLimit, locale)
      case 'too_many':
        return fill(copy.errPersons, locale, { n: num(extra.maxPersons ?? maxPersons, locale) })
      default:
        return t(copy.errServer, locale)
    }
  }

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const order: Field[] = ['date', 'slotKey', 'persons', 'name', 'phone', 'email', 'instagram', 'note']
    const next = Object.fromEntries(order.map(f => [f, validate(f, current[f])])) as Record<Field, string>
    setErrors(next)
    const firstBad = order.find(f => next[f])
    if (firstBad) {
      document.getElementById(`${uid}-${firstBad}`)?.focus()
      return
    }
    setSending(true)
    setServerError(null)
    try {
      const res = await fetch('/api/booking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          phone,
          email,
          instagram,
          note,
          date,
          slotKey,
          persons,
          locale,
          userEmail: session?.user?.email ?? undefined,
          website: honeypot.current?.value ?? '',
          elapsedMs: Math.round(e.timeStamp - mountedAt.current)
        })
      })
      const body = await res.json().catch(() => ({}))
      if (res.ok && body.ok && body.declined) {
        setDone({ ticket: {} as TicketData, declined: String(body.declined) })
        return
      }
      if (res.ok && body.ok) {
        const link = (kind: 'ticket' | 'cancel') => (body.cancel ? bookingLinkPath(locale, kind, body.cancel.id, body.cancel.token) : undefined)
        setDone({
          ticket: { ref: body.booking.ref, date, start: slot?.start ?? '', end: slot?.end ?? '', label: slot ? slotName(slot, locale) : '', persons, name: name.trim(), pending: true },
          ticketUrl: link('ticket'),
          cancelUrl: link('cancel'),
          emailed: body.emailed ? email.trim() : undefined
        })
        setValues(prev => ({ name: prev.name, phone: prev.phone, email: prev.email, instagram: prev.instagram }))
        setReload(r => r + 1)
        toast.success(t(copy.doneTitle, locale))
        return
      }
      if (body.error === 'invalid' && body.fields) {
        const generic: Record<Field, L> = {
          name: copy.errName,
          phone: copy.errPhone,
          email: copy.errEmail,
          instagram: copy.errInstagram,
          note: copy.errNote,
          date: copy.errDate,
          slotKey: copy.errSlot,
          persons: copy.errPersons
        }
        const fieldErrors: Partial<Record<Field, string>> = {}
        for (const [f, code] of Object.entries(body.fields as Record<Field, FieldError>) as [Field, FieldError][]) {
          fieldErrors[f] =
            code === 'required' ? fill(copy.errRequired, locale, { field: lower(label[f]) }) : fill(generic[f], locale, { n: num(maxPersons, locale) })
        }
        setErrors(fieldErrors)
        return
      }
      if (body.error === 'not_configured') {
        setAvail({ status: 'offline' })
        return
      }
      const msg = serverMessage(String(body.error ?? 'server'), body)
      setServerError(msg)
      toast.error(msg)
      if (['full', 'closed', 'started', 'out_of_range'].includes(body.error)) setReload(r => r + 1)
    } catch {
      setServerError(t(copy.errServer, locale))
      toast.error(t(copy.errServer, locale))
    } finally {
      setSending(false)
    }
  }

  /* ── States ─────────────────────────────────────────────────────────────── */

  if (avail.status === 'offline') {
    return (
      <div className='relative rounded-md bg-bone px-5 pt-8 pb-8 text-[#151d4a] shadow-[0_18px_34px_-18px_rgb(0_0_0/0.65)] sm:px-8'>
        <h2 className='display text-4xl sm:text-5xl'>{t(copy.offlineTitle, locale)}</h2>
        <p className='mt-4 max-w-xl text-lg leading-relaxed'>{t(copy.offlineBody, locale)}</p>
        <OtherWays locale={locale} whatsapp={whatsapp} className='mt-6 text-[#151d4a] [&_.btn-accent]:bg-[#23306b] [&_.btn-accent]:text-white' />
      </div>
    )
  }

  if (done?.declined) {
    return (
      <div className='relative rounded-md bg-bone px-5 pt-8 pb-8 text-[#151d4a] shadow-[0_18px_34px_-18px_rgb(0_0_0/0.65)] sm:px-8' role='status'>
        <p className='mt-2 max-w-xl text-lg leading-relaxed whitespace-pre-wrap' dir='auto'>{done.declined}</p>
        <OtherWays locale={locale} whatsapp={whatsapp} className='mt-6 text-[#151d4a] [&_.btn-accent]:bg-[#23306b] [&_.btn-accent]:text-white' />
      </div>
    )
  }

  if (done) {
    return (
      <div className='text-center' role='status'>
        <p className='hand text-4xl text-[#23306b]'>{t(copy.doneTitle, locale)}</p>
        <p className='mx-auto mt-2 mb-6 max-w-md leading-relaxed'>{t(copy.doneBody, locale)}</p>
        <BookingTicket data={done.ticket} locale={locale} ticketUrl={done.ticketUrl} cancelUrl={done.cancelUrl} />
        {done.emailed && <p className='mx-auto mt-4 max-w-md text-sm leading-relaxed'>{fill(copy.ticketEmailed, locale, { email: done.emailed })}</p>}
        <p className='mx-auto mt-3 max-w-md text-sm leading-relaxed opacity-80'>{t(copy.doneChange, locale)}</p>
        <button type='button' onClick={() => setDone(null)} className='btn mt-7 bg-navy text-cream'>
          {t(copy.bookAnother, locale)}
        </button>
      </div>
    )
  }

  const err = (f: Field) =>
    errors[f] ? (
      <p id={`${uid}-${f}-err`} className='mt-1.5 text-sm font-medium text-[#b42318]'>
        {errors[f]}
      </p>
    ) : null
  const aria = (f: Field) => ({ 'aria-invalid': Boolean(errors[f]), 'aria-describedby': errors[f] ? `${uid}-${f}-err` : undefined })

  return (
    <form
      onSubmit={submit}
      noValidate
      aria-busy={avail.status === 'loading'}
      className='relative rounded-md bg-bone px-4 pt-7 pb-7 text-[#151d4a] shadow-[0_18px_34px_-18px_rgb(0_0_0/0.65)] sm:px-8 sm:pt-9'
    >
      <h2 className='display text-4xl sm:text-5xl'>{t(copy.formTitle, locale)}</h2>
      <p className='mt-2 text-[0.98rem] opacity-80'>{t(copy.free, locale)}</p>

      {/* Honeypot: hidden from people and screen readers; bots fill it in. */}
      <div aria-hidden='true' className='absolute -start-[9999px] top-0 h-px w-px overflow-hidden'>
        <label>
          Website
          <input ref={honeypot} type='text' name='website' tabIndex={-1} autoComplete='off' defaultValue='' />
        </label>
      </div>

      {/* 1. Day */}
      <div className='mt-8 min-w-0'>
        <div className='flex items-center justify-between gap-3'>
          <h3 id={`${uid}-date`} tabIndex={-1} className='display text-2xl'>
            {t(copy.stepDay, locale)}
          </h3>
          <div className='hidden gap-2 sm:flex'>
            <button type='button' onClick={() => scrollDays(-1)} aria-label={t(copy.prevDays, locale)} className='flex size-10 items-center justify-center rounded-full border-2 border-[#151d4a]/25 hover:bg-[#151d4a]/5'>
              <ArrowIcon width={18} height={18} className='-scale-x-100 rtl:scale-x-100' />
            </button>
            <button type='button' onClick={() => scrollDays(1)} aria-label={t(copy.nextDays, locale)} className='flex size-10 items-center justify-center rounded-full border-2 border-[#151d4a]/25 hover:bg-[#151d4a]/5'>
              <ArrowIcon width={18} height={18} className='rtl:-scale-x-100' />
            </button>
          </div>
        </div>
        <div ref={dayRow} className='snap-row -mx-4 mt-3 flex gap-2.5 overflow-x-auto px-4 pt-1 pb-3 sm:-mx-8 sm:px-8' role='radiogroup' aria-labelledby={`${uid}-date`}>
          {avail.status === 'loading'
            ? Array.from({ length: 7 }, (_, i) => <span key={i} className='h-[6.6rem] w-[4.6rem] shrink-0 animate-pulse rounded-md bg-[#151d4a]/10' />)
            : days.map(d => {
                const selected = d.date === date
                const status = d.reason ? t(copy.closedDay, locale) : d.open ? t(copy.openDay, locale) : t(copy.fullDay, locale)
                return (
                  <button
                    key={d.date}
                    type='button'
                    role='radio'
                    aria-checked={selected}
                    disabled={!d.open}
                    onClick={() => set('date', d.date)}
                    aria-label={`${dayFmt(d.date, locale, { weekday: 'long', day: 'numeric', month: 'long' })}: ${status}`}
                    className={cn(
                      'flex w-[4.6rem] shrink-0 flex-col items-center rounded-md border-2 px-1 pt-2 pb-1.5 transition-transform',
                      selected
                        ? 'plaque -rotate-2 border-transparent'
                        : d.open
                          ? 'border-[#151d4a]/20 bg-white/60 hover:-translate-y-0.5'
                          : 'cursor-not-allowed border-dashed border-[#151d4a]/20 opacity-55'
                    )}
                  >
                    <span className='text-[0.72rem] font-semibold tracking-wider uppercase opacity-80'>{dayFmt(d.date, locale, { weekday: 'short' })}</span>
                    <span className={cn('display text-[2rem] leading-none', !d.open && 'line-through decoration-2')}>{dayFmt(d.date, locale, { day: 'numeric' })}</span>
                    <span className='text-[0.72rem] font-medium opacity-80'>{dayFmt(d.date, locale, { month: 'short' })}</span>
                    <span className={cn('mt-1 text-[0.66rem] font-semibold', selected ? 'text-amber' : d.open ? 'text-[#23306b]' : 'text-[#b42318]')}>{status}</span>
                  </button>
                )
              })}
        </div>
        {err('date')}
      </div>

      {/* 2. Time */}
      <fieldset className='mt-6 min-w-0'>
        <legend id={`${uid}-slotKey`} tabIndex={-1} className='display text-2xl'>
          {t(copy.stepTime, locale)}
        </legend>
        {avail.status === 'loading' ? (
          <p className='mt-3 text-sm opacity-70'>{t(copy.loading, locale)}</p>
        ) : !day ? (
          <p className='mt-3 text-sm opacity-80'>{t(copy.pickDayFirst, locale)}</p>
        ) : day.reason ? (
          <p className='mt-3 text-sm font-medium text-[#b42318]'>{t(copy.dayClosedNote, locale)}</p>
        ) : (
          <div className='mt-3 grid gap-3 sm:grid-cols-3' role='radiogroup' aria-labelledby={`${uid}-slotKey`}>
            {day.slots.map((s, i) => {
              const selected = s.key === slotKey
              const info = s.open
                ? s.remaining === 1
                  ? t(copy.oneSpotLeft, locale)
                  : fill(copy.spotsLeft, locale, { n: num(s.remaining, locale) })
                : s.reason === 'started'
                  ? t(copy.slotStarted, locale)
                  : s.reason === 'closed'
                    ? t(copy.slotClosed, locale)
                    : t(copy.slotFull, locale)
              return (
                <button
                  key={s.key}
                  type='button'
                  role='radio'
                  aria-checked={selected}
                  disabled={!s.open}
                  onClick={() => set('slotKey', s.key)}
                  style={{ rotate: `${[-0.8, 0.6, -0.4][i % 3]}deg` }}
                  className={cn(
                    'plank plank-navy flex min-h-[4.6rem] flex-col items-start justify-center px-4 py-3 text-start transition-transform',
                    selected && 'plank-gold ring-4 ring-[#b48a4a]/45',
                    s.open ? 'hover:-translate-y-0.5' : 'cursor-not-allowed opacity-45 grayscale'
                  )}
                >
                  <span className='display text-2xl leading-tight' dir={locale === 'ar' ? 'rtl' : 'ltr'}>
                    {slotName(s, locale)}
                  </span>
                  <span className={cn('mt-0.5 text-sm font-medium', selected ? 'opacity-85' : 'text-cream/85')}>{info}</span>
                </button>
              )
            })}
          </div>
        )}
        {err('slotKey')}
      </fieldset>

      {/* 3. Who */}
      <fieldset className='mt-7 min-w-0'>
        <legend className='display text-2xl'>{t(copy.stepWho, locale)}</legend>
        {session && (
          <p className='mt-2 text-sm opacity-80'>
            {fill(copy.signedIn, locale, { name: sessionName })}{' '}
            <SignOutButton locale={locale} className='font-semibold underline underline-offset-4' />
          </p>
        )}
        <div className='mt-3 grid gap-5 sm:grid-cols-2'>
          <div className='sm:col-span-2'>
            <span id={`${uid}-persons-label`} className='mb-1.5 block font-semibold'>
              {t(copy.persons, locale)}
            </span>
            <div className='flex items-center gap-3' role='group' aria-labelledby={`${uid}-persons-label`}>
              <button
                type='button'
                onClick={() => set('persons', String(Math.max(1, persons - 1)))}
                disabled={persons <= 1}
                aria-label={t(copy.fewer, locale)}
                className='display flex size-12 items-center justify-center rounded-full bg-navy text-3xl text-cream disabled:opacity-40'
              >
                −
              </button>
              <output id={`${uid}-persons`} aria-live='polite' aria-labelledby={`${uid}-persons-label`} className='display w-14 text-center text-4xl'>
                {num(persons, locale)}
              </output>
              <button
                type='button'
                onClick={() => set('persons', String(Math.min(maxPersons, persons + 1)))}
                disabled={persons >= maxPersons}
                aria-label={t(copy.more, locale)}
                className='display flex size-12 items-center justify-center rounded-full bg-navy text-3xl text-cream disabled:opacity-40'
              >
                +
              </button>
              <span className='text-sm opacity-75'>{fill(copy.maxPersonsHint, locale, { n: num(maxPersons, locale) })}</span>
            </div>
            {err('persons')}
          </div>

          <div>
            <label htmlFor={`${uid}-name`} className='mb-1.5 block font-semibold'>
              {label.name}
            </label>
            <input id={`${uid}-name`} type='text' autoComplete='name' maxLength={80} value={name} onChange={e => set('name', e.target.value)} onBlur={() => blur('name')} {...aria('name')} className='field' />
            {err('name')}
          </div>
          <div>
            <label htmlFor={`${uid}-phone`} className='mb-1.5 block font-semibold'>
              {label.phone}
            </label>
            <input
              id={`${uid}-phone`}
              type='tel'
              inputMode='tel'
              autoComplete='tel'
              dir='ltr'
              maxLength={24}
              placeholder='+20 10 1234 5678'
              value={phone}
              onChange={e => set('phone', e.target.value)}
              onBlur={() => blur('phone')}
              {...aria('phone')}
              className='field text-start rtl:text-end'
            />
            {errors.phone ? err('phone') : <p className='mt-1.5 text-sm opacity-70'>{t(copy.phoneHint, locale)}</p>}
          </div>
          <div className='sm:col-span-2'>
            <label htmlFor={`${uid}-email`} className='mb-1.5 block font-semibold'>
              {label.email}
            </label>
            <input id={`${uid}-email`} type='email' autoComplete='email' dir='ltr' maxLength={120} placeholder='name@example.com' value={email} onChange={e => set('email', e.target.value)} onBlur={() => blur('email')} {...aria('email')} className='field rtl:text-end' />
            {errors.email ? err('email') : <p className='mt-1.5 text-sm opacity-70'>{t(copy.emailHint, locale)}</p>}
          </div>
          <div className='sm:col-span-2'>
            <label htmlFor={`${uid}-instagram`} className='mb-1.5 block font-semibold'>
              {label.instagram}
            </label>
            <input
              id={`${uid}-instagram`}
              type='text'
              inputMode='url'
              autoCapitalize='none'
              autoCorrect='off'
              spellCheck={false}
              dir='ltr'
              maxLength={120}
              placeholder='@yourname'
              value={instagram}
              onChange={e => set('instagram', e.target.value)}
              onBlur={() => blur('instagram')}
              {...aria('instagram')}
              className='field rtl:text-end'
            />
            {errors.instagram ? err('instagram') : <p className='mt-1.5 text-sm opacity-70'>{t(copy.instagramHint, locale)}</p>}
          </div>
          <div className='sm:col-span-2'>
            <label htmlFor={`${uid}-note`} className='mb-1.5 block font-semibold'>
              {label.note}
            </label>
            <textarea id={`${uid}-note`} rows={3} maxLength={500} placeholder={t(copy.notePlaceholder, locale)} value={note} onChange={e => set('note', e.target.value)} onBlur={() => blur('note')} {...aria('note')} className='field min-h-24 resize-y' />
            {err('note')}
          </div>
        </div>
      </fieldset>

      {/* Summary + submit */}
      <div className='mt-7 border-t-2 border-dashed border-[#151d4a]/20 pt-5'>
        {day && slot && (
          <p className='mb-4 text-[1.05rem]'>
            <span className='eyebrow me-2 opacity-70'>{t(copy.summary, locale)}</span>
            <strong>
              <bdi>{dayFmt(day.date, locale, { weekday: 'long', day: 'numeric', month: 'long' })}</bdi>{sep}<bdi>{slotName(slot, locale)}</bdi>
              {sep}
              <bdi>{num(persons, locale)}</bdi> <UsersIcon width={18} height={18} className='inline align-[-3px]' />
            </strong>
          </p>
        )}
        {serverError && (
          <p role='alert' className='mb-4 rounded-md border-2 border-[#b42318]/40 bg-[#b42318]/8 px-4 py-3 text-[0.98rem] font-medium text-[#151d4a]'>
            {serverError}
          </p>
        )}
        <button type='submit' disabled={sending || avail.status === 'loading'} className='btn w-full bg-navy text-cream disabled:opacity-60'>
          {sending ? t(copy.sending, locale) : t(copy.submit, locale)}
        </button>
      </div>
    </form>
  )
}
