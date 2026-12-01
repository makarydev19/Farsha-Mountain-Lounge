import HomePage from '@/src/sections/HomePage'

export const revalidate = 300

export default function Page() {
  return <HomePage locale='ar' />
}
