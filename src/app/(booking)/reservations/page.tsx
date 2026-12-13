import type { Metadata } from 'next'
import ReservationsPage from '@/src/sections/ReservationsPage'
import { baseMetadata, bookingUrl } from '@/src/libs/metadata'
import { reservations, t } from '@/src/content/site'

// Site settings (WhatsApp number) are re-read at most every 5 minutes; availability is fetched live.
export const revalidate = 300

export const metadata: Metadata = { ...baseMetadata('en', '', bookingUrl), title: t(reservations.metaTitle, 'en') }

export default function Page() {
  return <ReservationsPage locale='en' />
}
