import { brand, links } from '@/src/content/site'
import { bookingUrl } from '@/src/libs/metadata'
import ArtImage from '../components/media/ArtImage'
import LazyVideo from '../components/media/LazyVideo'
import { InstagramIcon } from '../components/ui/Icons'

/** Main site, phase 1: Farsha's red-lit cliff at night as the backdrop, and the way to book the beach. */
export default function ComingSoon() {
  return (
    <section className='relative isolate flex min-h-svh items-end overflow-hidden bg-paper text-cream lg:items-center'>
      <div className='absolute inset-0 -z-10'>
        <ArtImage
          priority
          desktop={{ src: '/assets/DJI_20241217162508_0633_D.JPG', width: 2400, height: 1350 }}
          mobile={{ src: '/assets/gallery-11.jpg', width: 1080, height: 1350 }}
          alt='Farsha’s cliff terraces lit red with hundreds of lanterns at night'
        />
        {/* legibility: warm black from the text side, red kept in the photo */}
        <div className='absolute inset-0 bg-[linear-gradient(180deg,rgb(13_8_6/0.1)_0%,rgb(13_8_6/0.45)_45%,rgb(13_8_6/0.95)_100%)] lg:bg-[linear-gradient(90deg,rgb(13_8_6/0.95)_0%,rgb(13_8_6/0.75)_38%,rgb(13_8_6/0.1)_75%)]' />
      </div>

      <div className='wrap grid w-full items-center gap-12 pt-40 pb-14 lg:grid-cols-[1.1fr_0.9fr] lg:py-24'>
        <div>
          <p className='text-xs tracking-[0.3em] text-gold-light/80 uppercase'>{brand.location.en}</p>
          <span role='img' aria-label={brand.name.en} className='mark mark-wordmark mt-5 -ml-9 w-72 sm:-ml-[3.25rem] sm:w-[26rem]' />
          <p className='ruqaa text-gold mt-5 w-fit text-3xl sm:text-4xl' lang='ar' dir='rtl'>
            {brand.slogan}
          </p>
          <h1 className='display mt-6 max-w-xl text-5xl leading-[1.05] sm:text-6xl'>
            A new night at Farsha is <span className='text-gold-light'>coming</span>
          </h1>
          <p className='mt-5 max-w-md text-lg leading-relaxed text-cream/85'>
            Our new website is on its way. Until then, book your beach day online or say hello on Instagram.
          </p>
          <div className='mt-8 flex flex-wrap gap-3'>
            <a href={bookingUrl} className='btn btn-accent'>
              Book a sun bed
            </a>
            <a href={links.instagram} target='_blank' rel='noreferrer' className='btn btn-ghost'>
              <InstagramIcon /> Instagram
            </a>
          </div>
        </div>

        {/* desktop: the terraces in motion, framed in an arch */}
        <figure className='arch relative hidden aspect-[3/4] w-full max-w-sm justify-self-end overflow-hidden border border-gold/40 p-2 shadow-[0_0_80px_rgb(200_40_30/0.35)] lg:block'>
          <div className='arch relative h-full w-full overflow-hidden'>
            <ArtImage
              desktop={{ src: '/videos/posters/FarshaVer.jpg', width: 720, height: 1280 }}
              mobile={{ src: '/videos/posters/FarshaVer.jpg', width: 720, height: 1280 }}
              alt=''
            />
            <LazyVideo src='/videos/FarshaVer.mp4' media='(min-width: 1024px)' className='absolute inset-0 h-full w-full object-cover' />
          </div>
        </figure>
      </div>
    </section>
  )
}
