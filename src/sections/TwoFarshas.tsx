import Image from 'next/image'
import type { Locale } from '@/src/content/site'
import { farshas, t } from '@/src/content/site'
import HangingSign from '../components/ui/HangingSign'
import SectionLabel from '../components/ui/SectionLabel'
import PauseOffscreen from '../components/motion/PauseOffscreen'
import { BarIcon, CushionIcon, TrayIcon, WaveIcon } from '../components/ui/Icons'

const serviceIcons = { bar: BarIcon, outdoor: CushionIcon, waterfront: WaveIcon, service: TrayIcon }

function Venue({ locale, which }: { locale: Locale; which: 'mountain' | 'beach' }) {
  const v = farshas[which]
  const night = which === 'mountain'
  return (
    <article
      data-venue={which}
      className={
        night
          ? 'venue-mountain grain relative overflow-hidden bg-cave text-[#f6e7cf] [--grain-opacity:0.5]'
          : 'venue-beach grain relative overflow-hidden bg-sand text-[#2a1c14] [--grain-opacity:1]'
      }
    >
      {night && (
        <PauseOffscreen aria-hidden className='pointer-events-none absolute inset-0'>
          <span className='glow-dot flicker absolute top-[12%] size-64 opacity-30 ltr:right-[8%] rtl:left-[8%]' />
          <span className='glow-dot flicker-slow absolute bottom-[10%] size-80 opacity-20 ltr:left-[30%] rtl:right-[30%]' />
        </PauseOffscreen>
      )}
      <div className='wrap relative grid gap-12 py-20 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16 lg:py-28'>
        <div className={night ? '' : 'lg:order-2'}>
          <p data-reveal='up' className={night ? 'hand text-amber text-3xl' : 'hand text-sea-deep text-3xl'}>
            {t(v.when, locale)}
          </p>
          <h3 data-split className='display mt-1 text-[3.4rem] sm:text-7xl lg:text-8xl'>
            {t(v.name, locale)}
          </h3>
          <p data-reveal='up' className='mt-4 max-w-md text-xl opacity-90'>
            {t(v.intro, locale)}
          </p>
          <figure data-reveal='polaroid' className='polaroid tape relative mt-10 max-w-md [--tilt:-2deg]'>
            <div className='relative aspect-[4/5] overflow-hidden'>
              <Image src={v.image} alt={t(v.imageAlt, locale)} fill sizes='(min-width: 1024px) 28rem, 90vw' className='object-cover' />
            </div>
          </figure>
        </div>
        <div className={night ? '' : 'lg:order-1'}>
          <p data-reveal='up' className='eyebrow opacity-75'>
            {t(v.rulesTitle, locale)}
          </p>
          <ul className='mt-4 grid gap-4 sm:gap-6'>
            {v.rules.map((rule, i) => (
              <HangingSign
                key={rule.title.en}
                title={rule.title}
                body={rule.body}
                index={i}
                variant={night ? 'enamel' : 'driftwood'}
                locale={locale}
              />
            ))}
          </ul>
        </div>
      </div>
    </article>
  )
}

export default function TwoFarshas({ locale }: { locale: Locale }) {
  return (
    <section id='farsha' className='relative'>
      <div className='grain bg-paper section !pb-14'>
        <div className='wrap'>
          <SectionLabel>{t(farshas.label, locale)}</SectionLabel>
          <h2 data-split className='display h-section balance mt-6 max-w-5xl'>
            {t(farshas.title, locale)}
          </h2>
          <ul className='mt-12 grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-6'>
            {farshas.services.items.map((item, i) => {
              const Icon = serviceIcons[item.id]
              return (
                <li
                  key={item.id}
                  data-reveal='up'
                  className='border-line flex flex-col items-center gap-3 rounded-[50%/46%] border-2 px-4 py-6 text-center'
                  style={{ rotate: `${[-2, 1.5, -1, 2][i]}deg` }}
                >
                  <Icon width={44} height={44} className='text-accent-ink' />
                  <span className='display text-xl sm:text-2xl'>{t(item.label, locale)}</span>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
      {/* The venue that matches the current Day/Night mode comes first. */}
      <div className='venues flex flex-col'>
        <Venue locale={locale} which='mountain' />
        <Venue locale={locale} which='beach' />
      </div>
    </section>
  )
}
