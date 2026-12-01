import type { Review, ReviewCardItem } from '../models/review'
import { safeFetch, sanityClient } from './sanity'
import * as queries from './sanityQueries'

export type SiteSettings = {
  hoursEn?: string
  hoursAr?: string
  phone?: string
  whatsapp?: string
  email?: string
  mapUrl?: string
  noticeEn?: string
  noticeAr?: string
}

export async function getUserData(userId: string) {
  if (!sanityClient) return null
  return sanityClient.fetch(queries.getUserDataQuery, { userId }, { cache: 'no-store' })
}

/** Approved guest reviews from Sanity (empty list when Sanity is unreachable). */
export async function getApprovedReviews(): Promise<ReviewCardItem[]> {
  const reviews = await safeFetch<Review[]>(queries.getApprovedReviewsQuery, {}, [])
  return reviews.map(review => ({
    id: review._id,
    quote: review.message,
    name: review.name,
    rating: review.rating
  }))
}

/** Editable venue details (hours, phone…) from the Sanity "Site settings" document. */
export async function getSiteSettings(): Promise<SiteSettings> {
  return safeFetch<SiteSettings>(queries.getSiteSettingsQuery, {}, {})
}
