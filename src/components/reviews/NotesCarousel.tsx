'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { Locale } from '@/src/content/site'
import type { ReviewCardItem } from '@/src/models/review'
import { StarIcon } from '../ui/Icons'

const tilts = [-2.5, 1.8, -1, 2.4, -1.8, 1.2]
const pins = ['#d9481c', '#1f8fae', '#23306b', '#c2266e']
const INTERVAL = 4500
const RESUME_AFTER_TOUCH = 8000

const copy = {
  en: {
    label: 'Guest notes',
    prev: 'Previous note',
    next: 'Next note',
    pause: 'Pause auto-scroll',
    play: 'Play auto-scroll',
    goTo: (n: number, total: number) => `Note ${n} of ${total}`
  },
  ar: {
    label: 'ملاحظات الضيوف',
    prev: 'الملاحظة السابقة',
    next: 'الملاحظة التالية',
    pause: 'إيقاف التمرير التلقائي',
    play: 'تشغيل التمرير التلقائي',
    goTo: (n: number, total: number) => `ملاحظة ${n} من ${total}`
  }
} as const

/**
 * Guest notes as a swipeable row that advances on its own. Native scroll-snap does the
 * swiping (so touch feels like the phone), a timer nudges it to the next note, and it pauses
 * on hover, focus, touch, when off screen, when the tab is hidden, and when the visitor asks
 * (WCAG 2.2.2). Reduced motion: no autoplay, instant jumps.
 */
