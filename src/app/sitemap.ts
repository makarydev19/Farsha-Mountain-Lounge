import type { MetadataRoute } from 'next'
import { arabicEnabled, bookingUrl, siteUrl } from '@/src/libs/metadata'

export default function sitemap(): MetadataRoute.Sitemap {
  return [siteUrl, bookingUrl].map(url => ({
    url: `${url}/`,
    ...(arabicEnabled && url === siteUrl ? { alternates: { languages: { en: `${url}/`, ar: `${url}/ar` } } } : {})
  }))
}
