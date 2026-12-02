'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { SessionProvider, useSession } from 'next-auth/react'
import type { Locale } from '@/src/content/site'
import { localePath, t, ui } from '@/src/content/site'
import {
  SIGNED_IN_HINT,
  SignOutButton,
  setSignedInHint
} from '../auth/AuthButtons'

function LoginLink({ locale }: { locale: Locale }) {
  const pathname = usePathname()
  const loginPath = localePath(locale, '/login')
  const back =
    pathname && !/\/login\/?$/.test(pathname)
      ? `?callbackUrl=${encodeURIComponent(pathname)}`
      : ''
  return (
    <a
      href={`${loginPath}${back}`}
      className='text-sm underline-offset-4 opacity-80 hover:underline hover:opacity-100'
    >
      {t(ui.account, locale)}
    </a>
  )
}

function Inner({ locale }: { locale: Locale }) {
  const { data: session, status } = useSession()
  const signedOut = status === 'unauthenticated'
  useEffect(() => {
    if (signedOut) setSignedInHint(false)
  }, [signedOut])
  if (status === 'loading') return <span className='text-sm opacity-70'>…</span>
  if (session?.user) {
    return (
      <span className='flex flex-wrap items-center gap-3 text-sm'>
        <span className='font-semibold'>{session.user.name}</span>
        <SignOutButton
          locale={locale}
          className='underline underline-offset-4'
        />
      </span>
    )
  }
  return <LoginLink locale={locale} />
}

/**
 * "Guest sign-in" is a plain link to /login (or /ar/login). The session is only fetched when this
 * browser has started a Google sign-in before (a localStorage hint), so most guests never load it.
 */
export default function AccountPanel({ locale }: { locale: Locale }) {
  const [maybeSignedIn, setMaybeSignedIn] = useState(false)
  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reads browser-only storage after hydration
      if (localStorage.getItem(SIGNED_IN_HINT) === '1') setMaybeSignedIn(true)
    } catch {}
  }, [])
  if (!maybeSignedIn) return <LoginLink locale={locale} />
  return (
    <SessionProvider refetchOnWindowFocus={false}>
      <Inner locale={locale} />
    </SessionProvider>
  )
}