export default function NotesCarousel({ locale, reviews }: { locale: Locale; reviews: ReviewCardItem[] }) {
  const c = copy[locale] ?? copy.en
  const listRef = useRef<HTMLUListElement>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [reduced, setReduced] = useState(false)
  const hover = useRef(false)
  const focus = useRef(false)
  const visible = useRef(false)
  const touchedAt = useRef(0)
  const total = reviews.length

  // Scroll so that item i sits at the start edge of the row (works in LTR and RTL).
  const goTo = useCallback(
    (i: number) => {
      const list = listRef.current
      const item = list?.children[i] as HTMLElement | undefined
      if (!list || !item) return
      const rtl = getComputedStyle(list).direction === 'rtl'
      const lr = list.getBoundingClientRect()
      const ir = item.getBoundingClientRect()
      const pad = parseFloat(getComputedStyle(list)[rtl ? 'paddingRight' : 'paddingLeft']) || 0
      const delta = rtl ? ir.right - (lr.right - pad) : ir.left - (lr.left + pad)
      list.scrollBy({ left: delta, behavior: reduced ? 'auto' : 'smooth' })
    },
    [reduced]
  )

  // Track which note is at the start edge.
  useEffect(() => {
    const list = listRef.current
    if (!list) return
    let raf = 0
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const rtl = getComputedStyle(list).direction === 'rtl'
        const lr = list.getBoundingClientRect()
        let best = 0
        let bestDist = Infinity
        Array.from(list.children).forEach((el, i) => {
          const r = el.getBoundingClientRect()
          const d = Math.abs(rtl ? lr.right - r.right : r.left - lr.left)
          if (d < bestDist) {
            bestDist = d
            best = i
          }
        })
        // At the very end of the row the last notes can't reach the start edge.
        const max = list.scrollWidth - list.clientWidth
        if (Math.abs(list.scrollLeft) >= max - 4) best = total - 1
        setIndex(best)
      })
    }
    list.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      list.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [total])

  // Reduced motion + visibility of the section.
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReduced(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    const io = new IntersectionObserver(([e]) => (visible.current = e.isIntersecting), { threshold: 0.35 })
    if (rootRef.current) io.observe(rootRef.current)
    return () => {
      mq.removeEventListener('change', sync)
      io.disconnect()
    }
  }, [])

  // Autoplay.
  useEffect(() => {
    if (!playing || reduced || total < 2) return
    const id = window.setInterval(() => {
      if (document.hidden || hover.current || focus.current || !visible.current) return
      if (Date.now() - touchedAt.current < RESUME_AFTER_TOUCH) return
      goTo(index >= total - 1 ? 0 : index + 1)
    }, INTERVAL)
    return () => window.clearInterval(id)
  }, [playing, reduced, total, index, goTo])

  const autoplayOn = playing && !reduced && total > 1

  return (
    <div
      ref={rootRef}
      role='region'
      aria-roledescription='carousel'
      aria-label={c.label}
      className='min-w-0'
      onPointerEnter={e => e.pointerType === 'mouse' && (hover.current = true)}
      onPointerLeave={e => e.pointerType === 'mouse' && (hover.current = false)}
      // Only keyboard focus pauses for good; a tap/click focuses the button too, but that is
      // handled as an interaction (resume after RESUME_AFTER_TOUCH).
      onFocus={e => (focus.current = (e.target as HTMLElement).matches(':focus-visible'))}
      onClickCapture={() => (touchedAt.current = Date.now())}
      onBlur={e => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) focus.current = false
      }}
    >
      <ul
        ref={listRef}
        aria-live={autoplayOn ? 'off' : 'polite'}
        onTouchStart={() => (touchedAt.current = Date.now())}
        onWheel={e => Math.abs(e.deltaX) > Math.abs(e.deltaY) && (touchedAt.current = Date.now())}
        className='snap-row -mx-4 flex gap-6 overflow-x-auto px-4 pt-6 pb-8 [scroll-padding-inline:1rem] sm:-mx-6 sm:px-6 sm:[scroll-padding-inline:1.5rem]'
      >
        {reviews.map((review, i) => (
          <li
            key={review.id}
            role='group'
            aria-roledescription='slide'
            aria-label={c.goTo(i + 1, total)}
            className='note relative w-[84%] shrink-0 rounded-sm px-6 pt-8 pb-6 [scroll-snap-align:start] sm:w-[62%] lg:w-[min(46%,22rem)]'
            style={{ rotate: `${tilts[i % tilts.length]}deg` }}
          >
            <span
              aria-hidden
              className='absolute -top-2 left-1/2 size-5 -translate-x-1/2 rounded-full shadow-[0_3px_4px_rgb(0_0_0/0.35)]'
              style={{ background: `radial-gradient(circle at 35% 35%, #fff8, ${pins[i % pins.length]} 55%)` }}
            />
            <div className='flex gap-0.5 text-[#d97706]' aria-label={`${review.rating} / 5`} role='img'>
              {Array.from({ length: 5 }, (_, s) => (
                <StarIcon key={s} filled={s < review.rating} width={18} height={18} />
              ))}
            </div>
            <blockquote className='hand mt-3 line-clamp-[9] text-2xl leading-snug break-words'>{review.quote}</blockquote>
            <p className='mt-4 text-sm font-semibold text-[#5a4334]'>— {review.name}</p>
          </li>
        ))}
      </ul>

      {total > 1 && (
        <div className='mt-1 flex items-center gap-4'>
          <div className='flex gap-2'>
            <button
              type='button'
              onClick={() => goTo(index <= 0 ? total - 1 : index - 1)}
              aria-label={c.prev}
              className='grid size-11 place-items-center rounded-full border-2 border-current/40 transition-colors hover:border-current focus-visible:outline-2 focus-visible:outline-offset-2'
            >
              <Chevron className='rtl:-scale-x-100' dir='prev' />
            </button>
            <button
              type='button'
              onClick={() => goTo(index >= total - 1 ? 0 : index + 1)}
              aria-label={c.next}
              className='grid size-11 place-items-center rounded-full border-2 border-current/40 transition-colors hover:border-current focus-visible:outline-2 focus-visible:outline-offset-2'
            >
              <Chevron className='rtl:-scale-x-100' dir='next' />
            </button>
          </div>

          {/* Phones: a compact counter (dots for 7+ notes don't fit beside the buttons). */}
          <p className='flex-1 text-center text-sm font-semibold tabular-nums sm:hidden' aria-hidden>
            {index + 1} / {total}
          </p>
          <ol className='hidden flex-1 flex-wrap items-center gap-1.5 sm:flex' aria-label={c.label}>
            {reviews.map((review, i) => (
              <li key={review.id}>
                <button
                  type='button'
                  onClick={() => goTo(i)}
                  aria-label={c.goTo(i + 1, total)}
                  aria-current={i === index ? 'true' : undefined}
                  className='grid size-6 place-items-center'
                >
                  <span
                    className={`block h-2 rounded-full bg-current transition-all duration-300 ${
                      i === index ? 'w-6 opacity-90' : 'w-2 opacity-30'
                    }`}
                  />
                </button>
              </li>
            ))}
          </ol>

          {!reduced && (
            <button
              type='button'
              onClick={() => setPlaying(p => !p)}
              aria-label={playing ? c.pause : c.play}
              aria-pressed={!playing}
              className='grid size-11 place-items-center rounded-full border-2 border-current/40 transition-colors hover:border-current focus-visible:outline-2 focus-visible:outline-offset-2'
            >
              {playing ? <PauseIcon /> : <PlayIcon />}
            </button>
          )}
        </div>
      )}
    </div>
  )
}

function Chevron({ dir, className }: { dir: 'prev' | 'next'; className?: string }) {
  return (
    <svg width='20' height='20' viewBox='0 0 24 24' fill='none' aria-hidden className={className}>
      <path
        d={dir === 'prev' ? 'm15 18-6-6 6-6' : 'm9 18 6-6-6-6'}
        stroke='currentColor'
        strokeWidth='2.2'
        strokeLinecap='round'
        strokeLinejoin='round'
      />
    </svg>
  )
}
function PauseIcon() {
  return (
    <svg width='16' height='16' viewBox='0 0 24 24' aria-hidden fill='currentColor'>
      <rect x='6' y='5' width='4' height='14' rx='1' />
      <rect x='14' y='5' width='4' height='14' rx='1' />
    </svg>
  )
}
function PlayIcon() {
  return (
    <svg width='16' height='16' viewBox='0 0 24 24' aria-hidden fill='currentColor'>
      <path d='M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z' />
    </svg>
  )
}
