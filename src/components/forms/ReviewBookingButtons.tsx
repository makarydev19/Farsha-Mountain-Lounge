'use client'

import { useState } from 'react'

/** Confirm / Decline on the staff review page. A POST, so email link previews can't trigger it. */
export default function ReviewBookingButtons({ id, token }: { id: string; token: string }) {
  const [state, setState] = useState<{ busy?: 'confirm' | 'decline'; done?: string; error?: string }>({})

  async function send(action: 'confirm' | 'decline') {
    if (action === 'decline' && !window.confirm('Decline this request? The guest gets an email and the spots are freed.')) return
    setState({ busy: action })
    try {
      const res = await fetch('/api/booking/review', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, token, action }) })
      const body = await res.json().catch(() => ({}))
      if (res.ok && body.ok) setState({ done: `${body.status === 'confirmed' ? 'Confirmed' : 'Declined'}. ${body.emailed ? 'The guest was emailed.' : 'The email could not be sent: contact the guest yourself.'}` })
      else if (body.error === 'already') setState({ done: `Already ${body.status ?? 'handled'}: someone got to it first.` })
      else if (body.error === 'forbidden') setState({ error: 'Only the admin account can do this. Reload the page and sign in.' })
      else setState({ error: 'Something went wrong. Try again.' })
    } catch {
      setState({ error: 'No connection. Try again.' })
    }
  }

  if (state.done) return <p className='mt-7 text-center text-lg font-semibold' role='status'>{state.done}</p>
  return (
    <div className='mt-7'>
      {state.error && <p className='mb-4 text-center text-sm font-medium text-[#b42318]' role='alert'>{state.error}</p>}
      <div className='flex flex-wrap justify-center gap-3'>
        <button type='button' onClick={() => send('confirm')} disabled={!!state.busy} className='btn bg-[#23306b] text-cream disabled:opacity-60'>
          {state.busy === 'confirm' ? 'Confirming…' : 'Confirm booking'}
        </button>
        <button type='button' onClick={() => send('decline')} disabled={!!state.busy} className='btn bg-[#b42318] text-cream disabled:opacity-60'>
          {state.busy === 'decline' ? 'Declining…' : 'Decline'}
        </button>
      </div>
    </div>
  )
}
