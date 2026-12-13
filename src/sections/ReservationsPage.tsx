import Image from 'next/image'
import type { Locale } from '@/src/content/site'
import { booking, farshas, placeholders, reservations, t } from '@/src/content/site'
import { bookingOpen } from '@/src/libs/booking/server'
import { getSiteSettings } from '@/src/libs/apis'
import MotionRoot from '../components/motion/MotionRoot'
import HangingSign from '../components/ui/HangingSign'
import SectionLabel from '../components/ui/SectionLabel'
import BookingForm, { OtherWays } from '../components/forms/BookingForm'

/** Beach Lounge reservations: online booking form (no login, no payment) + the beach rules. */
export default async function ReservationsPage({ locale }: { locale: Locale }) {
  const settings = await getSiteSettings()
  const whatsapp = settings.whatsapp ?? placeholders.whatsapp

  return (
    <>
      <section data-hero className='relative isolate flex min-h-[64svh] items-end overflow-hidden bg-cave text-cream'>
        <div data-hero-media className='absolute inset-0 -z-10'>
          <div data-hero-zoom className='absolute inset-0'>
            <Image src='/assets/BEACHbg.jpg' alt={t({ en: 'Hand-painted “Beach” sign with a lantern on Farsha beach', ar: 'يافطة «Beach» مرسومة بالإيد وفانوس على بيتش فرشة' }, locale)} fill priority sizes='100vw' className='object-cover' />
          </div>
          <div className='absolute inset-0 bg-[linear-gradient(180deg,rgb(7_11_36/0.55),rgb(7_11_36/0.2)_40%,rgb(7_11_36/0.85))]' />
        </div>
        {/* landing: the tide washes off the beach (only rendered visible while motion is on) */}
        <div data-tide aria-hidden className='tide pointer-events-none absolute inset-0 z-[70]'>
          <svg viewBox='0 0 1440 80' preserveAspectRatio='none' className='absolute inset-x-0 -top-[79px] h-20 w-full'>
            <path d='M0 80V40c120-30 240-30 360 0s240 30 360 0 240-30 360 0 240 30 360 0v40Z' fill='var(--color-navy)' />
            <path d='M0 40c120-30 240-30 360 0s240 30 360 0 240-30 360 0 240 30 360 0' fill='none' stroke='var(--color-bone)' strokeWidth='4' />
          </svg>
        </div>
        <div className='wrap pt-28 pb-12'>
          <p data-hero-item className='eyebrow text-cream/85'>{t(reservations.label, locale)}</p>
          <h1 data-hero-words className='display mt-3 max-w-3xl text-[3.2rem] sm:text-7xl lg:text-8xl'>
            {t(reservations.title, locale)}
          </h1>
          <p data-hero-sticker className='hand mt-4 inline-block -rotate-1 rounded bg-amber px-4 py-1 text-3xl text-[#151d4a]'>
            {t(reservations.tagline, locale)}
          </p>
          <p data-hero-item className='mt-5 max-w-xl text-lg leading-relaxed text-cream/90'>
            {t(reservations.intro, locale)}
          </p>
        </div>
      </section>

      <section id='book' className='section grain bg-paper'>
        <div className='wrap grid grid-cols-1 gap-14 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16'>
          <div>
            <SectionLabel>{t(farshas.beach.name, locale)}</SectionLabel>
            <div className='mt-8'>
              {bookingOpen() ? (
                <BookingForm locale={locale} whatsapp={whatsapp} />
              ) : (
                <div className='tape relative rounded-md bg-bone px-5 pt-10 pb-8 text-[#151d4a] shadow-[0_18px_34px_-18px_rgb(0_0_0/0.65)] sm:px-8'>
                  <p className='hand text-3xl text-[#23306b]'>{t(booking.comingSoonTitle, locale)}</p>
                  <p className='mt-4 max-w-xl text-lg leading-relaxed'>{t(booking.comingSoonBody, locale)}</p>
                  <OtherWays locale={locale} whatsapp={whatsapp} className='mt-6 text-[#151d4a] [&_.btn-accent]:bg-[#23306b] [&_.btn-accent]:text-white' />
                </div>
              )}
            </div>
          </div>

          <div className='space-y-12'>
            <div>
              <p data-reveal='up' className='eyebrow opacity-75'>{t(farshas.beach.rulesTitle, locale)}</p>
              <ul className='mt-2 grid gap-4'>
                {farshas.beach.rules.map((rule, i) => (
                  <HangingSign key={rule.title.en} title={rule.title} body={rule.body} index={i} variant='driftwood' locale={locale} />
                ))}
              </ul>
            </div>

            <div data-reveal='up'>
              <h2 className='display text-3xl sm:text-4xl'>{t(reservations.otherWays, locale)}</h2>
              <p className='mt-3 max-w-md leading-relaxed text-ink-soft'>{t(reservations.otherWaysBody, locale)}</p>
              <OtherWays locale={locale} whatsapp={whatsapp} className='mt-5' />
            </div>
          </div>
        </div>
      </section>
      <MotionRoot />
    </>
  )
}
