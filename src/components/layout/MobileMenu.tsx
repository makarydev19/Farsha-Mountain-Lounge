'use client'

import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { usePathname } from 'next/navigation'
import { AnimatePresence, motion } from 'motion/react'
import type { Locale } from '@/src/content/site'
import { brand, links, nav, sectionHref, t, ui } from '@/src/content/site'
import { useIsClient } from '@/src/hooks/useIsClient'
import { lockScroll, unlockScroll, scrollToId } from '../motion/scroll'
import { FacebookIcon, InstagramIcon } from '../ui/Icons'
import AccountPanel from './AccountPanel'

const digits = (n: number, locale: Locale) =>
  locale === 'ar' ? String(n).padStart(2, '0').replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[Number(d)]) : String(n).padStart(2, '0')

/** Portalled to <body> (never inside the header) with a curtain wipe. */
export default function MobileMenu({ locale, open, onClose }: { locale: Locale; open: boolean; onClose: () => void }) {
  const isClient = useIsClient()
  const pathname = usePathname()
  const panelRef = useRef<HTMLDivElement>(null)
  const onHome = pathname === '/' || pathname === '/ar'

  useEffect(() => {
    if (!open) return
    lockScroll()
    const opener = document.activeElement as HTMLElement | null
    const first = panelRef.current?.querySelector<HTMLElement>('a,button')
    window.setTimeout(() => first?.focus({ preventScroll: true }), 60)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'Tab' && panelRef.current) {
        const items = panelRef.current.querySelectorAll<HTMLElement>('a,button')
        const firstEl = items[0]
        const lastEl = items[items.length - 1]
        if (e.shiftKey && document.activeElement === firstEl) {
          e.preventDefault()
          lastEl.focus()
        } else if (!e.shiftKey && document.activeElement === lastEl) {
          e.preventDefault()
          firstEl.focus()
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      unlockScroll()
      opener?.focus?.({ preventScroll: true })
    }
  }, [open, onClose])

  // Close on resize to desktop
  useEffect(() => {
    if (!open) return
    const mq = window.matchMedia('(min-width: 1024px)')
    const onChange = () => mq.matches && onClose()
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [open, onClose])

  if (!isClient) return null

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key='menu'
          id='mobile-menu'
          ref={panelRef}
          role='dialog'
          aria-modal='true'
          aria-label={t(ui.menu, locale)}
          dir={locale === 'ar' ? 'rtl' : 'ltr'}
          initial={{ clipPath: 'inset(0% 0% 100% 0%)' }}
          animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
          exit={{ clipPath: 'inset(0% 0% 100% 0%)', transition: { duration: 0.38, ease: [0.7, 0, 0.84, 0] } }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className='grain bg-paper-2 text-ink fixed inset-0 z-[55] flex flex-col overflow-y-auto pt-20 lg:hidden'
        >
          <div aria-hidden className='glow-dot flicker-slow pointer-events-none absolute -top-24 size-80 opacity-40 ltr:-right-24 rtl:-left-24' />
          <nav aria-label={t(ui.menu, locale)} className='wrap flex-1'>
            <ul className='space-y-1'>
              {nav.map((item, i) => (
                <motion.li
                  key={item.id}
                  initial={{ opacity: 0, y: 28 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.12 + i * 0.05, duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}
                >
                  <a
                    href={sectionHref(locale, item.id)}
                    onClick={e => {
                      if (!onHome) return onClose()
                      e.preventDefault()
                      onClose()
                      window.setTimeout(() => scrollToId(item.id), 40)
                    }}
                    className='border-line flex items-baseline gap-4 border-b py-3.5'
                  >
                    <span className='text-accent-ink font-hand text-xl' dir='ltr'>
                      {digits(i + 1, locale)}
                    </span>
                    <span className='display text-[2.6rem] leading-none'>{t(item.label, locale)}</span>
                  </a>
                </motion.li>
              ))}
            </ul>
          </nav>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.4 }}
            className='wrap space-y-4 py-8'
          >
            <p className='ruqaa text-accent-ink w-fit text-3xl' lang='ar' dir='rtl'>
              {brand.slogan}
            </p>
            <div className='flex items-center gap-3'>
              <a href={links.instagram} target='_blank' rel='noreferrer' className='btn btn-ghost !min-h-11 !px-3' aria-label='Instagram'>
                <InstagramIcon />
              </a>
              <a href={links.facebook} target='_blank' rel='noreferrer' className='btn btn-ghost !min-h-11 !px-3' aria-label='Facebook'>
                <FacebookIcon />
              </a>
              <span className='ms-auto'>
                <AccountPanel locale={locale} />
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  )
}
