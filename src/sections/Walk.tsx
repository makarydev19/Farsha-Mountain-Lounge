import Image from 'next/image'
import type { Locale } from '@/src/content/site'
import { t, walk } from '@/src/content/site'
import SectionLabel from '../components/ui/SectionLabel'

const tilts = [-2, 1.5, -1, 2.2, -1.6, 1, -2.4, 1.8]

/**
 * "Walk down": the gallery as a walk down the cliff, ordered from morning sea to the last lantern.
 * Desktop (≥1024, motion allowed): pinned horizontal scrub, background goes from sand to night.
 * Touch / small screens / reduced motion: native horizontal scroll-snap, no pin.
 */
export default function Walk({ locale }: { locale: Locale }) {
  return (
    <section id='walk' data-walk className='relative overflow-hidden bg-[#f3e9d7] text-[#2a1c14]'>
      <div data-walk-pin className='flex flex-col justify-center py-20 lg:min-h-[100svh] lg:pt-24 lg:pb-6'>
        <div className='wrap'>
          <SectionLabel>{t(walk.label, locale)}</SectionLabel>
          <div className='mt-5 flex flex-wrap items-end justify-between gap-4'>
            <h2 data-split className='display balance max-w-4xl text-[clamp(2.6rem,5.4vw,5rem)]'>
              {t(walk.title, locale)}
            </h2>
            <p data-reveal='up' className='hand max-w-xs text-2xl opacity-80'>
              <span className='hidden lg:inline'>{t(walk.hint, locale)}</span>
              <span className='lg:hidden'>{t(walk.hintTouch, locale)}</span>
            </p>
          </div>
        </div>

        <div data-walk-viewport className='snap-row mt-10 overflow-x-auto lg:mt-4'>
          <ul
            data-walk-track
            className='flex w-max items-center gap-6 px-[max(1rem,calc((100vw-82rem)/2+3rem))] py-8 lg:gap-12 lg:py-6'
            style={{ backgroundImage: 'linear-gradient(var(--walk-dir, 90deg), rgb(243 233 215 / 0) 0%, rgb(232 216 188 / 0) 30%, rgb(110 55 30 / 0.55) 58%, rgb(20 8 6 / 0.96) 78%)' }}
          >
            {walk.shots.map((shot, i) => {
              const ratio = shot.w / shot.h
              const mobileVw = ratio > 1.2 ? 86 : 72
              return (
                <li key={shot.src} className='shrink-0'>
                  <figure
                    className='polaroid relative w-[var(--mw)] lg:h-[max(16rem,calc(100svh-30rem))] lg:w-auto'
                    style={{ ['--tilt' as string]: `${tilts[i % tilts.length]}deg`, ['--mw' as string]: `${mobileVw}vw` }}
                  >
                    <div className='relative overflow-hidden bg-[#2a1c14] lg:h-full' style={{ aspectRatio: String(ratio) }}>
                      <Image
                        src={shot.src}
                        alt={t(shot.alt, locale)}
                        fill
                        sizes={`(min-width: 1024px) ${Math.round(52 * ratio)}vh, ${mobileVw}vw`}
                        className='object-cover'
                      />
                    </div>
                    <figcaption className='hand absolute inset-x-2 bottom-1.5 truncate text-center text-xl text-[#2a1c14]'>
                      {t(shot.caption, locale)}
                    </figcaption>
                  </figure>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </section>
  )
}
