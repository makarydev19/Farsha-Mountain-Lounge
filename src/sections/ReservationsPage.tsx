import Image from 'next/image'
import type { Locale } from '@/src/content/site'
import { farshas, links, localePath, reservations, t, ui } from '@/src/content/site'
import MotionRoot from '../components/motion/MotionRoot'
import HangingSign from '../components/ui/HangingSign'
import SectionLabel from '../components/ui/SectionLabel'
import { ArrowIcon, FacebookIcon, InstagramIcon } from '../components/ui/Icons'

/** Beach Lounge reservations: online booking is "coming soon" (as on the previous site). */
export default function ReservationsPage({ locale }: { locale: Locale }) {
  return (
    <>
      <section data-hero className='relative isolate flex min-h-[78svh] items-end overflow-hidden bg-cave text-cream'>
        <div data-hero-media className='absolute inset-0 -z-10'>
          <Image src='/assets/BEACHbg.jpg' alt={t({ en: 'Hand-painted “Beach” sign with a lantern on Farsha beach', ar: 'يافطة «Beach» مرسومة بالإيد وفانوس على بيتش فرشة' }, locale)} fill priority sizes='100vw' className='object-cover' />
          <div className='absolute inset-0 bg-[linear-gradient(180deg,rgb(10_4_2/0.55),rgb(10_4_2/0.2)_40%,rgb(10_4_2/0.85))]' />
        </div>
        <div className='wrap pt-28 pb-14'>
          <p data-hero-item className='eyebrow text-cream/85'>{t(reservations.label, locale)}</p>
          <h1 data-hero-item className='display mt-3 max-w-3xl text-[3.2rem] sm:text-7xl lg:text-8xl'>
            {t(reservations.title, locale)}
          </h1>
          <p data-hero-line className='hand mt-4 inline-block -rotate-1 rounded bg-amber px-4 py-1 text-3xl text-[#2a1c14]'>
            {t(reservations.soon, locale)}
          </p>
        </div>
      </section>

      <section className='section grain bg-paper'>
        <div className='wrap grid gap-16 lg:grid-cols-2 lg:gap-20'>
          <div>
            <SectionLabel>{t(farshas.beach.name, locale)}</SectionLabel>
            <p data-reveal='up' className='mt-8 max-w-xl text-2xl leading-snug'>
              {t(reservations.meanwhile, locale)}
            </p>
            <div data-reveal='up' className='mt-8 flex flex-wrap gap-3'>
              <a href={links.instagram} target='_blank' rel='noreferrer' className='btn btn-accent'>
                <InstagramIcon width={20} height={20} /> {t(reservations.bookIg, locale)}
              </a>
              <a href={links.facebook} target='_blank' rel='noreferrer' className='btn btn-ghost'>
                <FacebookIcon width={20} height={20} /> {t(reservations.bookFb, locale)}
              </a>
            </div>
            <a data-reveal='up' href={localePath(locale)} className='mt-12 inline-flex items-center gap-2 font-semibold underline decoration-2 underline-offset-4'>
              <ArrowIcon width={18} height={18} className='-scale-x-100 rtl:scale-x-100' /> {t(ui.home, locale)}
            </a>
          </div>
          <div className='rounded-md bg-sand px-5 pt-4 pb-10 text-[#2a1c14] sm:px-8'>
            <p data-reveal='up' className='eyebrow mt-4 opacity-75'>{t(farshas.beach.rulesTitle, locale)}</p>
            <ul className='mt-2 grid gap-4'>
              {farshas.beach.rules.map((rule, i) => (
                <HangingSign key={rule.title.en} title={rule.title} body={rule.body} index={i} variant='driftwood' locale={locale} />
              ))}
            </ul>
          </div>
        </div>
      </section>
      <MotionRoot />
    </>
  )
}
