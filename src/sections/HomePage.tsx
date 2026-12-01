import type { Locale } from '@/src/content/site'
import { getApprovedReviews, getSiteSettings } from '@/src/libs/apis'
import MotionRoot from '../components/motion/MotionRoot'
import Hero from './Hero'
import PaintedWords from './PaintedWords'
import Story from './Story'
import TwoFarshas from './TwoFarshas'
import Walk from './Walk'
import Notes from './Notes'
import FindUs from './FindUs'

export default async function HomePage({ locale }: { locale: Locale }) {
  const [reviews, settings] = await Promise.all([getApprovedReviews(), getSiteSettings()])
  const notice = locale === 'ar' ? settings.noticeAr : settings.noticeEn
  return (
    <>
      <Hero locale={locale} notice={notice} />
      <PaintedWords />
      <Story locale={locale} />
      <TwoFarshas locale={locale} />
      <Walk locale={locale} />
      <Notes locale={locale} reviews={reviews} />
      <FindUs locale={locale} settings={settings} />
      {/* Last on purpose: runs after everything above has hydrated. */}
      <MotionRoot />
    </>
  )
}
