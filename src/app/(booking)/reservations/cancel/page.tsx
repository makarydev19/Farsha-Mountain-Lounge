import type { Metadata } from 'next'
import CancelBookingPage from '@/src/sections/CancelBookingPage'
import { baseMetadata, bookingUrl } from '@/src/libs/metadata'
import { booking, t } from '@/src/content/site'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  ...baseMetadata('en', '/reservations/cancel', bookingUrl),
  title: t(booking.cancelMeta, 'en'),
  robots: { index: false, follow: false }
}

export default async function Page({ searchParams }: { searchParams: Promise<{ b?: string; t?: string }> }) {
  const { b, t: token } = await searchParams
  return <CancelBookingPage locale='en' id={b} token={token} />
}
