import type { NextConfig } from 'next'

const longCache = [
  { key: 'Cache-Control', value: 'public, max-age=2592000, stale-while-revalidate=86400' }
]

const nextConfig: NextConfig = {
  reactStrictMode: true,
  experimental: {
    // Two root layouts (EN + AR) and the Studio layout: one 404 for unmatched URLs.
    globalNotFound: true
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    qualities: [60, 75, 85],
    remotePatterns: [
      // Google profile pictures (next-auth Google provider)
      { protocol: 'https', hostname: 'lh3.googleusercontent.com', pathname: '/**' },
      // Sanity image CDN
      { protocol: 'https', hostname: 'cdn.sanity.io', pathname: '/**' }
    ]
  },
  async headers() {
    return [
      { source: '/videos/:path*', headers: longCache },
      { source: '/textures/:path*', headers: longCache },
      { source: '/brand/:path*', headers: longCache }
    ]
  },
  async redirects() {
    return [{ source: '/en', destination: '/', permanent: false }]
  }
}

export default nextConfig
