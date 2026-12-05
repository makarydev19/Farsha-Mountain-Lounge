import type { Metadata } from 'next'
import BookingTicketPage from '@/src/sections/BookingTicketPage'
import { baseMetadata } from '@/src/libs/metadata'
import { booking, t } from '@/src/content/site'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  ...baseMetadata('ar', '/reservations/ticket'),
  title: t(booking.ticketMeta, 'ar'),
  robots: { index: false, follow: false }
}

export default async function Page({ searchParams }: { searchParams: Promise<{ b?: string; t?: string }> }) {
  const { b, t: token } = await searchParams
  return <BookingTicketPage locale='ar' id={b} token={token} />
}
