import type { Locale, LoginError } from '@/src/content/site'
import { login, t } from '@/src/content/site'
import { cn } from '@/src/libs/utils'
import ArtImage from '../components/media/ArtImage'
import MotionRoot from '../components/motion/MotionRoot'
import SectionLabel from '../components/ui/SectionLabel'
import { ArrowIcon, ClockIcon, StarIcon } from '../components/ui/Icons'
import {
  GoogleSignInButton,
  SignedInHint,
  SignOutButton
} from '../components/auth/AuthButtons'

function EyeIcon(p: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      width={24}
      height={24}
      viewBox='0 0 24 24'
      fill='none'
      stroke='currentColor'
      strokeWidth={1.8}
      strokeLinecap='round'
      strokeLinejoin='round'
      aria-hidden
      {...p}
    >
      <path d='M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12Z' />
      <circle cx='12' cy='12' r='2.8' />
    </svg>
  )
}

const perkIcons = [ClockIcon, StarIcon, EyeIcon]

/**
 * Optional guest sign-in: Google (next-auth) or "Continue as guest". The card hangs from a nail
 * over a Day (beach) or Night (lantern cliff) photo; the dark photo band keeps the header readable.
 */
export default function LoginPage({
  locale,
  googleEnabled,
  callbackPath,
  guestHref,
  error,
  userName
}: {
  locale: Locale
  googleEnabled: boolean
  callbackPath: string
  guestHref: string
  error: LoginError | null
  userName: string | null
}) {
  const offId = 'google-unavailable'
  return (
    <>
      <section
        data-hero
        className='relative isolate overflow-hidden bg-cave text-cream'
      >
        <div className='absolute inset-0 -z-10'>
          <div className='only-day absolute inset-0'>
            <ArtImage
              desktop={{
                src: '/assets/beachCover.jpg',
                width: 1080,
                height: 814
              }}
              mobile={{
                src: '/assets/gallery-7.jpg',
                width: 1080,
                height: 1350
              }}
              alt={t(login.photoDay, locale)}
              className='object-[50%_40%]'
            />
          </div>
          <div className='only-night absolute inset-0'>
            <ArtImage
              desktop={{ src: '/assets/Cover.jpg', width: 2400, height: 1127 }}
              mobile={{
                src: '/assets/gallery-11.jpg',
                width: 1080,
                height: 1350
              }}
              alt={t(login.photoNight, locale)}
            />
          </div>
          <div className='login-scrim absolute inset-0' />
        </div>

        <div className='wrap grid min-h-[100svh] items-center gap-6 pt-24 pb-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,29rem)] lg:gap-16 lg:pt-28 lg:pb-20'>
          <div className='max-w-xl'>
            <SectionLabel>{t(login.label, locale)}</SectionLabel>
            <h1
              data-hero-item
              className='display balance mt-6 text-[3.1rem] drop-shadow-[0_2px_12px_rgb(0_0_0/0.45)] sm:text-7xl lg:text-[5.6rem]'
            >
              {t(login.title, locale)}
            </h1>
            <p
              data-hero-line
              className='hand mt-5 inline-block -rotate-1 rounded bg-amber px-4 py-1 text-[1.4rem] text-[#2a1c14] sm:text-3xl rtl:font-display rtl:text-xl rtl:sm:text-2xl'
            >
              {t(login.optional, locale)}
            </p>
            <p
              data-hero-item
              className='mt-5 max-w-md text-[1.05rem] text-cream/90 sm:text-lg'
            >
              {t(login.intro, locale)}
            </p>
          </div>

          <div
            data-reveal='sign'
            className='hang login-card mt-10 w-full max-w-[29rem] justify-self-center lg:mt-12 lg:justify-self-end'
            style={{ rotate: '-0.8deg' }}
          >
            <div className='login-card-body px-5 pt-6 pb-7 sm:px-8 sm:pt-8 sm:pb-8'>
              <span
                aria-hidden
                className='mark mark-wordmark mx-auto w-24 opacity-90'
              />
              <h2
                className={cn(
                  'display balance mt-3 text-center text-[1.85rem] leading-[1.05] sm:text-[2.1rem]',
                  locale === 'en' && 'uppercase'
                )}
              >
                {userName
                  ? t(login.signedInAs, locale)
                  : t(login.cardTitle, locale)}
              </h2>

              {error && !userName && (
                <div
                  role='alert'
                  className='login-alert mt-5 rounded-md border-s-4 px-4 py-3 text-[0.95rem] leading-snug'
                >
                  <p className='font-semibold'>{t(login.errorTitle, locale)}</p>
                  <p className='mt-1 opacity-90'>
                    {t(login.errors[error], locale)}
                  </p>
                </div>
              )}

              {userName ? (
                <div className='mt-5 space-y-4 text-center'>
                  <SignedInHint />
                  <p className='hand text-3xl'>{userName}</p>
                  <a href={callbackPath} className='btn btn-accent w-full'>
                    {t(login.carryOn, locale)}{' '}
                    <ArrowIcon
                      width={20}
                      height={20}
                      className='rtl:-scale-x-100'
                    />
                  </a>
                  <SignOutButton
                    locale={locale}
                    className='btn btn-ghost w-full'
                  />
                </div>
              ) : (
                <>
                  <div className='mt-6'>
                    <GoogleSignInButton
                      locale={locale}
                      callbackPath={callbackPath}
                      enabled={googleEnabled}
                      describedBy={googleEnabled ? undefined : offId}
                    />
                    {!googleEnabled && (
                      <p
                        id={offId}
                        className='mt-2.5 text-[0.92rem] leading-snug opacity-85'
                      >
                        {t(login.googleOff, locale)}
                      </p>
                    )}
                  </div>

                  <div className='my-5 flex items-center gap-4' aria-hidden>
                    <span className='login-rule h-px flex-1' />
                    <span className='hand text-2xl opacity-80'>
                      {t(login.or, locale)}
                    </span>
                    <span className='login-rule h-px flex-1' />
                  </div>

                  <a href={guestHref} className='btn btn-ghost w-full'>
                    {t(login.guest, locale)}{' '}
                    <ArrowIcon
                      width={20}
                      height={20}
                      className='rtl:-scale-x-100'
                    />
                  </a>
                  <p className='mt-2.5 text-center text-[0.92rem] opacity-80'>
                    {t(login.guestHint, locale)}
                  </p>
                </>
              )}

              {!userName && (
                <div className='login-rule-dashed mt-7 pt-5'>
                  <h3 className='login-why hand text-[1.7rem] rtl:font-display rtl:text-xl'>
                    {t(login.whyTitle, locale)}
                  </h3>
                  <ul className='mt-3 space-y-3 text-[0.95rem] leading-snug'>
                    {login.perks.map((perk, i) => {
                      const Icon = perkIcons[i % perkIcons.length]
                      return (
                        <li key={perk.en} className='flex items-start gap-3'>
                          <Icon
                            width={20}
                            height={20}
                            className='login-why mt-0.5 shrink-0'
                          />
                          <span className='opacity-90'>{t(perk, locale)}</span>
                        </li>
                      )
                    })}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
      <MotionRoot />
    </>
  )
}
