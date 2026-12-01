import SiteShell from '@/src/components/layout/SiteShell'
import { baseMetadata } from '@/src/libs/metadata'

export { viewport } from '@/src/libs/metadata'
export const metadata = baseMetadata('ar')

export default function ArabicLayout({ children }: { children: React.ReactNode }) {
  return <SiteShell locale='ar'>{children}</SiteShell>
}
