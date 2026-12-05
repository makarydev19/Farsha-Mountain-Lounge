import type { Metadata } from 'next'
import CancelBookingPage from '@/src/sections/CancelBookingPage'
import { baseMetadata } from '@/src/libs/metadata'
import { booking, t } from '@/src/content/site'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  ...baseMetadata('ar', '/reservations/cancel'),
  title: t(booking.cancelMeta, 'ar'),
  robots: { index: false, follow: false }
}

export default async function Page({ searchParams }: { searchParams: Promise<{ b?: string; t?: string }> }) {
  const { b, t: token } = await searchParams
  return <CancelBookingPage locale='ar' id={b} token={token} />
}
