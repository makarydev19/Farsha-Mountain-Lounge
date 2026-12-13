import SiteShell from '@/src/components/layout/SiteShell'
import { baseMetadata } from '@/src/libs/metadata'

export { viewport } from '@/src/libs/metadata'
export const metadata = baseMetadata('en')

/** The main site's "coming soon" page (phase 1). The proxy shows it at "/" until MAIN_SITE_OPEN=true. */
export default function SoonLayout({ children }: { children: React.ReactNode }) {
  return <SiteShell locale='en' site='soon'>{children}</SiteShell>
}
