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
      const tide = document.querySelector<HTMLElement>('[data-tide]')
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' }, delay: tide ? 0.85 : 0.1 })
      tl.fromTo(
        '[data-hero-item]',
        { opacity: 0, y: 26 },
        { opacity: 1, y: 0, duration: 0.9, stagger: 0.09, clearProps: 'transform' }
      ).fromTo('[data-hero-line]', { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.8 }, 0.35)

      // ── Beach landing: tide washes off, photo settles, title rises word by word, tagline sticks on ──
      if (tide) {
        const words = document.querySelector<HTMLElement>('[data-hero-words]')
        const split = words ? SplitText.create(words, { type: 'words', mask: 'words' }) : undefined
        if (words) gsap.set(words, { opacity: 1 })
        gsap
          .timeline({ defaults: { ease: 'power3.out' } })
          .to(tide, { yPercent: 115, duration: 1.15, ease: 'power2.inOut' })
          .set(tide, { display: 'none' })
          .fromTo('[data-hero-zoom]', { scale: 1.18 }, { scale: 1, duration: 2.2, ease: 'power2.out' }, 0)
          .from(split?.words ?? [], { yPercent: 115, duration: 0.9, ease: 'power4.out', stagger: 0.08 }, 0.55)
          .fromTo(
            '[data-hero-sticker]',
            { opacity: 0, scale: 1.6, rotation: -14 },
            { opacity: 1, scale: 1, rotation: 0, duration: 0.7, ease: 'back.out(2.2)', clearProps: 'transform' },
            '-=0.3'
          )
      }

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
          fineDesktop: '(min-width: 1024px) and (hover: hover) and (pointer: fine)'
        },
        context => {
          const { desktop, fineDesktop } = context.conditions as Record<string, boolean>
          const splits: SplitText[] = []
          let stopSway: (() => void) | undefined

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

          // ── "Walk down": photos swing in from the tape that clips them to the stair rope ──
          const stairs = document.querySelector<HTMLElement>('[data-walk-stairs]')
          const spine = stairs?.querySelector<HTMLElement>('.walk-spine')
          // Pivot = the photo edge nearest the rope, at the tie height (where the tape is).
          const pivot = (el: HTMLElement) => {
            const s = spine?.getBoundingClientRect()
            const r = el.getBoundingClientRect()
            const towardRight = s ? s.left + s.width / 2 > r.left + r.width / 2 : false
            const tieY = getComputedStyle(stairs ?? el).getPropertyValue('--tie-y').trim() || '2.4rem'
            return { origin: `${towardRight ? '100%' : '0%'} ${tieY}`, dir: towardRight ? 1 : -1 }
          }
          gsap.utils.toArray<HTMLElement>('[data-reveal="hang"]').forEach(el => {
            ScrollTrigger.create({
              trigger: el,
              start: 'top 88%',
              once: true,
              onEnter: () => {
                const { origin, dir } = pivot(el)
                gsap.fromTo(
                  el,
                  desktop
                    ? { opacity: 0, rotation: dir * 16, y: -26, transformOrigin: origin }
                    : { opacity: 0, rotation: dir * 7, y: -14, transformOrigin: origin },
                  {
                    opacity: 1,
                    rotation: 0,
                    y: 0,
                    duration: desktop ? 1.7 : 1.1,
                    ease: desktop ? 'elastic.out(1, 0.38)' : 'back.out(1.6)',
                    overwrite: true
                  }
                )
              }
            })
          })

          // Walking makes things swing: scroll velocity drives a small damped spring that rocks the
          // lantern (all sizes) and, on desktop with a fine pointer, the hanging photos.
          const lantern = document.querySelector<HTMLElement>('[data-walk-lantern]')
          const sways = fineDesktop ? gsap.utils.toArray<HTMLElement>('[data-walk-sway]') : []
          if (stairs && (lantern || sways.length)) {
            sways.forEach(el => gsap.set(el, { transformOrigin: pivot(el).origin }))
            const setLantern = lantern ? gsap.quickSetter(lantern, 'rotation', 'deg') : null
            const setters = sways.map((el, i) => ({ set: gsap.quickSetter(el, 'rotation', 'deg'), k: 0.55 + ((i * 37) % 10) / 22 }))
            let angle = 0
            let vel = 0
            let push = 0
            let running = false
            const tick = () => {
              push *= 0.88
              vel += (push - angle) * 0.07 - vel * 0.11
              angle += vel
              setLantern?.(angle * 2.2)
              setters.forEach(s => s.set(angle * s.k))
              if (Math.abs(angle) + Math.abs(vel) + Math.abs(push) < 0.004) {
                setLantern?.(0)
                setters.forEach(s => s.set(0))
                gsap.ticker.remove(tick)
                running = false
              }
            }
            ScrollTrigger.create({
              trigger: stairs,
              start: 'top bottom',
              end: 'bottom top',
              onUpdate: self => {
                push = gsap.utils.clamp(-4, 4, -self.getVelocity() / 600)
                if (!running) {
                  running = true
                  gsap.ticker.add(tick)
                }
              }
            })
            stopSway = () => gsap.ticker.remove(tick)
          }

          return () => {
            stopSway?.()
            splits.forEach(s => s.revert())
          }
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
