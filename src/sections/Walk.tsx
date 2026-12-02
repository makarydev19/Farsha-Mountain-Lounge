import { Fragment, type CSSProperties } from 'react'
import Image from 'next/image'
import type { Locale } from '@/src/content/site'
import { t, walk } from '@/src/content/site'
import { cn } from '@/src/libs/utils'
import SectionLabel from '../components/ui/SectionLabel'
import PauseOffscreen from '../components/motion/PauseOffscreen'
import WalkLightbox from './WalkLightbox'

const tilts = [-2.2, 1.6, -1.2, 2.4, -1.8, 1.1, -2.6, 1.9]
const nudges = ['0.75rem', '2.75rem', '1.5rem', '3.75rem', '0.25rem', '2.25rem']

/** Width of a shot: `mw` is a share of the phone column, `dw` a fluid desktop width. */
function frame(ratio: number) {
  if (ratio >= 1.6) return { mw: 61, dw: 'clamp(22rem, 34vw, 34rem)', vw: 34 }
  if (ratio > 1.2) return { mw: 62, dw: 'clamp(19rem, 30vw, 30rem)', vw: 30 }
  if (ratio > 0.9) return { mw: 60, dw: 'clamp(15rem, 25vw, 25rem)', vw: 25 }
  return { mw: 57, dw: 'clamp(15rem, 24vw, 24rem)', vw: 24 }
}

const pad = (n: number) => String(n).padStart(2, '0')

/**
 * "Walk down": the gallery as a walk down the cliff stairs, from morning sea to the last lantern.
 * A rope-and-treads spine runs down the section (centre on desktop, start edge on phones); the
 * polaroids are taped to it and step down alternately either side, each swinging in from its
 * tape. A brass lantern rides down the rope with you (CSS sticky). Painted signs mark the
 * chapters. Plain vertical scroll everywhere: no pin, no scroll-jacking. Tap/click opens the
 * lightbox. Colours stay the cream sand palette in Day and Night.
 */
export default function Walk({ locale }: { locale: Locale }) {
  const total = walk.shots.length
  const signAt = new Map(walk.signs.map(s => [s.at, s]))
  // Every step gets its own grid row (otherwise auto-placement pairs left/right shots in one row),
  // so the negative top margin can tuck each shot up beside the previous one.
  let row = 0

  return (
    <section id='walk' data-walk className='walk relative overflow-x-clip bg-[#f3e9d7] py-20 text-[#2a1c14] lg:pt-28 lg:pb-24'>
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

        <ol data-walk-stairs className='walk-stairs mt-6 lg:mt-10'>
          <PauseOffscreen as='li' aria-hidden className='walk-spine'>
            <span className='walk-rope' />
            <span className='walk-treads' />
            <span className='walk-lantern'>
              <span data-walk-lantern className='relative block origin-top'>
                <span className='glow-dot flicker absolute top-[38%] left-1/2 size-28 -translate-x-1/2 -translate-y-1/2 lg:size-40' />
                <Lantern />
              </span>
            </span>
          </PauseOffscreen>

          {walk.shots.map((shot, i) => {
            const ratio = shot.w / shot.h
            const prev = walk.shots[i - 1]
            // phones: tuck less around short (landscape) frames so the side captions stay clear
            const afterShort = prev ? prev.w / prev.h > 1.2 : false
            const { mw, dw, vw } = frame(ratio)
            const side = i % 2 === 0 ? 'a' : 'b'
            const sign = signAt.get(i)
            const caption = t(shot.caption, locale)
            const signRow = sign ? ++row : 0
            const shotRow = ++row
            const endRow = i === total - 1 ? ++row : 0
            const style = {
              gridRow: shotRow,
              '--mw': `${mw}%`,
              '--dw': dw,
              '--nudge': nudges[i % nudges.length],
              '--free': `${((100 - mw) / mw) * 100}%`,
              '--tilt': `${tilts[i % tilts.length]}deg`,
              // short (landscape) frames: keep the side caption clear of the next shot tucked below
              '--cap-top': ratio > 1.2 ? '1.85rem' : '30%',
              '--lap-m': afterShort ? '0.2rem' : ratio > 1.2 ? '0.9rem' : undefined,
              // desktop: tuck up beside the previous shot by a third of its height, so a shot never
              // reaches the one above it in its own column (short landscape frames included)
              '--lap-d': prev ? `calc(${frame(prev.w / prev.h).dw} / ${(prev.w / prev.h).toFixed(4)} * 0.33 + 1rem)` : undefined
            } as CSSProperties
            return (
              <Fragment key={shot.src}>
                {sign && (
                  <li aria-hidden className='walk-sign' style={{ gridRow: signRow }}>
                    <div data-reveal='sign' className='hang' style={{ rotate: i % 4 === 2 ? '-1.6deg' : '1.3deg' }}>
                      <p
                        className={cn(
                          'display px-7 pt-3.5 pb-4 text-[1.7rem] leading-none whitespace-nowrap lg:px-9 lg:text-[2.2rem]',
                          sign.variant === 'enamel' ? 'plaque plaque-screws' : 'plank',
                          locale === 'en' && 'uppercase'
                        )}
                      >
                        {t(sign.text, locale)}
                        <span className='ms-3 inline-block translate-y-[0.06em]'>↓</span>
                      </p>
                    </div>
                  </li>
                )}
                <li className='walk-shot' data-side={side} style={style}>
                  <span className='walk-tie' aria-hidden>
                    <svg viewBox='0 0 100 20' preserveAspectRatio='none'>
                      <path
                        d='M0 2 C 30 16, 70 16, 100 6'
                        fill='none'
                        stroke='currentColor'
                        strokeWidth='2.6'
                        strokeLinecap='round'
                        vectorEffect='non-scaling-stroke'
                      />
                    </svg>
                  </span>
                  <div data-walk-sway className='walk-photo'>
                    <figure data-reveal='hang' className='polaroid walk-frame relative'>
                      <span className='walk-tape' aria-hidden />
                      <button
                        type='button'
                        data-walk-open={i}
                        aria-haspopup='dialog'
                        aria-label={`${t(walk.open, locale)}: ${caption}`}
                        className='walk-open'
                        style={{ aspectRatio: String(ratio) }}
                      >
                        <Image
                          src={shot.src}
                          alt={t(shot.alt, locale)}
                          fill
                          sizes={`(min-width: 1024px) ${vw}vw, ${Math.round(mw * 0.86)}vw`}
                          className='object-cover'
                        />
                      </button>
                      <span className='walk-num hand' aria-hidden>
                        {pad(i + 1)}
                      </span>
                      <figcaption className='walk-caption hand'>{caption}</figcaption>
                    </figure>
                  </div>
                </li>
                {i === total - 1 && (
                  <li className='walk-end' style={{ gridRow: endRow }}>
                    <p data-reveal='up' className='plaque plaque-screws hand max-w-[22rem] px-7 py-4 text-center text-[1.6rem] leading-tight lg:max-w-none lg:text-[1.9rem]'>
                      {t(walk.end, locale)}
                    </p>
                  </li>
                )}
              </Fragment>
            )
          })}
        </ol>
      </div>

      <WalkLightbox
        shots={walk.shots.map(s => ({ src: s.src, w: s.w, h: s.h, alt: t(s.alt, locale), caption: t(s.caption, locale) }))}
        labels={{ close: t(walk.close, locale), prev: t(walk.prev, locale), next: t(walk.next, locale), step: t(walk.step, locale) }}
        rtl={locale === 'ar'}
      />
    </section>
  )
}

