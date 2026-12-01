import type { Locale } from '@/src/content/site'
import { notes, t } from '@/src/content/site'
import type { ReviewCardItem } from '@/src/models/review'
import SectionLabel from '../components/ui/SectionLabel'
import ReviewForm from '../components/reviews/ReviewForm'
import NotesCarousel from '../components/reviews/NotesCarousel'

/** Approved reviews from Sanity as an auto-advancing swipe row of pinned notes + the review form. */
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
            <NotesCarousel locale={locale} reviews={reviews.slice(0, 12)} />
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
