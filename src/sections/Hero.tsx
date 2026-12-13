import Image from 'next/image'
import type { Locale } from '@/src/content/site'
import { brand, hero, links, t } from '@/src/content/site'
import ArtImage from '../components/media/ArtImage'
import LazyVideo from '../components/media/LazyVideo'
import { ArrowIcon, InstagramIcon } from '../components/ui/Icons'

const DESKTOP = '(min-width: 1024px)'
const MOBILE = '(max-width: 1023.98px)'

export default function Hero({ locale, notice }: { locale: Locale; notice?: string }) {
  return (
    <section
      id='top'
      data-hero
      className='relative isolate flex min-h-[100svh] items-end overflow-hidden bg-cave text-cream'
      aria-label={t(brand.name, locale)}
    >
      {/* ── Media layers (one per mode) ── */}
      <div data-hero-media className='absolute inset-0 -z-10'>
        <div className='only-night absolute inset-0'>
          <ArtImage
            priority
            desktop={{ src: '/videos/posters/FarshaHori.jpg', width: 1600, height: 900 }}
            mobile={{ src: '/videos/posters/FarshaVer.jpg', width: 720, height: 1280 }}
            alt={t({ en: 'Farsha’s cliff terraces glowing with hundreds of lanterns at night', ar: 'مصاطب فرشة على الجبل منوّرة بمئات الفوانيس بالليل' }, locale)}
          />
          <LazyVideo src='/videos/FarshaHori.mp4' mode='night' media={DESKTOP} className='absolute inset-0 h-full w-full object-cover' />
          <LazyVideo src='/videos/FarshaVer.mp4' mode='night' media={MOBILE} className='absolute inset-0 h-full w-full object-cover' />
        </div>
        <div className='only-day absolute inset-0'>
          <div className='kenburns absolute inset-0'>
            <ArtImage
              desktop={{ src: '/assets/beachCover.jpg', width: 1080, height: 814 }}
              mobile={{ src: '/videos/posters/beach2.jpg', width: 720, height: 1280 }}
              alt={t({ en: 'Straw parasols and painted boat sun beds on Farsha beach', ar: 'شماسي قش ومراكب ملوّنة على بيتش فرشة' }, locale)}
            />
          </div>
          <LazyVideo src='/assets/beach2.mp4' mode='day' media={MOBILE} className='absolute inset-0 h-full w-full object-cover' />
        </div>
        {/* legibility: warm vignette, no blur */}
        <div className='absolute inset-0 bg-[linear-gradient(180deg,rgb(7_11_36/0.55)_0%,rgb(7_11_36/0.05)_35%,rgb(7_11_36/0.15)_55%,rgb(7_11_36/0.85)_100%)]' />
        <div className='only-day absolute inset-0 bg-[linear-gradient(90deg,rgb(20_40_50/0.45),transparent_60%)] rtl:bg-[linear-gradient(270deg,rgb(20_40_50/0.45),transparent_60%)]' />
      </div>

      {/* ── Content ── */}
      <div className='wrap relative grid w-full items-end gap-10 pt-28 pb-10 lg:grid-cols-[1fr_auto] lg:pb-16'>
        <div className='max-w-3xl'>
          <p data-hero-item className='eyebrow mb-5 flex items-center gap-3 text-cream/90'>
            <span className='glow-dot flicker inline-block size-3' aria-hidden />
            {t(brand.place, locale)}
          </p>
          <h1 className='sr-only'>{t(brand.name, locale)}</h1>
          {/* Frameless lockup: the hand-lettered wordmark floats over the video, with
              "MOUNTAIN LOUNGE" set as a wide-tracked line underneath. */}
          <div data-hero-item aria-hidden className='w-[min(74vw,24rem)] text-cream lg:w-[28rem]'>
            {/* The artwork has built-in side padding (12.2% left, 9.3% right). Pull it out so the
                ink lines up with the eyebrow, slogan and headline (right edge in Arabic). */}
            <span className='mark mark-wordmark -ml-[12.2%] w-full drop-shadow-[0_6px_22px_rgb(0_0_0/0.55)] rtl:-mr-[9.3%] rtl:ml-0' />
            <span
              dir='ltr'
              className='mt-2 block whitespace-nowrap text-left rtl:text-right text-[clamp(0.85rem,3.7vw,1.3rem)] font-medium uppercase tracking-[0.34em] [text-shadow:0_2px_14px_rgb(0_0_0/0.6)] lg:mt-3 lg:text-[1.45rem]'
            >
              Mountain Lounge
            </span>
          </div>
          <p data-hero-item className='ruqaa mt-5 block w-fit text-[2.4rem] leading-tight text-amber sm:text-5xl' lang='ar' dir='rtl'>
            {brand.slogan}
          </p>
          <p data-hero-line className='display balance mt-3 max-w-xl text-[2rem] sm:text-5xl'>
            <span className='only-night'>{t(hero.lineNight, locale)}</span>
            <span className='only-day'>{t(hero.lineDay, locale)}</span>
          </p>
          {notice && (
            <p data-hero-item className='hand mt-4 inline-block -rotate-1 rounded bg-cream px-3 py-1 text-xl text-[#151d4a]'>
              {notice}
            </p>
          )}
          <div data-hero-item className='mt-8 flex flex-wrap items-center gap-3'>
            <a href='#find-us' className='btn btn-accent'>
              {t(hero.ctaPrimary, locale)}
              <ArrowIcon className='rtl:-scale-x-100' width={20} height={20} />
            </a>
            <a href={links.instagram} target='_blank' rel='noreferrer' className='btn btn-ghost text-cream'>
              <InstagramIcon width={20} height={20} />
              {t(hero.ctaSecondary, locale)}
            </a>
          </div>
        </div>

        {/* Day on desktop: the beach clip as a taped polaroid */}
        <div className='only-day'>
          <figure data-hero-item className='polaroid tape relative hidden w-[17rem] [--tilt:3deg] lg:block xl:w-[19rem]'>
            <div className='relative aspect-[9/16] overflow-hidden bg-sand'>
              <Image
                src='/videos/posters/beach2.jpg'
                alt={t({ en: 'Guests relaxing on painted boat sun beds', ar: 'ضيوف مسترخيين على مراكب ملوّنة' }, locale)}
                fill
                sizes='304px'
                className='object-cover'
              />
              <LazyVideo src='/assets/beach2.mp4' mode='day' media={DESKTOP} className='absolute inset-0 h-full w-full object-cover' />
            </div>
            <figcaption className='hand absolute inset-x-0 bottom-1.5 text-center text-xl text-[#151d4a]'>
              {t({ en: 'down at the beach', ar: 'تحت على البحر' }, locale)}
            </figcaption>
          </figure>
        </div>
      </div>

      <a
        href='#story'
        className='absolute bottom-4 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1 text-xs tracking-[0.2em] text-cream/80 uppercase lg:flex'
      >
        {t(hero.scroll, locale)}
        <span aria-hidden className='block h-8 w-px bg-cream/60' />
      </a>
    </section>
  )
}
