import type { DocumentActionComponent } from 'sanity'

/** "Review request" on a pending booking: opens the website's Confirm / Decline page (that page emails the guest). */
export const reviewBookingAction: DocumentActionComponent = props => {
  const doc = (props.published ?? props.draft) as { status?: string; reviewUrl?: string } | null
  if (doc?.status !== 'pending' || !doc.reviewUrl) return null
  const url = doc.reviewUrl
  return { label: 'Review request (confirm / decline)', tone: 'primary', onHandle: () => void window.open(url, '_blank', 'noopener') }
}
