import type { Metadata } from 'next'
import { getServerSession } from 'next-auth'
import { cookies, headers } from 'next/headers'
import { redirect } from 'next/navigation'
import type { Locale, LoginError } from '@/src/content/site'
import { localePath, login, t } from '@/src/content/site'
import { authOptions, signInEnabled } from './auth'
import { baseMetadata, bookingUrl, siteUrl } from './metadata'

/** Login pages are utility pages: never indexed (and left out of the sitemap). */
export function loginMetadata(locale: Locale): Metadata {
  return {
    ...baseMetadata(locale, '/login', bookingUrl),
    title: t(login.metaTitle, locale),
    robots: { index: false, follow: false }
  }
}

/** Name of the signed-in guest, if any. Never throws (missing secret, Sanity down, …). */
export async function loginUser(): Promise<string | null> {
  if (!signInEnabled) return null
  try {
    const session = await getServerSession(authOptions)
    return session?.user ? session.user.name || session.user.email || '' : null
  } catch {
    return null
  }
}

export type LoginSearchParams = Promise<
  Record<string, string | string[] | undefined>
>

const first = (v: string | string[] | undefined) =>
  Array.isArray(v) ? v[0] : v

/**
 * Turns a callbackUrl (relative, or absolute as next-auth sends it) into a same-origin path.
 * Anything else (other hosts, protocol-relative `//x`, `/\x`, non-http schemes, the login page
 * itself, API routes) returns null so the caller falls back to a safe default.
 */
export function safeCallbackPath(
  raw: string | undefined | null,
  allowedHosts: string[]
): string | null {
  if (!raw || raw.length > 2048) return null
  let url: URL
  try {
    url = new URL(raw, 'http://farsha.local')
  } catch {
    return null
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return null
  const relative = url.host === 'farsha.local'
  if (relative) {
    // Reject protocol-relative and backslash tricks before URL normalised them away.
    if (!raw.startsWith('/') || raw.startsWith('//') || raw.startsWith('/\\'))
      return null
  } else if (!allowedHosts.includes(url.host)) {
    return null
  }
  const path = url.pathname
  // Dot segments can normalise `/.//evil.com` into `//evil.com`: validate the output too.
  if (!path.startsWith('/') || path.startsWith('//') || path.includes('\\'))
    return null
  if (
    /^\/(ar\/)?login\/?$/.test(path) ||
    path.startsWith('/api/') ||
    path.startsWith('/studio')
  )
    return null
  return `${path}${url.search}${url.hash}`
}

/** next-auth error codes → one of a few friendly, bilingual messages (never echo the raw value). */
export function loginErrorKey(code: string | undefined): LoginError | null {
  if (!code) return null
  switch (code) {
    case 'AccessDenied':
      return 'denied'
    case 'OAuthAccountNotLinked':
      return 'linked'
    case 'SessionRequired':
      return 'required'
    case 'Configuration':
    case 'configuration':
      return 'unavailable'
    default:
      return 'generic'
  }
}

async function allowedHosts() {
  const h = await headers()
  const hosts = [h.get('x-forwarded-host'), h.get('host')]
  for (const base of [siteUrl, bookingUrl, process.env.NEXTAUTH_URL]) {
    try {
      if (base) hosts.push(new URL(base).host)
    } catch {}
  }
  return hosts.filter((x): x is string => Boolean(x))
}

export type LoginState = {
  /** Where "Continue as guest" goes (never a protected page that would bounce back here). */
  guestHref: string
  /** Where Google sends the guest after signing in. */
  callbackPath: string
  error: LoginError | null
}

/**
 * Reads ?callbackUrl= and ?error= for /login and /ar/login.
 * next-auth's error redirects drop callbackUrl, so the next-auth callback-url cookie is the fallback.
 * Guests who came from the Arabic site are forwarded from /login to /ar/login with the query intact.
 */
export async function resolveLogin(
  locale: Locale,
  searchParams: LoginSearchParams
): Promise<LoginState> {
  const params = await searchParams
  const hosts = await allowedHosts()
  const errorCode = first(params.error)
  let callback = safeCallbackPath(first(params.callbackUrl), hosts)
  if (!callback && errorCode) {
    // Only next-auth's error redirects need the cookie (they drop callbackUrl); a stale cookie
    // must not steer a plain /login visit.
    const jar = await cookies()
    const cookie =
      jar.get('__Secure-next-auth.callback-url')?.value ??
      jar.get('next-auth.callback-url')?.value
    callback = safeCallbackPath(cookie, hosts)
  }

  if (locale === 'en' && callback && /^\/ar(\/|$|\?|#)/.test(callback)) {
    const q = new URLSearchParams({ callbackUrl: callback })
    if (errorCode) q.set('error', errorCode.slice(0, 64))
    redirect(`/ar/login?${q.toString()}`)
  }

  const fallback = localePath(locale, '/reservations')
  const error = loginErrorKey(errorCode)
  return {
    // After sign-in, "/" (this page) sends admins to their dashboard and guests on to booking.
    callbackPath: callback ?? localePath(locale, '/'),
    // Protected pages (/users/…) would only bounce a guest straight back here.
    guestHref:
      callback && error !== 'required' && !callback.startsWith('/users')
        ? callback
        : fallback,
    error
  }
}
