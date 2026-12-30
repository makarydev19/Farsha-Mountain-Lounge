'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import type { Locale } from '@/src/content/site'
import { links, localePath, nav, sectionHref, t, ui } from '@/src/content/site'
import { arabicEnabled } from '@/src/libs/metadata'
import { cn } from '@/src/libs/utils'
import MobileMenu from './MobileMenu'
import { InstagramIcon, MenuIcon, CloseIcon } from '../ui/Icons'

/** booking: the farsha-booking site's header (logo + Instagram), no main-site nav. */
export default function Header({ locale, booking = false }: { locale: Locale; booking?: boolean }) {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  // Booking site: "/" is the sign-in choice, so the logo goes to the booking form.
  const home = booking ? '/reservations' : localePath(locale)
  const other = locale === 'ar' ? '/' : '/ar'

  useEffect(() => {
    let raf = 0
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => setScrolled(window.scrollY > 48))
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  const solid = scrolled || open

  return (
    <>
      <header
        className={cn(
          'fixed inset-x-0 top-0 z-[60] transition-[background-color,color,box-shadow] duration-300',
          solid ? 'text-ink shadow-[0_1px_0_var(--line)]' : 'text-cream'
        )}
        style={{ backgroundColor: solid ? 'var(--header-bg)' : 'transparent' }}
      >
        {!solid && (
          <div aria-hidden className='pointer-events-none absolute inset-0 -z-10 h-28 bg-gradient-to-b from-black/55 to-transparent' />
        )}
        <div className='wrap flex h-16 items-center gap-3 lg:h-[4.5rem]'>
          <Link
            href={home}
            className='plaque plaque-screws flex h-10 shrink-0 items-center px-4 lg:h-11 lg:px-5'
            aria-label={t({ en: 'Farsha Mountain Lounge, home', ar: 'فرشة ماونتن لاونج، الرئيسية' }, locale)}
          >
            <span className='mark mark-wordmark w-[4.6rem] lg:w-[5.2rem]' />
          </Link>

          {!booking && <nav aria-label={t({ en: 'Main', ar: 'الرئيسية' }, locale)} className='ms-4 hidden lg:block'>
            <ul className='flex items-center gap-1 xl:gap-2'>
              {nav.map(item => (
                <li key={item.id}>
                  <Link
                    href={sectionHref(locale, item.id)}
                    className='rounded px-2.5 py-2 text-[0.95rem] font-medium opacity-90 transition-opacity hover:opacity-100 hover:underline hover:decoration-2 hover:underline-offset-8'
                  >
                    {t(item.label, locale)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>}

          <div className='ms-auto flex items-center gap-1 sm:gap-2'>
            {booking && (
              <a href={links.instagram} target='_blank' rel='noreferrer' className='flex h-11 items-center gap-2 rounded px-3 font-semibold'>
                <InstagramIcon /> <span className='hidden sm:inline'>Instagram</span>
              </a>
            )}
            {arabicEnabled && !booking && <a
              href={other}
              hrefLang={locale === 'ar' ? 'en' : 'ar'}
              lang={locale === 'ar' ? 'en' : 'ar'}
              aria-label={t(ui.langSwitchLabel, locale)}
              className={cn(
                'flex h-11 items-center rounded px-3 font-semibold',
                locale === 'ar' ? 'text-sm' : 'font-display text-lg'
              )}
            >
              {t(ui.langSwitch, locale)}
            </a>}
            {!booking && <button
              type='button'
              className='flex size-11 items-center justify-center rounded lg:hidden'
              aria-expanded={open}
              aria-controls='mobile-menu'
              aria-label={open ? t(ui.close, locale) : t(ui.menu, locale)}
              onClick={() => setOpen(v => !v)}
            >
              {open ? <CloseIcon width={26} height={26} /> : <MenuIcon width={26} height={26} />}
            </button>}
          </div>
        </div>
      </header>
      <MobileMenu locale={locale} open={open} onClose={() => setOpen(false)} />
    </>
  )
}
