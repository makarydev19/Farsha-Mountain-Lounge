import Image from 'next/image'
import type { Locale } from '@/src/content/site'
import { brand, story, t } from '@/src/content/site'
import SectionLabel from '../components/ui/SectionLabel'

const tilts = ['-3deg', '2.5deg', '-1.5deg']

export default function Story({ locale }: { locale: Locale }) {
  return (
    <section id='story' className='section grain bg-paper relative overflow-hidden'>
      <div aria-hidden className='only-night glow-dot flicker-slow pointer-events-none absolute -top-40 size-[34rem] opacity-25 ltr:-left-40 rtl:-right-40' />
      <div className='wrap relative'>
        <SectionLabel>{t(story.label, locale)}</SectionLabel>

        <h2 className='mt-8'>
          <span data-split className='ruqaa text-accent-ink block w-fit text-[3.4rem] leading-[1.35] sm:text-[6rem] lg:text-[8.5rem]' lang='ar' dir='rtl'>
            {brand.slogan}
          </span>
          {locale === 'en' && (
            <span data-reveal='up' className='display mt-2 block w-fit text-3xl sm:text-5xl'>
              {brand.sloganEn}
            </span>
          )}
        </h2>

        <div className='mt-16 lg:mt-24'>
          {/* About + press */}
          <div className='grid items-start gap-14 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:gap-24'>
            <div>
              <p data-reveal='up' className='balance text-2xl leading-snug sm:text-3xl lg:text-[2.6rem] lg:leading-tight'>
              {t(brand.about, locale)}
              </p>
              <blockquote data-reveal='up' className='hand text-ink-soft mt-8 max-w-lg text-2xl leading-snug'>{t(story.press.excerpt, locale)}</blockquote>
            </div>

            <figure data-reveal='polaroid' className='relative mx-auto w-full max-w-md [--tilt:2.5deg]'>
              <div className='polaroid tape relative'>
                <div className='relative aspect-[888/756] overflow-hidden'>
                  <Image
                    src='/assets/al ahram.jpg'
                    alt={t(story.press.alt, locale)}
                    fill
                    sizes='(min-width: 1024px) 28rem, 90vw'
                    className='object-cover sepia-[0.25]'
                  />
                </div>
                <figcaption className='space-y-1 px-1 pt-4 text-[#2a1c14]'>
                  <span className='display block text-2xl leading-tight' lang='en' dir='ltr'>
                    “{story.press.headline}”
                  </span>
                  {locale === 'ar' && <span className='block text-lg font-semibold'>«{story.press.headlineAr}»</span>}
                  <span className='block text-sm text-[#5a4334]'>{t(story.press.source, locale)}</span>
                </figcaption>
              </div>
            </figure>
          </div>

          {/* Chapters */}
          <ol className='mt-20 grid gap-14 sm:grid-cols-2 lg:mt-28 lg:grid-cols-3 lg:gap-12'>
            {story.chapters.map((chapter, i) => (
              <li key={chapter.image} className={i === 1 ? 'sm:mt-20 lg:mt-24' : i === 2 ? 'sm:col-span-2 sm:mx-auto sm:w-[min(100%,26rem)] lg:col-span-1 lg:mt-8 lg:w-auto' : ''}>
                <figure data-reveal='polaroid' className='polaroid tape relative' style={{ ['--tilt' as string]: tilts[i] }}>
                  <div className='relative aspect-[4/5] overflow-hidden bg-cave'>
                    <Image
                      src={chapter.image}
                      alt={t(chapter.alt, locale)}
                      fill
                      sizes='(min-width: 1024px) 24rem, (min-width: 640px) 45vw, 90vw'
                      className='object-cover'
                    />
                  </div>
                  <figcaption className='hand absolute inset-x-0 bottom-2 text-center text-xl text-[#2a1c14]'>
                    {String(i + 1).padStart(2, '0')}
                  </figcaption>
                </figure>
                <div data-reveal='up' className='mt-6 px-1'>
                  <h3 className='display text-3xl sm:text-4xl'>{t(chapter.title, locale)}</h3>
                  <p className='text-ink-soft mt-2'>{t(chapter.body, locale)}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
