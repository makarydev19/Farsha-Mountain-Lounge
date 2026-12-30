import type { Metadata } from 'next'
import ReviewBookingPage from '@/src/sections/ReviewBookingPage'
import { baseMetadata, bookingUrl } from '@/src/libs/metadata'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  ...baseMetadata('en', '/reservations/review', bookingUrl),
  title: 'Review booking request',
  robots: { index: false, follow: false }
}

export default async function Page({ searchParams }: { searchParams: Promise<{ b?: string; t?: string }> }) {
  const { b, t: token } = await searchParams
  return <ReviewBookingPage id={b} token={token} />
}
