import { createClient, type SanityClient } from 'next-sanity'

export const sanityProjectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID
export const sanityDataset = process.env.NEXT_PUBLIC_SANITY_DATASET
export const sanityApiVersion = '2025-01-01'

/** True when the public Sanity env vars are present. Everything Sanity-backed degrades gracefully without them. */
export const sanityConfigured = Boolean(sanityProjectId && sanityDataset)

/** Read client (CDN in production). `null` when Sanity is not configured. */
export const sanityClient: SanityClient | null = sanityConfigured
  ? createClient({
      projectId: sanityProjectId,
      dataset: sanityDataset,
      apiVersion: sanityApiVersion,
      useCdn: process.env.NODE_ENV === 'production'
    })
  : null

/** Write client (server only, uses SANITY_STUDIO_TOKEN). `null` when not configured. */
export const sanityWriteClient: SanityClient | null =
  sanityConfigured && process.env.SANITY_STUDIO_TOKEN
    ? createClient({
        projectId: sanityProjectId,
        dataset: sanityDataset,
        apiVersion: sanityApiVersion,
        useCdn: false,
        token: process.env.SANITY_STUDIO_TOKEN
      })
    : null

/** Fetch with a hard timeout so builds never hang when Sanity is unreachable. */
export async function safeFetch<T>(
  query: string,
  params: Record<string, unknown> = {},
  fallback: T,
  timeoutMs = 6000
): Promise<T> {
  if (!sanityClient) return fallback
  try {
    const result = await Promise.race([
      sanityClient.fetch<T>(query, params),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('Sanity request timed out')), timeoutMs)
      )
    ])
    return result ?? fallback
  } catch (error) {
    console.warn('[sanity] falling back to local content:', (error as Error).message)
    return fallback
  }
}
