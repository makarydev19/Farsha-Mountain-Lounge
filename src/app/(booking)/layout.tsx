import SiteShell from '@/src/components/layout/SiteShell'
import { baseMetadata, bookingUrl } from '@/src/libs/metadata'

export { viewport } from '@/src/libs/metadata'
export const metadata = baseMetadata('en', '', bookingUrl)

/** farsha-booking.vercel.app: the reservation pages only, always in day mode. */
export default function BookingLayout({ children }: { children: React.ReactNode }) {
  return <SiteShell locale='en' site='booking'>{children}</SiteShell>
}
