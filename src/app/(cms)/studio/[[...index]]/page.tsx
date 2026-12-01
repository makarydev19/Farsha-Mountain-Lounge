import Studio from './Studio'

export const dynamic = 'force-static'
export { metadata, viewport } from 'next-sanity/studio'

export default function StudioPage() {
  if (!process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || !process.env.NEXT_PUBLIC_SANITY_DATASET) {
    return (
      <main style={{ fontFamily: 'system-ui', padding: 32, maxWidth: 560, lineHeight: 1.6 }}>
        <h1>Sanity Studio is not configured</h1>
        <p>
          Set <code>NEXT_PUBLIC_SANITY_PROJECT_ID</code> and <code>NEXT_PUBLIC_SANITY_DATASET</code> in
          the environment (see README) and redeploy to edit reviews and site settings here.
        </p>
      </main>
    )
  }
  return <Studio />
}
