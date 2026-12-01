import type { Metadata } from 'next'
import ReservationsPage from '@/src/sections/ReservationsPage'
import { baseMetadata } from '@/src/libs/metadata'
import { reservations, t } from '@/src/content/site'

export const metadata: Metadata = { ...baseMetadata('ar', '/reservations'), title: t(reservations.metaTitle, 'ar') }

export default function Page() {
  return <ReservationsPage locale='ar' />
}
