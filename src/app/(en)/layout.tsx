import SiteShell from '@/src/components/layout/SiteShell'
import { baseMetadata } from '@/src/libs/metadata'

export { viewport } from '@/src/libs/metadata'
export const metadata = baseMetadata('en')

export default function EnglishLayout({ children }: { children: React.ReactNode }) {
  return <SiteShell locale='en'>{children}</SiteShell>
}
