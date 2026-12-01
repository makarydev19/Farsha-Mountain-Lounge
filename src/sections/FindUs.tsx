import type { Locale } from '@/src/content/site'
import { brand, findUs, links, localePath, placeholders, t } from '@/src/content/site'
import type { SiteSettings } from '@/src/libs/apis'
import SectionLabel from '../components/ui/SectionLabel'
import ContactForm from '../components/forms/ContactForm'
import { ArrowIcon, ClockIcon, FacebookIcon, InstagramIcon, PhoneIcon, PinIcon, UsersIcon } from '../components/ui/Icons'
import { cn } from '@/src/libs/utils'

/** "Follow the arrow to Farsha": signpost links (from the real sign) + venue info + contact form. */
export default function FindUs({ locale, settings }: { locale: Locale; settings: SiteSettings }) {
  const hours = (locale === 'ar' ? settings.hoursAr : settings.hoursEn) ?? placeholders.hours?.[locale] ?? null
  const phone = settings.phone ?? placeholders.phone
  const whatsapp = settings.whatsapp ?? placeholders.whatsapp
  const maps = settings.mapUrl || links.maps

  const arrows = [
    { href: links.instagram, label: t(findUs.signs.instagram, locale), icon: InstagramIcon, cls: 'plaque', external: true },
    { href: maps, label: t(findUs.signs.maps, locale), icon: PinIcon, cls: 'plank', external: true },
    { href: links.facebook, label: t(findUs.signs.facebook, locale), icon: FacebookIcon, cls: 'plank plank-sea', external: true },
    { href: localePath(locale, '/reservations'), label: t(findUs.signs.beach, locale), icon: ArrowIcon, cls: 'bg-ember text-cream', external: false }
  ]

  return (
    <section id='find-us' className='section grain bg-paper relative overflow-hidden'>
      <div className='wrap'>
        <SectionLabel>{t(findUs.label, locale)}</SectionLabel>
        <h2 data-split className='display h-section balance mt-6 max-w-4xl'>
          {t(findUs.title, locale)}
        </h2>

        <div className='mt-14 grid gap-16 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:gap-20'>
          <div>
            {/* Signpost */}
            <div className='relative ps-6 sm:ps-10'>
              <span aria-hidden className='absolute inset-y-[-1rem] start-8 w-4 rounded-sm bg-[#5b3a20] shadow-[inset_-3px_0_0_rgb(0_0_0/0.25)] sm:start-14' style={{ backgroundImage: "url('/textures/wood.webp')", backgroundSize: '512px 256px' }} />
              <ul className='relative space-y-5'>
                {arrows.map((a, i) => {
                  const Icon = a.icon
                  return (
                    <li key={a.label} data-reveal='sign' className='hang-arrow' style={{ rotate: `${[-2, 1.5, -1, 2][i]}deg` }}>
                      <a
                        href={a.href}
                        {...(a.external ? { target: '_blank', rel: 'noreferrer' } : {})}
                        className={cn(
                          a.cls,
                          'group relative flex w-fit min-w-[15rem] items-center gap-3 py-3.5 ps-5 pe-12 text-2xl transition-transform hover:translate-x-1.5 rtl:hover:-translate-x-1.5 sm:text-3xl',
                          '[clip-path:polygon(0_0,calc(100%-1.6rem)_0,100%_50%,calc(100%-1.6rem)_100%,0_100%)] rtl:[clip-path:polygon(1.6rem_0,100%_0,100%_100%,1.6rem_100%,0_50%)]'
                        )}
                      >
                        <Icon width={26} height={26} className={a.icon === ArrowIcon ? 'rtl:-scale-x-100' : ''} />
                        <span className='display'>{a.label}</span>
                      </a>
                    </li>
                  )
                })}
              </ul>
            </div>

            {/* Info */}
            <dl className='mt-16 grid gap-8 sm:grid-cols-2'>
              <div data-reveal='up'>
                <dt className='eyebrow text-accent-ink flex items-center gap-2'>
                  <PinIcon width={18} height={18} /> {t(findUs.where, locale)}
                </dt>
                <dd className='mt-2 text-lg'>
                  {t(brand.location, locale)}
                </dd>
              </div>
              <div data-reveal='up'>
                <dt className='eyebrow text-accent-ink flex items-center gap-2'>
                  <ClockIcon width={18} height={18} /> {t(findUs.hours, locale)}
                </dt>
                {/* PLACEHOLDER until hours are added in Sanity → Site settings */}
                <dd className='mt-2 text-lg' data-placeholder={hours ? undefined : 'hours'}>
                  {hours ?? (
                    <a href={links.instagram} target='_blank' rel='noreferrer' className='underline decoration-2 underline-offset-4'>
                      {t(findUs.hoursFallback, locale)}
                    </a>
                  )}
                </dd>
              </div>
              <div data-reveal='up' className='sm:col-span-2'>
                <dt className='eyebrow text-accent-ink flex items-center gap-2'>
                  <UsersIcon width={18} height={18} /> {t(findUs.booking, locale)}
                </dt>
                <dd className='mt-2 max-w-xl text-lg'>{t(findUs.bookingBody, locale)}</dd>
              </div>
              {(phone || whatsapp) && (
                <div data-reveal='up' className='flex flex-wrap gap-3 sm:col-span-2'>
                  {phone && (
                    <a href={`tel:${phone.replace(/\s/g, '')}`} className='btn btn-ghost' dir='ltr'>
                      <PhoneIcon width={20} height={20} /> {t(findUs.call, locale)} {phone}
                    </a>
                  )}
                  {whatsapp && (
                    <a href={`https://wa.me/${whatsapp.replace(/\D/g, '')}`} target='_blank' rel='noreferrer' className='btn btn-accent'>
                      {t(findUs.whatsapp, locale)}
                    </a>
                  )}
                </div>
              )}
            </dl>
          </div>

          <div data-reveal='up' className='note relative self-start rounded-sm px-6 pt-8 pb-8 sm:px-8 lg:[rotate:-1deg]'>
            <h3 className='display text-4xl'>{t(findUs.contactTitle, locale)}</h3>
            <div className='mt-6'>
              <ContactForm locale={locale} />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
