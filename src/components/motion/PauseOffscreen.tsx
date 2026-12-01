'use client'

import { useEffect, useRef, type ElementType, type ComponentPropsWithoutRef } from 'react'

type Props<T extends ElementType> = { as?: T } & ComponentPropsWithoutRef<T>

/** Adds `.is-paused` while the element is offscreen so CSS loops (flicker, marquee) stop costing frames. */
export default function PauseOffscreen<T extends ElementType = 'div'>({ as, className, ...rest }: Props<T>) {
  const Tag = (as ?? 'div') as ElementType
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([entry]) => el.classList.toggle('is-paused', !entry.isIntersecting), {
      rootMargin: '80px 0px'
    })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return <Tag ref={ref} className={`is-paused ${className ?? ''}`} {...rest} />
}
