/**
 * Which page a request gets, by host. No imports, so the Node tests can load it.
 *  - Booking host (farsha-booking.vercel.app): only the reservation pages; "/" shows the booking form.
 *  - Main host: switched off. Every link goes to the same path on the booking host, until MAIN_SITE_OPEN=true (phase 2).
 *  - Previews and localhost: "coming soon" at "/", so the main pages can still be tested.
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

  if (!o.arabic && (path === '/ar' || path.startsWith('/ar/'))) {
    const english = path.slice(3) || '/'
    return { type: 'redirect', url: `${host === bookingHost ? o.bookingOrigin : ''}${english}${search}` }
  }

  if (host === bookingHost) {
    if (path === '/') return { type: 'rewrite', path: '/reservations' }
    if (reservations || /^\/(studio|login)(\/|$)/.test(path)) return { type: 'next' }
    return { type: 'redirect', url: `${o.bookingOrigin}/` }
  }

  // The main site is off: its every link lands on the booking site. Previews and localhost keep it testable.
  if (host === mainHost && !o.mainOpen) return { type: 'redirect', url: `${o.bookingOrigin}${path === '/reservations' ? '/' : path}${search}` }
  if (o.mainOpen || reservations) return { type: 'next' }
  if (path === '/') return { type: 'rewrite', path: '/coming-soon' }
  if (/^\/(studio|login|users)(\/|$)/.test(path)) return { type: 'next' }
  return { type: 'redirect', url: '/' }
}
