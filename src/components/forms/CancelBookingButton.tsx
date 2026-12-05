'use client'

import { useState } from 'react'
import type { Locale } from '@/src/content/site'
import { booking as copy, localePath, t } from '@/src/content/site'

/** Confirm step for the guest's cancel link. Cancelling is a POST, so link previews and mail scanners can't trigger it. */
export default function CancelBookingButton({ id, token, locale }: { id: string; token: string; locale: Locale }) {
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'too_late' | 'error'>('idle')

  async function cancel() {
    setState('sending')
    try {
      const res = await fetch('/api/booking/cancel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, token })
      })
      const body = await res.json().catch(() => ({}))
      setState(res.ok && body.ok ? 'done' : body.error === 'too_late' ? 'too_late' : 'error')
    } catch {
      setState('error')
    }
  }

  if (state === 'done') return <p className='mt-6 text-lg font-semibold' role='status'>{t(copy.cancelDone, locale)}</p>
  if (state === 'too_late') return <p className='mt-6 text-lg font-semibold' role='status'>{t(copy.cancelTooLate, locale)}</p>

  return (
    <div className='mt-7'>
      {state === 'error' && <p className='mb-4 text-sm font-medium text-[#b42318]' role='alert'>{t(copy.errServer, locale)}</p>}
      <div className='flex flex-wrap justify-center gap-3'>
        <button type='button' onClick={cancel} disabled={state === 'sending'} className='btn bg-[#b42318] text-cream disabled:opacity-60'>
          {t(state === 'sending' ? copy.cancelling : copy.cancelConfirm, locale)}
        </button>
        <a href={localePath(locale, '/reservations')} className='btn bg-navy text-cream'>
          {t(copy.cancelKeep, locale)}
        </a>
      </div>
    </div>
  )
}
