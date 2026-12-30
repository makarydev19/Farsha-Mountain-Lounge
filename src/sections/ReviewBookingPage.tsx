import { adminList, bookingAdmin, getBookingForReview, getPendingBookings } from '@/src/libs/booking/server'
import { whatsappLink } from '@/src/libs/booking/logic'
import ReviewBookingButtons, { AdminList, DeclineAllButton } from '../components/forms/ReviewBookingButtons'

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
  if (!id) return <RequestsPage />
  const booking = await getBookingForReview(id, token).catch(() => null)
  const status = booking ? (booking.declinedAt ? 'declined' : booking.status) : null
  const row = 'flex items-baseline justify-between gap-4 border-b border-dashed border-[#151d4a]/20 py-2.5 last:border-0'
  const link = 'font-semibold underline decoration-2 underline-offset-4 break-all'

  return (
    <section className='section grain bg-paper pt-36'>
      <div className='wrap max-w-xl'>
        <div className='rounded-md bg-bone px-5 pt-9 pb-8 text-[#151d4a] shadow-[0_18px_34px_-18px_rgb(0_0_0/0.65)] sm:px-10'>
          <h1 className='display text-center text-4xl sm:text-5xl'>Booking request</h1>
          {!booking ? (
            <p className='mt-5 text-center text-lg'>This review link isn’t valid. Open the request from the email or from Studio → Beach bookings.</p>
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
                <ReviewBookingButtons id={id as string} token={token as string} />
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

/** /reservations/review with no link: every request still waiting, each opening its review page, and "Decline all". Admin only. */
async function RequestsPage() {
  const [pending, admins] = await Promise.all([getPendingBookings().catch(() => []), adminList()])
  return (
    <section className='section grain bg-paper pt-36'>
      <div className='wrap max-w-xl'>
        <div className='rounded-md bg-bone px-5 pt-9 pb-8 text-[#151d4a] shadow-[0_18px_34px_-18px_rgb(0_0_0/0.65)] sm:px-10'>
          <h1 className='display text-center text-4xl sm:text-5xl'>Requests</h1>
          <p className='mt-3 text-center opacity-75'>{pending.length ? `${pending.length} waiting for you` : 'Nothing waiting. All caught up.'}</p>
          {pending.length > 0 && (
            <>
              <ul className='mt-5'>
                {pending.map(b => (
                  <li key={b.id} className='flex items-baseline justify-between gap-4 border-b border-dashed border-[#151d4a]/20 py-2.5 last:border-0'>
                    {b.reviewUrl ? (
                      <a href={new URL(b.reviewUrl).pathname + new URL(b.reviewUrl).search} className='font-semibold underline decoration-2 underline-offset-4'>
                        <bdi>{b.name}</bdi>
                      </a>
                    ) : (
                      <bdi className='font-semibold'>{b.name}</bdi>
                    )}
                    <span className='text-end text-sm'>
                      {b.date} · {b.persons} pers. · {b.ref}
                    </span>
                  </li>
                ))}
              </ul>
              <DeclineAllButton count={pending.length} />
            </>
          )}
          <AdminList owners={admins.owners} added={admins.added} />
        </div>
      </div>
    </section>
  )
}
