/** Server-only secrets for bookings: the guest's cancel link token and the hashed IP used for rate limits. */
import { createHash, createHmac, timingSafeEqual } from 'node:crypto'

export const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/

/** HMAC of the booking UUID: unguessable without the secret, and nothing extra to store. */
export const cancelToken = (id: string, secret: string) => createHmac('sha256', secret).update(`cancel:${id}`).digest('base64url').slice(0, 32)

export function validCancelToken(id: unknown, token: unknown, secret: string): id is string {
  if (!secret || typeof id !== 'string' || typeof token !== 'string' || !UUID_RE.test(id)) return false
  const a = Buffer.from(cancelToken(id, secret))
  const b = Buffer.from(token)
  return a.length === b.length && timingSafeEqual(a, b)
}

/** The admin's Confirm / Decline link. A different HMAC purpose than the guest's, so a guest link can never approve itself. */
export const reviewToken = (id: string, secret: string) => createHmac('sha256', secret).update(`review:${id}`).digest('base64url').slice(0, 32)

export function validReviewToken(id: unknown, token: unknown, secret: string): id is string {
  if (!secret || typeof id !== 'string' || typeof token !== 'string' || !UUID_RE.test(id)) return false
  const a = Buffer.from(reviewToken(id, secret))
  const b = Buffer.from(token)
  return a.length === b.length && timingSafeEqual(a, b)
}

/** Salted so the stored value can't be turned back into the guest's IP. */
export const hashIp = (ip: string, secret: string) => createHash('sha256').update(`${secret}:${ip}`).digest('hex').slice(0, 24)
