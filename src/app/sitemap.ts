import type { MetadataRoute } from 'next'
import { siteUrl } from '@/src/libs/metadata'

export default function sitemap(): MetadataRoute.Sitemap {
  return ['', '/reservations'].map(path => ({
    url: `${siteUrl}${path || '/'}`,
    alternates: { languages: { en: `${siteUrl}${path || '/'}`, ar: `${siteUrl}/ar${path}` } }
  }))
}
