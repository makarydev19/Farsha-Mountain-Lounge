import HomePage from '@/src/sections/HomePage'

// Re-read approved reviews / site settings from Sanity at most every 5 minutes.
export const revalidate = 300

export default function Page() {
  return <HomePage locale='en' />
}
