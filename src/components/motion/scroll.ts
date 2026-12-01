'use client'

import type Lenis from 'lenis'

declare global {
  interface Window {
    __lenis?: Lenis
  }
}

export function lockScroll() {
  if (window.__lenis) window.__lenis.stop()
  document.documentElement.style.overflow = 'hidden'
}

export function unlockScroll() {
  document.documentElement.style.overflow = ''
  if (window.__lenis) window.__lenis.start()
}

export function scrollToId(id: string) {
  const el = document.getElementById(id)
  if (!el) return
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (window.__lenis) {
    window.__lenis.scrollTo(el, { offset: -64, immediate: reduce })
  } else {
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
  }
  history.replaceState(null, '', `#${id}`)
}
