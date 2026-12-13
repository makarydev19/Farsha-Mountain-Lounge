import type { Locale } from '@/src/content/site'
import { booking as copy, placeholders, t } from '@/src/content/site'
import { getSiteSettings } from '@/src/libs/apis'
import { getBookingForCancel } from '@/src/libs/booking/server'
import { bookingLinkPath } from '@/src/libs/booking/calendar'
import BookingTicket from '../components/booking/BookingTicket'
import { OtherWays } from '../components/forms/BookingForm'

/** /reservations/ticket?b=<booking uuid>&t=<token>: the guest's ticket, reopened from the email or a saved link. */
export default async function BookingTicketPage({ locale, id, token }: { locale: Locale; id?: string; token?: string }) {
  const [booking, settings] = await Promise.all([getBookingForCancel(id, token).catch(() => null), getSiteSettings()])
  const whatsapp = settings.whatsapp ?? placeholders.whatsapp
  const cancelled = booking?.status === 'cancelled'

  return (
    <section className='section grain bg-paper pt-36'>
      <div className='wrap max-w-xl text-center'>
        <h1 className='display mb-8 text-4xl sm:text-5xl'>{t(copy.ticketMeta, locale)}</h1>
        {booking ? (
          <BookingTicket
            locale={locale}
            data={{
              ref: booking.ref,
              date: booking.date,
              start: booking.slot?.start ?? booking.slotStart ?? '00:00',
              end: booking.slot?.end ?? booking.slotStart ?? '00:00',
              label: (locale === 'ar' ? booking.slot?.labelAr : booking.slot?.labelEn) || booking.slotLabel,
              persons: booking.persons,
              name: booking.name,
              cancelled,
              declined: Boolean(booking.declinedAt),
              pending: booking.status === 'pending'
            }}
            ticketUrl={bookingLinkPath(locale, 'ticket', id as string, token as string)}
            cancelUrl={booking.tooLate || cancelled ? undefined : bookingLinkPath(locale, 'cancel', id as string, token as string)}
          />
        ) : (
          <>
            <p className='mx-auto max-w-md text-lg leading-relaxed'>{t(copy.ticketInvalid, locale)}</p>
            <OtherWays locale={locale} whatsapp={whatsapp} className='mt-6 justify-center' />
          </>
        )}
      </div>
    </section>
  )
}
