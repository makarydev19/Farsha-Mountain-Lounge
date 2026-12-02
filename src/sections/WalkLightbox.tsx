'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { ArrowIcon, CloseIcon } from '../components/ui/Icons'
import { lockScroll, unlockScroll } from '../components/motion/scroll'

type Shot = { src: string; w: number; h: number; alt: string; caption: string }
type Labels = { close: string; prev: string; next: string; step: string }

const FOCUSABLE = 'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'

/**
 * Lightbox for the walk. Opened by any `[data-walk-open]` button in the section (event delegation,
 * so the gallery itself stays a server component). Native modal <dialog>: the page behind is
 * inert, Esc closes, Tab is kept inside, arrows step through the shots (mirrored in RTL), and
 * focus goes back to the photo that opened it.
 */
export default function WalkLightbox({ shots, labels, rtl }: { shots: Shot[]; labels: Labels; rtl: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const opener = useRef<HTMLElement | null>(null)
  const [index, setIndex] = useState<number | null>(null)
  const count = shots.length

  const close = useCallback(() => dialog.current?.close(), [])
  const step = useCallback((d: number) => setIndex(i => (i === null ? i : (i + d + count) % count)), [count])

  // Open from the gallery.
  useEffect(() => {
    const section = dialog.current?.closest('[data-walk]')
    if (!section) return
    const onClick = (e: Event) => {
      const btn = (e.target as HTMLElement).closest<HTMLElement>('[data-walk-open]')
      if (!btn) return
      opener.current = btn
      setIndex(Number(btn.dataset.walkOpen))
    }
    section.addEventListener('click', onClick)
    return () => section.removeEventListener('click', onClick)
  }, [])

  // Show / hide the native dialog when the index changes from / to null.
  const isOpen = index !== null
  useEffect(() => {
    const d = dialog.current
    if (!d || !isOpen || d.open) return
    d.showModal()
    lockScroll()
    d.querySelector<HTMLElement>('[data-walk-close]')?.focus()
  }, [isOpen])

  const onClose = () => {
    unlockScroll()
    setIndex(null)
    const el = opener.current
    opener.current = null
    // Keep the page where it is while focus goes back to the photo.
    el?.focus({ preventScroll: true })
  }

  // Leaving the page with the dialog open must not leave the scroll locked.
  useEffect(() => () => {
    if (dialog.current?.open) unlockScroll()
  }, [])

  const onKeyDown = (e: React.KeyboardEvent<HTMLDialogElement>) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault()
      const forward = e.key === 'ArrowRight' ? !rtl : rtl
      step(forward ? 1 : -1)
    } else if (e.key === 'Tab') {
      const items = Array.from(dialog.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [])
      if (!items.length) return
      const first = items[0]
      const last = items[items.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
  }

  const shot = index === null ? null : shots[index]
  const ratio = shot ? shot.w / shot.h : 1

  return (
    <dialog
      ref={dialog}
      className='walk-dialog'
      aria-label={shot?.caption}
      onClose={onClose}
      onKeyDown={onKeyDown}
      onClick={e => {
        if (e.target === e.currentTarget) close()
      }}
    >
      {shot && index !== null && (
        <div
          className='flex h-full w-full flex-col items-center justify-center gap-5 px-4 py-16 sm:px-20'
          onClick={e => {
            if (e.target === e.currentTarget) close()
          }}
        >
          <figure
            key={shot.src}
            className='walk-dialog-card polaroid relative'
            style={{
              ['--tilt' as string]: index % 2 ? '1deg' : '-1deg',
              width: `min(100%, calc((100svh - 15rem) * ${ratio}), ${ratio >= 1 ? 72 : 34}rem)`,
              padding: '0.7rem 0.7rem 3.2rem'
            }}
          >
            <div className='relative w-full overflow-hidden bg-[#2a1c14]' style={{ aspectRatio: String(ratio) }}>
              <Image src={shot.src} alt={shot.alt} fill sizes={ratio >= 1 ? '(min-width: 1024px) 72rem, 94vw' : '(min-width: 640px) 34rem, 94vw'} className='object-cover' priority />
            </div>
            <figcaption className='absolute inset-x-3 bottom-2 flex items-baseline justify-between gap-4 text-[#2a1c14]'>
              <span className='hand truncate text-[1.7rem] leading-tight'>{shot.caption}</span>
              <span className='hand shrink-0 text-xl opacity-60' dir='ltr'>
                {index + 1} / {count}
              </span>
            </figcaption>
          </figure>

          <div className='flex items-center gap-3' dir={rtl ? 'rtl' : 'ltr'}>
            <button type='button' onClick={() => step(-1)} aria-label={labels.prev} title={labels.prev} className='walk-dialog-btn plaque'>
              <ArrowIcon className='ltr:rotate-180' />
            </button>
            <span className='hand min-w-[6.5rem] text-center text-xl text-[#f3e9d7]/85'>
              {labels.step} {index + 1}
            </span>
            <button type='button' onClick={() => step(1)} aria-label={labels.next} title={labels.next} className='walk-dialog-btn plaque'>
              <ArrowIcon className='rtl:rotate-180' />
            </button>
          </div>

          <button
            type='button'
            data-walk-close
            onClick={close}
            aria-label={labels.close}
            title={labels.close}
            className='walk-dialog-btn plaque absolute top-4 end-4'
          >
            <CloseIcon />
          </button>
        </div>
      )}
    </dialog>
  )
}
