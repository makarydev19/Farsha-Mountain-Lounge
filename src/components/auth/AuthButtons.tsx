'use client'

import { useEffect, useState } from 'react'
import { signIn, signOut } from 'next-auth/react'
import type { Locale } from '@/src/content/site'
import { login, t, ui } from '@/src/content/site'
import { cn } from '@/src/libs/utils'

/** Set when a guest starts Google sign-in, so AccountPanel knows it is worth loading the session. */
export const SIGNED_IN_HINT = 'farsha-signed-in'

export const setSignedInHint = (on: boolean) => {
  try {
    if (on) localStorage.setItem(SIGNED_IN_HINT, '1')
    else localStorage.removeItem(SIGNED_IN_HINT)
  } catch {}
}

/** Google's four-colour "G" (brand guidance: keep it on a white tile). */
function GoogleMark() {
  return (
    <span
      aria-hidden
      className='grid size-8 shrink-0 place-items-center rounded-full bg-white shadow-[0_1px_2px_rgb(0_0_0/0.25)]'
    >
      <svg width='18' height='18' viewBox='0 0 48 48'>
        <path
          fill='#EA4335'
          d='M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.7 13.3l7.9 6.1C12.5 13.6 17.8 9.5 24 9.5Z'
        />
        <path
          fill='#4285F4'
          d='M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.8c4.3-4 6.9-9.9 6.9-17.2Z'
        />
        <path
          fill='#FBBC05'
          d='M10.5 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.1C1 16.6 0 20.2 0 24s1 7.4 2.7 10.7l7.8-6.1Z'
        />
        <path
          fill='#34A853'
          d='M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.8c-2.1 1.4-4.8 2.3-8.5 2.3-6.2 0-11.5-4.2-13.4-9.9l-7.9 6.1C6.6 42.6 14.6 48 24 48Z'
        />
      </svg>
    </span>
  )
}

export function GoogleSignInButton({
  locale,
  callbackPath,
  enabled,
  describedBy
}: {
  locale: Locale
  callbackPath: string
  enabled: boolean
  describedBy?: string
}) {
  const [pending, setPending] = useState(false)
  useEffect(() => {
    // Coming back from Google via the back button restores this page from bfcache: re-enable it.
    const reset = (e: PageTransitionEvent) => e.persisted && setPending(false)
    window.addEventListener('pageshow', reset)
    return () => window.removeEventListener('pageshow', reset)
  }, [])
  return (
    <button
      type='button'
      className={cn(
        'btn w-full !justify-start gap-4 !ps-2',
        enabled ? 'btn-accent' : 'login-google-off cursor-not-allowed'
      )}
      disabled={!enabled || pending}
      aria-disabled={!enabled || undefined}
      aria-describedby={describedBy}
      aria-busy={pending || undefined}
      onClick={() => {
        setPending(true)
        setSignedInHint(true)
        signIn('google', { callbackUrl: callbackPath }).catch(() =>
          setPending(false)
        )
      }}
    >
      <GoogleMark />
      <span className='flex-1 text-center'>
        {t(pending ? login.redirecting : ui.signIn, locale)}
      </span>
    </button>
  )
}

/** Rendered with the signed-in card: lets AccountPanel show the name even for older sessions. */
export function SignedInHint() {
  useEffect(() => setSignedInHint(true), [])
  return null
}

export function SignOutButton({
  locale,
  className
}: {
  locale: Locale
  className?: string
}) {
  return (
    <button
      type='button'
      className={className}
      onClick={() => {
        setSignedInHint(false)
        signOut({ callbackUrl: locale === 'ar' ? '/ar' : '/' })
      }}
    >
      {t(ui.signOut, locale)}
    </button>
  )
}

/** Email sign-in: we email a 6-digit code, the guest types it in. */
export function EmailCodeForm({ locale, callbackPath, enabled }: { locale: Locale; callbackPath: string; enabled: boolean }) {
  const T = login.code
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [step, setStep] = useState<'email' | 'code'>('email')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function sendCode() {
    setBusy(true)
    setError(null)
    try {
      const res = await fetch('/api/login-code', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }) })
      const body = await res.json().catch(() => ({}))
      if (body.ok) setStep('code')
      else setError(t(body.error === 'wait' ? T.wait : body.error === 'bad_email' ? T.badEmail : T.failed, locale))
    } catch {
      setError(t(T.failed, locale))
    }
    setBusy(false)
  }

  async function check() {
    setBusy(true)
    setError(null)
    const res = await signIn('email-code', { email, code, redirect: false }).catch(() => null)
    if (res?.ok && !res.error) {
      setSignedInHint(true)
      window.location.href = callbackPath
      return
    }
    setError(t(T.wrong, locale))
    setBusy(false)
  }

  if (!enabled) return <p className='text-[0.95rem] leading-snug opacity-85'>{t(T.off, locale)}</p>
  return (
    <form
      onSubmit={e => {
        e.preventDefault()
        if (step === 'email') sendCode()
        else check()
      }}
    >
      {step === 'email' ? (
        <>
          <label htmlFor='login-email' className='mb-1.5 block font-semibold'>{t(T.emailLabel, locale)}</label>
          <input id='login-email' type='email' required autoComplete='email' value={email} onChange={e => setEmail(e.target.value)} className='field' dir='ltr' />
        </>
      ) : (
        <>
          <label htmlFor='login-code' className='mb-1.5 block font-semibold'>{t(T.codeLabel, locale)}</label>
          <p className='mb-2 text-[0.92rem] opacity-80'>
            {t(T.sentTo, locale)} <bdi className='font-semibold'>{email}</bdi>
          </p>
          <input
            id='login-code'
            inputMode='numeric'
            autoComplete='one-time-code'
            pattern='\d{6}'
            maxLength={6}
            required
            value={code}
            onChange={e => setCode(e.target.value.replace(/\D/g, ''))}
            className='field text-center text-2xl tracking-[0.4em]'
            dir='ltr'
          />
        </>
      )}
      {error && <p className='mt-2 text-sm font-medium' role='alert'>{error}</p>}
      <button type='submit' disabled={busy} aria-busy={busy || undefined} className='btn btn-accent mt-4 w-full disabled:opacity-60'>
        {t(busy ? T.busy : step === 'email' ? T.send : T.verify, locale)}
      </button>
      {step === 'code' && (
        <button
          type='button'
          className='mt-3 w-full text-center text-[0.92rem] underline underline-offset-4'
          onClick={() => {
            setStep('email')
            setCode('')
            setError(null)
          }}
        >
          {t(T.again, locale)}
        </button>
      )}
    </form>
  )
}
