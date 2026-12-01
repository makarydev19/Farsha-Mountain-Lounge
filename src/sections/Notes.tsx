import type { Locale } from '@/src/content/site'
import { notes, t } from '@/src/content/site'
import type { ReviewCardItem } from '@/src/models/review'
import SectionLabel from '../components/ui/SectionLabel'
import ReviewForm from '../components/reviews/ReviewForm'
import { StarIcon } from '../components/ui/Icons'

const tilts = [-2.5, 1.8, -1, 2.4, -1.8, 1.2]
const pins = ['#d9481c', '#1f8fae', '#23306b', '#c2266e']

/** Approved reviews from Sanity, pinned like notes on a wall + the review form. */
export default function Notes({ locale, reviews }: { locale: Locale; reviews: ReviewCardItem[] }) {
  return (
    <section id='notes' className='section grain bg-paper-2 day:bg-[#d7e9e5] relative overflow-hidden'>
      <div className='wrap'>
        <SectionLabel>{t(notes.label, locale)}</SectionLabel>
        <h2 data-split className='display h-section balance mt-6 max-w-4xl'>
          {t(notes.title, locale)}
        </h2>

        <div className='mt-14 grid gap-14 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16'>
          {reviews.length > 0 ? (
            <ul className='grid content-start gap-8 sm:grid-cols-2'>
              {reviews.slice(0, 8).map((review, i) => (
                <li
                  key={review.id}
                  data-reveal='polaroid'
                  className='note relative rounded-sm px-6 pt-8 pb-6'
                  style={{ ['--tilt' as string]: `${tilts[i % tilts.length]}deg`, rotate: 'var(--tilt)' }}
                >
                  <span
                    aria-hidden
                    className='absolute -top-2 left-1/2 size-5 -translate-x-1/2 rounded-full shadow-[0_3px_4px_rgb(0_0_0/0.35)]'
                    style={{ background: `radial-gradient(circle at 35% 35%, #fff8, ${pins[i % pins.length]} 55%)` }}
                  />
                  <div className='flex gap-0.5 text-[#d97706]' aria-label={`${review.rating} / 5`} role='img'>
                    {Array.from({ length: 5 }, (_, s) => (
                      <StarIcon key={s} filled={s < review.rating} width={18} height={18} />
                    ))}
                  </div>
                  <blockquote className='hand mt-3 text-2xl leading-snug break-words'>{review.quote}</blockquote>
                  <p className='mt-4 text-sm font-semibold text-[#5a4334]'>— {review.name}</p>
                </li>
              ))}
            </ul>
          ) : (
            <div data-reveal='up' className='note relative self-start rounded-sm px-8 py-10 [rotate:-1.5deg]'>
              <p className='hand text-3xl leading-snug'>{t(notes.empty, locale)}</p>
            </div>
          )}

          <div data-reveal='up' className='note relative self-start rounded-sm px-6 pt-8 pb-8 sm:px-8 lg:[rotate:1deg]'>
            <h3 className='display text-4xl'>{t(notes.formTitle, locale)}</h3>
            <p className='mt-1 mb-6 text-[#5a4334]'>{t(notes.formHint, locale)}</p>
            <ReviewForm locale={locale} />
          </div>
        </div>
      </div>
    </section>
  )
}
