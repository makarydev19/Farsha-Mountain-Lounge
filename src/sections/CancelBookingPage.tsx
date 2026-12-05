import type { Locale } from '@/src/content/site'
import { booking as copy, placeholders, t } from '@/src/content/site'
import { getSiteSettings } from '@/src/libs/apis'
import { getBookingForCancel } from '@/src/libs/booking/server'
import CancelBookingButton from '../components/forms/CancelBookingButton'
import { OtherWays } from '../components/forms/BookingForm'

/** /reservations/cancel?b=<booking uuid>&t=<token>: shows the booking and asks the guest to confirm. */
export default async function CancelBookingPage({ locale, id, token }: { locale: Locale; id?: string; token?: string }) {
  const [booking, settings] = await Promise.all([getBookingForCancel(id, token).catch(() => null), getSiteSettings()])
  const whatsapp = settings.whatsapp ?? placeholders.whatsapp
  const day = booking
    ? new Intl.DateTimeFormat(locale === 'ar' ? 'ar-EG' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(
        new Date(`${booking.date}T00:00:00Z`)
      )
    : ''

  const message = !booking
    ? copy.cancelInvalid
    : booking.status === 'cancelled'
      ? copy.cancelAlready
      : booking.tooLate
        ? copy.cancelTooLate
        : null

  return (
    <section className='section grain bg-paper pt-36'>
      <div className='wrap max-w-xl'>
        <div className='rounded-md bg-bone px-5 pt-9 pb-8 text-center text-[#2a1c14] shadow-[0_18px_34px_-18px_rgb(0_0_0/0.65)] sm:px-10'>
          <h1 className='display text-4xl sm:text-5xl'>{t(copy.cancelTitle, locale)}</h1>
          {booking && (
            <>
              <p className='display mt-5 text-4xl tracking-wide' dir='ltr'>
                {booking.ref}
              </p>
              <p className='mt-3 text-lg font-semibold'>
                <bdi>{day}</bdi> · <bdi dir='ltr'>{booking.slotLabel}</bdi> · <bdi>{booking.persons}</bdi>
              </p>
            </>
          )}
          {message ? (
            <>
              <p className='mx-auto mt-5 max-w-md text-lg leading-relaxed'>{t(message, locale)}</p>
              {message !== copy.cancelAlready && <OtherWays locale={locale} whatsapp={whatsapp} className='mt-6 justify-center' />}
            </>
          ) : (
            <>
              <p className='mx-auto mt-4 max-w-md leading-relaxed'>{t(copy.cancelBody, locale)}</p>
              <CancelBookingButton id={id as string} token={token as string} locale={locale} />
            </>
          )}
        </div>
      </div>
    </section>
  )
}
