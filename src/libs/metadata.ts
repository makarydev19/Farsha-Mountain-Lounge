import type { Metadata, Viewport } from 'next'
import type { Locale } from '@/src/content/site'
import { meta, t } from '@/src/content/site'

export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://farsha-mountain-lounge.vercel.app'

export function baseMetadata(locale: Locale, path = ''): Metadata {
  const title = t(meta.title, locale)
  const description = t(meta.description, locale)
  const en = path || '/'
  const ar = `/ar${path}`
  return {
    metadataBase: new URL(siteUrl),
    title: { default: title, template: `%s · ${locale === 'ar' ? 'فرشة' : 'Farsha'}` },
    description,
    icons: { icon: '/FarshaProfilePic.png', apple: '/FarshaProfilePic.png' },
    alternates: {
      canonical: locale === 'ar' ? ar : en,
      languages: { en, ar, 'x-default': en }
    },
    openGraph: {
      type: 'website',
      siteName: t(meta.title, locale),
      title,
      description,
      locale: locale === 'ar' ? 'ar_EG' : 'en_US',
      images: [{ url: '/videos/posters/FarshaHori.jpg', width: 1600, height: 900, alt: title }]
    },
    twitter: { card: 'summary_large_image', title, description, images: ['/videos/posters/FarshaHori.jpg'] }
  }
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#140806' },
    { media: '(prefers-color-scheme: light)', color: '#f3e9d7' }
  ]
}