/** Pierced brass lantern, hanging from a hook that slides down the rope. */
function Lantern() {
  return (
    <svg viewBox='0 0 40 76' className='relative block h-[4.4rem] w-auto lg:h-[6.6rem]' aria-hidden>
      <defs>
        <linearGradient id='walk-brass' x1='0' x2='1'>
          <stop offset='0' stopColor='#6b4a22' />
          <stop offset='0.45' stopColor='#e6c487' />
          <stop offset='1' stopColor='#7a5232' />
        </linearGradient>
        <radialGradient id='walk-flame' cx='0.5' cy='0.6' r='0.65'>
          <stop offset='0' stopColor='#fff1c9' />
          <stop offset='0.45' stopColor='#f2a93b' />
          <stop offset='1' stopColor='#a5521b' />
        </radialGradient>
      </defs>
      <path d='M20 0v7' stroke='#8a6640' strokeWidth='2' />
      <circle cx='20' cy='9.5' r='3' fill='none' stroke='url(#walk-brass)' strokeWidth='2' />
      <path d='M9 22c1-7 6-10 11-10s10 3 11 10Z' fill='url(#walk-brass)' />
      <rect x='7.5' y='21' width='25' height='4' rx='1.2' fill='url(#walk-brass)' />
      <path d='M9.5 25h21l-3 26h-15Z' fill='url(#walk-flame)' />
      <path
        d='M15 25l-1.6 26M25 25l1.6 26M20 25v26M10 33h20M11 42h18M13.5 29l3 4-3 4 3 5-3 4M26.5 29l-3 4 3 4-3 5 3 4'
        stroke='#6b4a22'
        strokeWidth='1.3'
        fill='none'
        opacity='0.85'
      />
      <rect x='11' y='50.5' width='18' height='4' rx='1.2' fill='url(#walk-brass)' />
      <path d='M14 54.5h12L20 66Z' fill='url(#walk-brass)' />
      <circle cx='20' cy='68.5' r='2.2' fill='url(#walk-brass)' />
    </svg>
  )
}
