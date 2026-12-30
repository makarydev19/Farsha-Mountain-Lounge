import { SignOutButton } from '../components/auth/AuthButtons'
import { adminList, bookingAdmin, getAdminDays, getBookingById } from '@/src/libs/booking/server'
import { whatsappLink } from '@/src/libs/booking/logic'
import ReviewBookingButtons, { AdminList, CloseDateForm, DayClosedButton, DeclineAllButton } from '../components/forms/ReviewBookingButtons'

const day = (date: string) =>
  new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`))
const cairo = (iso?: string) => (iso ? new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Cairo', dateStyle: 'medium', timeStyle: 'short' }).format(new Date(iso)) : '')

/** /reservations/review?b=<uuid>&t=<review token>: staff check the guest (Instagram, phone) and confirm or decline. English only. */
export default async function ReviewBookingPage({ id, token }: { id?: string; token?: string }) {
  const { email, admin } = await bookingAdmin()
  if (!admin) {
    const back = id ? `/reservations/review?${new URLSearchParams({ b: id, t: token ?? '' })}` : '/reservations/review'
    return (
      <section className='section grain bg-paper pt-36'>
        <div className='wrap max-w-xl'>
          <div className='rounded-md bg-bone px-5 pt-9 pb-8 text-center text-[#151d4a] shadow-[0_18px_34px_-18px_rgb(0_0_0/0.65)] sm:px-10'>
            <h1 className='display text-4xl sm:text-5xl'>Admins only</h1>
            <p className='mt-4 text-lg'>
              {email ? `${email} isn’t an admin. Sign out and sign in with an admin account.` : 'Sign in with an admin account to review requests.'}
            </p>
            <a
              href={email ? `/api/auth/signout?callbackUrl=${encodeURIComponent(back)}` : `/login?callbackUrl=${encodeURIComponent(back)}`}
              className='btn mt-6 inline-flex bg-navy text-cream'
            >
              {email ? 'Sign out' : 'Sign in'}
            </a>
          </div>
        </div>
      </section>
    )
  }
  if (!id) return <RequestsPage email={email} />
  const booking = await getBookingById(id).catch(() => null)
  const status = booking ? (booking.declinedAt ? 'declined' : booking.status) : null
  const row = 'flex items-baseline justify-between gap-4 border-b border-dashed border-[#151d4a]/20 py-2.5 last:border-0'
  const link = 'font-semibold underline decoration-2 underline-offset-4 break-all'

  return (
    <section className='section grain bg-paper pt-36'>
      <div className='wrap max-w-xl'>
        <div className='rounded-md bg-bone px-5 pt-9 pb-8 text-[#151d4a] shadow-[0_18px_34px_-18px_rgb(0_0_0/0.65)] sm:px-10'>
          <a href='/reservations/review' className='text-sm font-semibold underline underline-offset-4'>← Dashboard</a>
          <h1 className='display mt-3 text-center text-4xl sm:text-5xl'>Booking request</h1>
          {!booking ? (
            <p className='mt-5 text-center text-lg'>This request wasn’t found. Go back to the dashboard.</p>
          ) : (
            <>
              <p className='display mt-4 text-center text-4xl tracking-wide'>{booking.ref}</p>
              <div className='mt-5'>
                <div className={row}><span className='eyebrow opacity-70'>Day</span><span className='text-end font-semibold'>{day(booking.date)}</span></div>
                <div className={row}><span className='eyebrow opacity-70'>Time</span><span className='text-end font-semibold'>{booking.slot?.labelEn || booking.slotLabel}</span></div>
                <div className={row}><span className='eyebrow opacity-70'>Persons</span><span className='font-semibold'>{booking.persons}</span></div>
                <div className={row}><span className='eyebrow opacity-70'>Name</span><bdi className='text-end font-semibold'>{booking.name}</bdi></div>
                <div className={row}>
                  <span className='eyebrow opacity-70'>Phone</span>
                  <a href={whatsappLink(booking.phone)} target='_blank' rel='noreferrer' className={link}>{booking.phone}</a>
                </div>
                {booking.email && (
                  <div className={row}><span className='eyebrow opacity-70'>Email</span><a href={`mailto:${booking.email}`} className={link}>{booking.email}</a></div>
                )}
                {booking.note && <div className={row}><span className='eyebrow opacity-70'>Note</span><bdi className='text-end'>{booking.note}</bdi></div>}
                <div className={row}><span className='eyebrow opacity-70'>Requested</span><span className='text-end'>{cairo(booking.createdAt)}</span></div>
              </div>
              {booking.instagram ? (
                <a href={booking.instagram} target='_blank' rel='noreferrer' className='btn mt-6 flex w-full justify-center bg-navy text-cream'>
                  Check Instagram
                </a>
              ) : (
                <p className='mt-6 text-center opacity-75'>No Instagram on this booking.</p>
              )}
              {status === 'pending' ? (
                <ReviewBookingButtons id={id} />
              ) : (
                <p className='mt-7 text-center text-lg font-semibold' role='status'>
                  Already {status}.{status === 'confirmed' ? ' The guest has their ticket.' : ''}
                </p>
              )}
              {status === 'declined' && booking.declineMessage && (
                <p className='mt-3 border-s-4 border-[#d9a441] ps-3 whitespace-pre-wrap opacity-85' dir='auto'>{booking.declineMessage}</p>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  )
}

/** /reservations/review with no link: the admin dashboard. Every upcoming day with its requests (accept / decline),
 *  close a day when it is full, "Decline all", and the admin list. */
async function RequestsPage({ email }: { email: string | null }) {
  const [days, admins] = await Promise.all([getAdminDays().catch(() => []), adminList()])
  const pending = days.reduce((n, d) => n + d.bookings.filter(b => b.status === 'pending').length, 0)
  const card = 'rounded-md bg-bone px-5 pt-7 pb-7 text-[#151d4a] shadow-[0_18px_34px_-18px_rgb(0_0_0/0.65)] sm:px-8'
  return (
    <section className='section grain bg-paper pt-32'>
      <div className='wrap max-w-2xl space-y-6'>
        <div className={card}>
          <h1 className='display text-center text-4xl sm:text-5xl'>Admin</h1>
          <p className='mt-2 text-center opacity-75'>
            {pending ? `${pending} request${pending > 1 ? 's' : ''} waiting` : 'No requests waiting. All caught up.'}
          </p>
          <p className='mt-3 text-center text-sm'>
            Signed in as <bdi className='font-semibold'>{email}</bdi> ·{' '}
            <SignOutButton locale='en' className='underline underline-offset-4' /> ·{' '}
            <a href='/reservations' className='underline underline-offset-4'>Booking page</a>
          </p>
        </div>

        {days.map(d => {
          const persons = d.bookings.reduce((n, b) => n + b.persons, 0)
          return (
            <div key={d.date} className={card}>
              <div className='flex flex-wrap items-baseline justify-between gap-3 border-b-2 border-[#151d4a]/15 pb-3'>
                <div>
                  <h2 className='display text-2xl'>{day(d.date)}</h2>
                  <p className='text-sm opacity-70'>{d.bookings.length} booking{d.bookings.length === 1 ? '' : 's'} · {persons} persons</p>
                </div>
                <DayClosedButton date={d.date} closed={d.closed} />
              </div>
              <ul>
                {d.bookings.map(b => (
                  <li key={b.id} className='border-b border-dashed border-[#151d4a]/20 py-4 last:border-0'>
                    <div className='flex flex-wrap items-baseline justify-between gap-2'>
                      <a href={`/reservations/review?b=${b.id}`} className='font-semibold underline decoration-2 underline-offset-4'>
                        <bdi>{b.name}</bdi>
                      </a>
                      <span className={b.status === 'pending' ? 'rounded bg-[#d9a441] px-2 py-0.5 text-xs font-bold' : 'rounded bg-[#23306b] px-2 py-0.5 text-xs font-bold text-cream'}>
                        {b.status.toUpperCase()}
                      </span>
                    </div>
                    <p className='mt-1 text-sm'>
                      {b.slotLabel} · {b.persons} pers. · {b.ref} ·{' '}
                      <a href={whatsappLink(b.phone)} target='_blank' rel='noreferrer' className='underline'>{b.phone}</a>
                      {b.instagram && (
                        <>
                          {' · '}
                          <a href={b.instagram} target='_blank' rel='noreferrer' className='underline'>Instagram</a>
                        </>
                      )}
                    </p>
                    {b.note && <p className='mt-1 text-sm opacity-80' dir='auto'>“{b.note}”</p>}
                    {b.status === 'pending' && <ReviewBookingButtons id={b.id} />}
                  </li>
                ))}
                {!d.bookings.length && <li className='py-4 text-sm opacity-70'>No bookings. Closed for online booking.</li>}
              </ul>
            </div>
          )
        })}

        <div className={card}>
          <h2 className='display text-center text-3xl'>Days</h2>
          <CloseDateForm />
          {pending > 0 && <DeclineAllButton count={pending} />}
          <AdminList owners={admins.owners} added={admins.added} />
        </div>
      </div>
    </section>
  )
}
