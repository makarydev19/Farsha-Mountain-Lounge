'use client'

import { useEffect, useRef, useState } from 'react'
import { MODE_EVENT } from '../mode/modeScript'
import { cn } from '@/src/libs/utils'

type Props = {
  src: string
  /** Only load/play in this mode (day/night). */
  mode?: 'day' | 'night'
  /** Only load/play when this media query matches, e.g. "(min-width: 1024px)". */
  media?: string
  className?: string
}

type NetworkInformation = { saveData?: boolean }

/**
 * Muted, inline, looping background video that:
 * - never loads with reduced motion or Data Saver,
 * - only loads when visible, in the right mode and breakpoint,
 * - pauses offscreen / in a background tab,
 * - fades in over the poster image only once it is actually playing.
 */
export default function LazyVideo({ src, mode, media, className }: Props) {
  const ref = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const video = ref.current
    if (!video) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    const saveData = (navigator as Navigator & { connection?: NetworkInformation }).connection?.saveData
    const mq = media ? window.matchMedia(media) : null
    let inView = false

    const allowed = () =>
      !reduce.matches &&
      !saveData &&
      (!mq || mq.matches) &&
      (!mode || document.documentElement.dataset.mode === mode)

    const update = () => {
      if (allowed() && inView && !document.hidden) {
        if (!video.getAttribute('src')) {
          video.setAttribute('src', src)
          video.load()
        }
        const p = video.play()
        if (p) p.catch(() => {})
      } else if (!video.paused) {
        video.pause()
      }
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting
        update()
      },
      { rootMargin: '120px 0px' }
    )
    io.observe(video)

    const onPlaying = () => setPlaying(true)
    video.addEventListener('playing', onPlaying)
    window.addEventListener(MODE_EVENT, update)
    document.addEventListener('visibilitychange', update)
    mq?.addEventListener('change', update)
    reduce.addEventListener('change', update)

    return () => {
      io.disconnect()
      video.removeEventListener('playing', onPlaying)
      window.removeEventListener(MODE_EVENT, update)
      document.removeEventListener('visibilitychange', update)
      mq?.removeEventListener('change', update)
      reduce.removeEventListener('change', update)
    }
  }, [src, mode, media])

  return (
    <video
      ref={ref}
      muted
      loop
      playsInline
      preload='none'
      aria-hidden
      tabIndex={-1}
      disablePictureInPicture
      className={cn('transition-opacity duration-700', playing ? 'opacity-100' : 'opacity-0', className)}
    />
  )
}
