/**
 * Which page a request gets, by host. No imports, so the Node tests can load it.
 *  - Booking host (farsha-booking.vercel.app): only the reservation pages; "/" shows the booking form.
 *  - Main host: "coming soon" until MAIN_SITE_OPEN=true (phase 2); its /reservations links go to the booking host.
 *  - Arabic is switched off: /ar/* goes to the English page (the Arabic pages stay in the code).
 * /api, /_next and files never get here (see the proxy matcher).
 */
export type SiteAction = { type: 'next' } | { type: 'rewrite'; path: string } | { type: 'redirect'; url: string }

export function siteRoute(o: {
  host: string
  path: string
  search: string
  mainOpen: boolean
  arabic: boolean
  bookingOrigin: string
  mainOrigin: string
}): SiteAction {
  const { path, search } = o
  const bookingHost = new URL(o.bookingOrigin).host
  const mainHost = new URL(o.mainOrigin).host
  const host = o.host.toLowerCase()
  const reservations = path === '/reservations' || path.startsWith('/reservations/')
  // Admin review needs Google sign-in, which runs on the main host: it is served there, never on the booking host.
  const review = path === '/reservations/review'

  if (!o.arabic && (path === '/ar' || path.startsWith('/ar/'))) {
    const english = path.slice(3) || '/'
    return { type: 'redirect', url: `${host === bookingHost ? o.bookingOrigin : ''}${english}${search}` }
  }

  if (host === bookingHost) {
    if (path === '/') return { type: 'rewrite', path: '/reservations' }
    if (review) return { type: 'redirect', url: `${o.mainOrigin}${path}${search}` }
    if (reservations) return { type: 'next' }
    if (path === '/studio' || path.startsWith('/studio/')) return { type: 'redirect', url: `${o.mainOrigin}${path}${search}` }
    return { type: 'redirect', url: `${o.bookingOrigin}/` }
  }

  // Only the real main host hands bookings over; previews and localhost keep them so they can be tested.
  if (reservations && !review && host === mainHost) return { type: 'redirect', url: `${o.bookingOrigin}${path === '/reservations' ? '/' : path}${search}` }
  if (o.mainOpen || reservations) return { type: 'next' }
  if (path === '/') return { type: 'rewrite', path: '/coming-soon' }
  if (/^\/(studio|login|users)(\/|$)/.test(path)) return { type: 'next' }
  return { type: 'redirect', url: '/' }
}
