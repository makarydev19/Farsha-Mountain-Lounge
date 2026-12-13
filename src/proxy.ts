// Host routing (booking site / main site coming soon / Arabic off) + login protection for /users.
// withAuth does not read authOptions, so the custom sign-in page is repeated here.
import { NextResponse, type NextFetchEvent } from 'next/server'
import { withAuth, type NextRequestWithAuth } from 'next-auth/middleware'
import { arabicEnabled, bookingUrl, siteUrl } from '@/src/libs/metadata'
import { siteRoute } from '@/src/libs/siteRouting'

const auth = withAuth({ pages: { signIn: '/login' } })

export function proxy(req: NextRequestWithAuth, event: NextFetchEvent) {
  const { pathname, search } = req.nextUrl
  const action = siteRoute({
    host: req.headers.get('host') ?? '',
    path: pathname,
    search,
    mainOpen: process.env.MAIN_SITE_OPEN?.trim() === 'true',
    arabic: arabicEnabled,
    bookingOrigin: bookingUrl,
    mainOrigin: siteUrl
  })
  if (action.type === 'redirect') return NextResponse.redirect(new URL(action.url, req.url), 307)
  if (action.type === 'rewrite') return NextResponse.rewrite(new URL(action.path + search, req.url))
  if (pathname === '/users' || pathname.startsWith('/users/')) return auth(req, event)
  return NextResponse.next()
}

export const config = {
  // Pages only: never /api, Next's own files, or anything with a file extension (images, videos, sitemap.xml…).
  matcher: ['/((?!api/|_next/|.*\\.[\\w]+$).*)']
}
