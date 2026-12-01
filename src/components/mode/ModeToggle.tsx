'use client'

import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'motion/react'
import { useIsClient } from '@/src/hooks/useIsClient'
import { useSharmTime } from '@/src/hooks/useSharmTime'
import type { Locale } from '@/src/content/site'
import { t, ui } from '@/src/content/site'
import { applyMode, prefersReducedMotion, useMode, type Mode } from './useMode'

export default function ModeToggle({ locale, showTime = false }: { locale: Locale; showTime?: boolean }) {
  const mode = useMode()
  const time = useSharmTime()
  const isClient = useIsClient()
  const [curtain, setCurtain] = useState<Mode | null>(null)
  const timers = useRef<number[]>([])

  useEffect(() => () => timers.current.forEach(id => window.clearTimeout(id)), [])

  const next: Mode = mode === 'day' ? 'night' : 'day'

  const flip = () => {
    if (curtain) return
    if (prefersReducedMotion()) {
      applyMode(next)
      return
    }
    setCurtain(next)
    timers.current.push(
      window.setTimeout(() => applyMode(next), 480),
      window.setTimeout(() => setCurtain(null), 560)
    )
  }

  return (
    <>
      <button
        type='button'
        onClick={flip}
        aria-label={t(next === 'day' ? ui.toDay : ui.toNight, locale)}
        title={t(next === 'day' ? ui.toDay : ui.toNight, locale)}
        className='group relative flex h-11 items-center gap-2 rounded-full ps-1 pe-3 text-sm font-semibold'
      >
        <span
          aria-hidden
          className='relative flex h-8 w-14 items-center rounded-full border-2 border-current/60 bg-black/15'
        >
          <span className='absolute inset-y-0 start-1 flex items-center text-[0.8rem] opacity-60 night:opacity-40'>
            ☀
          </span>
          <span className='absolute inset-y-0 end-1.5 flex items-center text-[0.75rem] opacity-40 night:opacity-0'>
            ☾
          </span>
          {/* knob: sun by day, glowing lantern by night */}
          <span className='absolute top-[3px] size-[22px] rounded-full transition-[inset-inline-start] duration-500 ease-[var(--ease-hand)] start-[3px] night:start-[27px]'>
            <span className='day:bg-amber absolute inset-0 rounded-full shadow-[0_0_10px_2px_rgb(242_169_59/0.6)] night:hidden' />
            <span className='glow-dot flicker absolute -inset-2 hidden night:block' />
            <span className='absolute inset-[3px] hidden rounded-[45%_45%_40%_40%] bg-[radial-gradient(circle_at_50%_60%,#ffe2a3,#f2a93b_55%,#a5521b)] night:block' />
          </span>
        </span>
        <span className='hidden sm:inline'>{mode === 'day' ? t(ui.day, locale) : t(ui.night, locale)}</span>
        {showTime && (
          <span className='hidden min-w-[5.5rem] text-xs font-normal opacity-75 xl:inline' dir='ltr'>
            {time ? `${time} ${locale === 'ar' ? '' : t(ui.sharmTime, locale)}` : ''}
          </span>
        )}
      </button>
      {isClient &&
        createPortal(
          <AnimatePresence>
            {curtain && (
              <motion.div
                key='mode-curtain'
                aria-hidden
                initial={{ clipPath: 'inset(0% 0% 100% 0%)' }}
                animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
                exit={{ clipPath: 'inset(100% 0% 0% 0%)' }}
                transition={{ duration: 0.48, ease: [0.7, 0, 0.2, 1] }}
                className='fixed inset-0 z-[300] flex flex-col items-center justify-center gap-4 bg-navy text-cream'
              >
                <span className='mark mark-wordmark w-56 sm:w-72' />
                <span className='display text-4xl'>
                  {curtain === 'day' ? (locale === 'ar' ? 'صباح الخير' : 'Good morning') : locale === 'ar' ? 'مساء الفل' : 'Good evening'}
                </span>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  )
}
