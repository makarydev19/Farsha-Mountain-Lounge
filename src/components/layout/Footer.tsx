import Image from 'next/image'
import type { Locale } from '@/src/content/site'
import { brand, footer, links, nav, sectionHref, t } from '@/src/content/site'
import { FacebookIcon, InstagramIcon } from '../ui/Icons'
import AccountPanel from './AccountPanel'
import ArabianNight from '../ui/ArabianNight'

/** booking: on farsha-booking the main-site section links and account panel are left out. */
export default function Footer({ locale, booking = false }: { locale: Locale; booking?: boolean }) {
  const year = new Date().getFullYear()
  return (
    <footer className={`${booking ? 'bg-navy' : 'night-sky'} text-cream relative overflow-hidden`}>
      {!booking && <ArabianNight lanterns={false} />}
      <div
        aria-hidden
        className='pointer-events-none absolute inset-0 opacity-[0.08]'
        style={{ backgroundImage: "url('/textures/paper.webp')", backgroundSize: '200px' }}
      />
      <div className='wrap relative grid gap-12 py-16 lg:grid-cols-[1.2fr_1fr] lg:py-20'>
        <div className='space-y-6'>
          <span role='img' aria-label={t(brand.name, locale)} className='mark mark-plaque w-64 sm:w-80' />
          <p className='ruqaa w-fit text-4xl text-amber sm:text-5xl' lang='ar' dir='rtl'>
            {brand.slogan}
          </p>
          <p className='w-fit max-w-md opacity-80' lang='en' dir='ltr'>
            {brand.sloganEn}
          </p>
        </div>
        <div className='grid gap-10 sm:grid-cols-2'>
          {!booking && <nav aria-label={t({ en: 'Footer', ar: 'روابط' }, locale)}>
            <ul className='space-y-2'>
              {nav.map(item => (
                <li key={item.id}>
                  <a href={sectionHref(locale, item.id)} className='display text-2xl hover:text-amber'>
                    {t(item.label, locale)}
                  </a>
                </li>
              ))}
            </ul>
          </nav>}
          <div className='space-y-4'>
            <p className='eyebrow opacity-70'>{t(footer.follow, locale)}</p>
            <div className='flex gap-3'>
              <a href={links.instagram} target='_blank' rel='noreferrer' aria-label='Instagram' className='btn btn-ghost !min-h-12 !px-3'>
                <InstagramIcon />
              </a>
              <a href={links.facebook} target='_blank' rel='noreferrer' aria-label='Facebook' className='btn btn-ghost !min-h-12 !px-3'>
                <FacebookIcon />
              </a>
            </div>
            <p className='text-sm opacity-80'>{t(brand.location, locale)}</p>
          </div>
        </div>
      </div>
      <div className='relative border-t border-cream/15'>
        <div className='wrap flex flex-col gap-4 py-6 text-sm sm:flex-row sm:items-center sm:justify-between'>
          <p className='opacity-80'>
            © {locale === 'ar' ? year.toLocaleString('ar-EG', { useGrouping: false }) : year} {t(footer.rights, locale)}
          </p>
          <div className='flex items-center gap-5'>
            {!booking && <AccountPanel locale={locale} />}
            <a href={links.siteBy} target='_blank' rel='noreferrer' className='flex items-center gap-2 opacity-80 hover:opacity-100'>
              <span>{t(footer.siteBy, locale)}</span>
              <Image src='/MyLogoDM.png' alt='Makend' width={44} height={44} className='h-auto w-11' sizes='44px' />
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
