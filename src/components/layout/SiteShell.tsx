import '@fontsource-variable/rubik'
import '@fontsource/lalezar'
import '@fontsource/aref-ruqaa/arabic-700.css'
import '@fontsource/caveat-brush'
import '@/src/app/globals.css'

import type { Locale } from '@/src/content/site'
import { t, ui } from '@/src/content/site'
import { modeScript } from '../mode/modeScript'
import Header from './Header'
import Footer from './Footer'
import Toast from '../ui/Toast'

/**
 * Shared <html> shell for the root layouts.
 * site: "main" = the full site (always night), "booking" = farsha-booking (always day, booking header),
 * "soon" = the main site's coming-soon page (night, no header or footer).
 */
export default function SiteShell({ locale, site = 'main', children }: { locale: Locale; site?: 'main' | 'booking' | 'soon'; children: React.ReactNode }) {
  return (
    <html lang={locale} dir={locale === 'ar' ? 'rtl' : 'ltr'} data-mode={site === 'booking' ? 'day' : 'night'} suppressHydrationWarning>
      {/* eslint-disable-next-line @next/next/no-head-element -- App Router root layout */}
      <head>
        <script dangerouslySetInnerHTML={{ __html: modeScript }} />
      </head>
      <body>
        <a
          href='#main'
          className='bg-accent text-on-accent fixed top-2 z-[200] -translate-y-24 rounded px-4 py-2 font-semibold focus:translate-y-0 ltr:left-2 rtl:right-2'
        >
          {t(ui.skip, locale)}
        </a>
        {site !== 'soon' && <Header locale={locale} booking={site === 'booking'} />}
        <main id='main'>{children}</main>
        {site !== 'soon' && <Footer locale={locale} booking={site === 'booking'} />}
        <Toast />
      </body>
    </html>
  )
}
