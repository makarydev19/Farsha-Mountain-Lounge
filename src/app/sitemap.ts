import type { MetadataRoute } from 'next'
import { headers } from 'next/headers'
import { arabicEnabled, bookingUrl, siteUrl } from '@/src/libs/metadata'

/** Per host: the booking site lists only itself, the main site only itself. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const host = (await headers()).get('host')
  const url = host === new URL(bookingUrl).host ? bookingUrl : siteUrl
  return [{ url: `${url}/`, ...(arabicEnabled && url === siteUrl ? { alternates: { languages: { en: `${url}/`, ar: `${url}/ar` } } } : {}) }]
}
