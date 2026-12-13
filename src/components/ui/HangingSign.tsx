import type { L, Locale } from '@/src/content/site'
import { t } from '@/src/content/site'
import { cn } from '@/src/libs/utils'

const tilt = ['-1.4deg', '1.1deg', '-0.6deg']
const plate = ['plank-navy', 'plank-gold']

/** A rule painted on a sign hanging from a nail (swings in on reveal, sways on hover). */
export default function HangingSign({
  title,
  body,
  variant,
  index,
  locale
}: {
  title: L
  body: L
  variant: 'enamel' | 'driftwood'
  index: number
  locale: Locale
}) {
  return (
    <li data-reveal='sign' className='hang mt-12' style={{ rotate: tilt[index % tilt.length] }}>
      <div
        className={cn(
          'px-6 pt-5 pb-6 sm:px-7',
          variant === 'enamel' ? 'plaque' : `plank ${plate[index % plate.length]}`
        )}
      >
        <h4 className={cn('display text-[1.65rem] leading-[1.05] sm:text-3xl', locale === 'en' && 'uppercase')}>
          {t(title, locale)}
        </h4>
        <p className={cn('mt-3 text-[0.98rem] leading-relaxed', variant === 'driftwood' && index % plate.length === 1 ? 'opacity-85' : 'text-cream/85')}>
          {t(body, locale)}
        </p>
      </div>
    </li>
  )
}
