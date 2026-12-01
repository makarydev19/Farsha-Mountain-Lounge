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

/** Shared <html> shell for both locale root layouts. */
export default function SiteShell({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return (
    <html lang={locale} dir={locale === 'ar' ? 'rtl' : 'ltr'} data-mode='night' suppressHydrationWarning>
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
        <Header locale={locale} />
        <main id='main'>{children}</main>
        <Footer locale={locale} />
        <Toast />
      </body>
    </html>
  )
}
