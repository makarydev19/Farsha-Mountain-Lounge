import { brand, links } from '@/src/content/site'
import { bookingUrl } from '@/src/libs/metadata'
import ArabianNight from '../components/ui/ArabianNight'
import { InstagramIcon } from '../components/ui/Icons'

/** Main site, phase 1: a starry Sharm night with lanterns, and the way to book the beach. */
export default function ComingSoon() {
  return (
    <section className='night-sky relative isolate flex min-h-svh items-center overflow-hidden text-cream'>
      <ArabianNight />
      <div className='wrap relative z-10 flex flex-col items-center pt-44 pb-28 text-center sm:py-24'>
        <span role='img' aria-label={brand.name.en} className='mark mark-plaque w-64 sm:w-80' />
        <p className='ruqaa text-gold mt-8 text-4xl sm:text-5xl' lang='ar' dir='rtl'>
          {brand.slogan}
        </p>
        <h1 className='display mt-6 max-w-3xl text-5xl sm:text-7xl'>A new night at Farsha is coming</h1>
        <p className='mt-5 max-w-xl text-lg leading-relaxed text-cream/85'>
          Our new website is on its way. Until then, book your beach day online or say hello on Instagram.
        </p>
        <div className='mt-9 flex flex-wrap justify-center gap-3'>
          <a href={bookingUrl} className='btn btn-accent'>
            Book a sun bed
          </a>
          <a href={links.instagram} target='_blank' rel='noreferrer' className='btn btn-ghost'>
            <InstagramIcon /> Instagram
          </a>
        </div>
        <p className='mt-10 text-sm text-cream/60'>{brand.location.en}</p>
      </div>
    </section>
  )
}
