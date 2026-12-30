'use client'

import { useState } from 'react'

/** Requests page: decline every pending request at once, with one optional message to all of them. */
export function DeclineAllButton({ count }: { count: number }) {
  const [message, setMessage] = useState('')
  const [state, setState] = useState<{ busy?: boolean; done?: string; error?: string }>({})

  async function send() {
    if (!window.confirm(`Decline all ${count} requests? Every guest gets the decline email and the spots are freed.`)) return
    setState({ busy: true })
    try {
      const res = await fetch('/api/booking/review', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'decline_all', message }) })
      const body = await res.json().catch(() => ({}))
      if (res.ok && body.ok) setState({ done: `Declined ${body.declined}. Emails sent: ${body.emailed}.` })
      else if (body.error === 'forbidden') setState({ error: 'Only the admin account can do this. Reload the page and sign in.' })
      else setState({ error: 'Something went wrong. Reload to see what is left, then try again.' })
    } catch {
      setState({ error: 'No connection. Reload to see what is left, then try again.' })
    }
  }

  if (state.done) return <p className='mt-6 text-center text-lg font-semibold' role='status'>{state.done}</p>
  return (
    <div className='mt-6'>
      {state.error && <p className='mb-4 text-center text-sm font-medium text-[#b42318]' role='alert'>{state.error}</p>}
      <label htmlFor='decline-all-message' className='mb-1.5 block font-semibold'>Message to every guest (optional)</label>
      <textarea
        id='decline-all-message'
        rows={4}
        maxLength={600}
        value={message}
        onChange={e => setMessage(e.target.value)}
        className='field min-h-28 resize-y'
      />
      <button type='button' onClick={send} disabled={state.busy} className='btn mt-4 w-full bg-[#b42318] text-cream disabled:opacity-60'>
        {state.busy ? 'Declining… keep this page open' : `Decline all ${count}`}
      </button>
    </div>
  )
}

/** Confirm / Decline on the staff review page. A POST, so email link previews can't trigger it. */
export default function ReviewBookingButtons({ id, token }: { id: string; token: string }) {
  const [state, setState] = useState<{ busy?: 'confirm' | 'decline'; done?: string; error?: string }>({})
  const [declining, setDeclining] = useState(false)
  const [message, setMessage] = useState('')

  async function send(action: 'confirm' | 'decline') {
    setState({ busy: action })
    try {
      const res = await fetch('/api/booking/review', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, token, action, message }) })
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
  if (declining)
    return (
      <div className='mt-7'>
        {state.error && <p className='mb-4 text-center text-sm font-medium text-[#b42318]' role='alert'>{state.error}</p>}
        <label htmlFor='decline-message' className='mb-1.5 block font-semibold'>Message to the guest (optional)</label>
        <textarea
          id='decline-message'
          rows={4}
          maxLength={600}
          value={message}
          onChange={e => setMessage(e.target.value)}
          placeholder='e.g. We’re fully booked that day. Try Saturday?'
          className='field min-h-28 resize-y'
        />
        <p className='mt-1.5 text-sm opacity-70'>Goes into the decline email. The spots are freed.</p>
        <div className='mt-4 flex flex-wrap justify-center gap-3'>
          <button type='button' onClick={() => send('decline')} disabled={!!state.busy} className='btn bg-[#b42318] text-cream disabled:opacity-60'>
            {state.busy === 'decline' ? 'Declining…' : 'Send decline'}
          </button>
          <button type='button' onClick={() => setDeclining(false)} disabled={!!state.busy} className='btn border-2 border-[#151d4a]/25'>
            Back
          </button>
        </div>
      </div>
    )
  return (
    <div className='mt-7'>
      {state.error && <p className='mb-4 text-center text-sm font-medium text-[#b42318]' role='alert'>{state.error}</p>}
      <div className='flex flex-wrap justify-center gap-3'>
        <button type='button' onClick={() => send('confirm')} disabled={!!state.busy} className='btn bg-[#23306b] text-cream disabled:opacity-60'>
          {state.busy === 'confirm' ? 'Confirming…' : 'Confirm booking'}
        </button>
        <button type='button' onClick={() => setDeclining(true)} disabled={!!state.busy} className='btn bg-[#b42318] text-cream disabled:opacity-60'>
          Decline
        </button>
      </div>
    </div>
  )
}

/** Requests page: the admin list. Any admin adds an email; added ones can be removed, owners (set in Vercel) can't. */
export function AdminList({ owners, added: initial }: { owners: string[]; added: string[] }) {
  const [added, setAdded] = useState(initial)
  const [email, setEmail] = useState('')
  const [state, setState] = useState<{ busy?: boolean; error?: string }>({})

  async function send(action: 'add' | 'remove', target: string) {
    if (action === 'remove' && !window.confirm(`Remove ${target} as admin?`)) return
    setState({ busy: true })
    try {
      const res = await fetch('/api/booking/admins', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action, email: target }) })
      const body = await res.json().catch(() => ({}))
      if (res.ok && body.ok) {
        setAdded(body.added)
        setEmail('')
        setState({})
      } else
        setState({ error: body.error === 'bad_email' ? 'That email doesn’t look right.' : body.error === 'forbidden' ? 'Only admins can do this. Reload and sign in.' : 'Something went wrong. Try again.' })
    } catch {
      setState({ error: 'No connection. Try again.' })
    }
  }

  return (
    <div className='mt-10 border-t border-dashed border-[#151d4a]/30 pt-7'>
      <h2 className='display text-center text-3xl'>Admins</h2>
      <ul className='mt-4'>
        {owners.map(e => (
          <li key={e} className='flex items-baseline justify-between gap-4 border-b border-dashed border-[#151d4a]/20 py-2.5'>
            <span className='font-semibold break-all'>{e}</span>
            <span className='text-sm opacity-70'>Owner</span>
          </li>
        ))}
        {added.map(e => (
          <li key={e} className='flex items-baseline justify-between gap-4 border-b border-dashed border-[#151d4a]/20 py-2.5'>
            <span className='font-semibold break-all'>{e}</span>
            <button type='button' onClick={() => send('remove', e)} disabled={state.busy} className='text-sm font-semibold text-[#b42318] underline underline-offset-4'>
              Remove
            </button>
          </li>
        ))}
      </ul>
      <form
        className='mt-5'
        onSubmit={e => {
          e.preventDefault()
          send('add', email)
        }}
      >
        <label htmlFor='new-admin' className='mb-1.5 block font-semibold'>Add an admin</label>
        <input id='new-admin' type='email' required autoComplete='off' value={email} onChange={e => setEmail(e.target.value)} placeholder='name@gmail.com' className='field' />
        {state.error && <p className='mt-2 text-sm font-medium text-[#b42318]' role='alert'>{state.error}</p>}
        <button type='submit' disabled={state.busy} className='btn mt-4 w-full bg-navy text-cream disabled:opacity-60'>
          {state.busy ? 'Saving…' : 'Add admin'}
        </button>
      </form>
    </div>
  )
}
