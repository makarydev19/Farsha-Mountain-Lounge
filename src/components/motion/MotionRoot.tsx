'use client'

import { useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import Lenis from 'lenis'
import { MODE_EVENT } from '../mode/modeScript'

/**
 * All scroll/entrance motion for a page. Rendered LAST in the page so it only runs after the
 * page segment has hydrated (GSAP must never split DOM React has not hydrated yet).
 *
 * Gating: elements are only hidden while <html> has `motion-ok` (set by the head script) and not
 * `reveal-all`. The head script adds `reveal-all` if this component has not reported
 * `motion-ready` within 2.5 s, so content is never left hidden.
 */
export default function MotionRoot() {
  useEffect(() => {
    const html = document.documentElement
    gsap.registerPlugin(ScrollTrigger, SplitText)
    ScrollTrigger.config({ ignoreMobileResize: true })

    if (!html.classList.contains('motion-ok')) {
      html.classList.add('motion-ready')
      return
    }

    // Smooth scrolling only for fine pointers; touch keeps native scroll.
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    let lenis: Lenis | undefined
    const raf = (time: number) => lenis?.raf(time * 1000)
    if (fine) {
      lenis = new Lenis({ lerp: 0.12, anchors: { offset: -64 }, autoRaf: false })
      window.__lenis = lenis
      lenis.on('scroll', ScrollTrigger.update)
      gsap.ticker.add(raf)
      gsap.ticker.lagSmoothing(0)
    }

    const ctx = gsap.context(() => {
      // ── Hero entrance (on load, all sizes) ──
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' }, delay: 0.1 })
      tl.fromTo(
        '[data-hero-item]',
        { opacity: 0, y: 26 },
        { opacity: 1, y: 0, duration: 0.9, stagger: 0.09, clearProps: 'transform' }
      ).fromTo('[data-hero-line]', { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.8 }, 0.35)

      // ── Generic reveals (once, never scrubbed) ──
      ScrollTrigger.batch('[data-reveal="up"]', {
        start: 'top 90%',
        once: true,
        onEnter: batch =>
          gsap.fromTo(
            batch,
            { opacity: 0, y: 28 },
            { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.08, overwrite: true }
          )
      })
      ScrollTrigger.batch('[data-reveal="polaroid"]', {
        start: 'top 92%',
        once: true,
        onEnter: batch =>
          gsap.fromTo(
            batch,
            { opacity: 0, y: -34, rotation: 7 },
            { opacity: 1, y: 0, rotation: 0, duration: 1, ease: 'back.out(1.5)', stagger: 0.12, overwrite: true }
          )
      })
      ScrollTrigger.batch('[data-reveal="sign"]', {
        start: 'top 92%',
        once: true,
        onEnter: batch =>
          gsap.fromTo(
            batch,
            { opacity: 0, rotation: -12, transformOrigin: '50% -2.6rem' },
            { opacity: 1, rotation: 0, duration: 1.5, ease: 'elastic.out(1, 0.42)', stagger: 0.14, overwrite: true }
          )
      })

      const mm = gsap.matchMedia()
      mm.add(
        {
          desktop: '(min-width: 1024px)',
          mobile: '(max-width: 1023.98px)',
          pinnable: '(min-width: 1024px) and (hover: hover) and (pointer: fine)'
        },
        context => {
          const { desktop, pinnable } = context.conditions as Record<string, boolean>
          const splits: SplitText[] = []

          // Headings: masked word rise on desktop, whole-element fade on mobile.
          gsap.utils.toArray<HTMLElement>('[data-split]').forEach(el => {
            if (desktop) {
              const split = SplitText.create(el, { type: 'words', mask: 'words' })
              splits.push(split)
              gsap.set(el, { opacity: 1 })
              gsap.from(split.words, {
                yPercent: 115,
                duration: 0.95,
                ease: 'power4.out',
                stagger: 0.06,
                scrollTrigger: { trigger: el, start: 'top 88%', once: true }
              })
            } else {
              gsap.fromTo(
                el,
                { opacity: 0, y: 24 },
                { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true } }
              )
            }
          })

          if (desktop) {
            // Hero media drifts as you leave the top of the cliff (transform only).
            gsap.to('[data-hero-media]', {
              yPercent: 10,
              scale: 1.05,
              ease: 'none',
              scrollTrigger: { trigger: '[data-hero]', start: 'top top', end: 'bottom top', scrub: true }
            })
          }

          if (pinnable) {
            // "Walk down": pinned horizontal walk; the section itself goes from sand to night.
            const section = document.querySelector<HTMLElement>('[data-walk]')
            const pin = section?.querySelector<HTMLElement>('[data-walk-pin]')
            const viewport = section?.querySelector<HTMLElement>('[data-walk-viewport]')
            const track = section?.querySelector<HTMLElement>('[data-walk-track]')
            if (section && pin && viewport && track) {
              const rtl = document.documentElement.dir === 'rtl'
              const distance = () => Math.max(0, track.scrollWidth - window.innerWidth)
              gsap.set(viewport, { overflow: 'visible' })
              // Translated cards sit far off to the side, so native lazy-loading would start too late:
              // start fetching the whole walk a screen before the section arrives.
              ScrollTrigger.create({
                trigger: section,
                start: 'top bottom+=900',
                once: true,
                onEnter: () => track.querySelectorAll('img').forEach(img => (img.loading = 'eager'))
              })
              const st = {
                trigger: section,
                start: 'top top',
                end: () => `+=${distance()}`,
                scrub: 0.6,
                invalidateOnRefresh: true
              }
              gsap.to(track, {
                x: () => (rtl ? distance() : -distance()),
                ease: 'none',
                scrollTrigger: { ...st, pin, anticipatePin: 1 }
              })
              gsap.fromTo(section, { backgroundColor: '#f3e9d7' }, { backgroundColor: '#140806', ease: 'none', scrollTrigger: st })
              // Text flips from ink to cream in one step once the background is dark enough.
              gsap.fromTo(
                section,
                { color: '#2a1c14' },
                { color: '#f6e7cf', ease: (p: number) => (p < 0.45 ? 0 : 1), scrollTrigger: st }
              )
            }
          }

          return () => splits.forEach(s => s.revert())
        }
      )
    })

    html.classList.add('motion-ready')

    const refresh = () => ScrollTrigger.refresh()
    window.addEventListener(MODE_EVENT, refresh)
    document.fonts?.ready.then(refresh).catch(() => {})

    return () => {
      window.removeEventListener(MODE_EVENT, refresh)
      ctx.revert()
      if (lenis) {
        gsap.ticker.remove(raf)
        lenis.destroy()
        window.__lenis = undefined
      }
    }
  }, [])

  return null
}
