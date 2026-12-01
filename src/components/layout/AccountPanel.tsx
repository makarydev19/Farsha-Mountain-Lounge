'use client'

import { useState } from 'react'
import { SessionProvider, signIn, signOut, useSession } from 'next-auth/react'
import type { Locale } from '@/src/content/site'
import { t, ui } from '@/src/content/site'

function Inner({ locale }: { locale: Locale }) {
  const { data: session, status } = useSession()
  if (status === 'loading') return <span className='text-sm opacity-70'>…</span>
  if (session?.user) {
    return (
      <span className='flex flex-wrap items-center gap-3 text-sm'>
        <span className='font-semibold'>{session.user.name}</span>
        <button type='button' className='underline underline-offset-4' onClick={() => signOut({ callbackUrl: '/' })}>
          {t(ui.signOut, locale)}
        </button>
      </span>
    )
  }
  return (
    <button
      type='button'
      className='text-sm underline underline-offset-4'
      onClick={() => signIn('google', { callbackUrl: locale === 'ar' ? '/ar' : '/' })}
    >
      {t(ui.signIn, locale)}
    </button>
  )
}

/**
 * Keeps the existing Google sign-in (next-auth + Sanity adapter) without fetching the session
 * on every page view: the SessionProvider mounts only after the guest opens this panel.
 */
export default function AccountPanel({ locale }: { locale: Locale }) {
  const [open, setOpen] = useState(false)
  if (!open) {
    return (
      <button type='button' className='text-sm underline-offset-4 opacity-80 hover:underline' onClick={() => setOpen(true)}>
        {t(ui.account, locale)}
      </button>
    )
  }
  return (
    <SessionProvider refetchOnWindowFocus={false}>
      <Inner locale={locale} />
    </SessionProvider>
  )
}
