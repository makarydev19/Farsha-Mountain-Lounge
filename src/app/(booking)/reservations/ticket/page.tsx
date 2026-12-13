import type { Metadata } from 'next'
import BookingTicketPage from '@/src/sections/BookingTicketPage'
import { baseMetadata, bookingUrl } from '@/src/libs/metadata'
import { booking, t } from '@/src/content/site'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  ...baseMetadata('en', '/reservations/ticket', bookingUrl),
  title: t(booking.ticketMeta, 'en'),
  robots: { index: false, follow: false }
}

export default async function Page({ searchParams }: { searchParams: Promise<{ b?: string; t?: string }> }) {
  const { b, t: token } = await searchParams
  return <BookingTicketPage locale='en' id={b} token={token} />
}
