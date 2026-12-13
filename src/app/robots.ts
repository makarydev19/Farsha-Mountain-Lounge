import type { MetadataRoute } from 'next'
import { headers } from 'next/headers'
import { bookingUrl, siteUrl } from '@/src/libs/metadata'

export default async function robots(): Promise<MetadataRoute.Robots> {
  const host = (await headers()).get('host')
  const origin = host === new URL(bookingUrl).host ? bookingUrl : siteUrl
  return { rules: [{ userAgent: '*', allow: '/', disallow: ['/studio', '/api'] }], sitemap: `${origin}/sitemap.xml` }
}
