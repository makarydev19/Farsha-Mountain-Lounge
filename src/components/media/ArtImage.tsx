import { getImageProps } from 'next/image'
import { cn } from '@/src/libs/utils'

type Source = { src: string; width: number; height: number }

/** Art-directed <picture>: one image downloaded per breakpoint (desktop ≥1024px vs mobile). */
export default function ArtImage({
  desktop,
  mobile,
  alt,
  priority = false,
  className,
  quality = 75
}: {
  desktop: Source
  mobile: Source
  alt: string
  priority?: boolean
  className?: string
  quality?: number
}) {
  const common = { alt, sizes: '100vw', quality }
  const {
    props: { srcSet: desktopSrcSet }
  } = getImageProps({ ...common, ...desktop })
  const { props: mobileProps } = getImageProps({
    ...common,
    ...mobile,
    priority,
    loading: priority ? 'eager' : 'lazy'
  })
  return (
    <picture>
      <source media='(min-width: 1024px)' srcSet={desktopSrcSet} sizes='100vw' />
      {/* eslint-disable-next-line jsx-a11y/alt-text -- art-directed picture; alt comes from getImageProps */}
      <img {...mobileProps} className={cn('h-full w-full object-cover', className)} />
    </picture>
  )
}
