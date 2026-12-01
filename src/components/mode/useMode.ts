'use client'

import { useSyncExternalStore } from 'react'
import { MODE_EVENT, MODE_STORAGE_KEY } from './modeScript'

export type Mode = 'day' | 'night'

function subscribe(callback: () => void) {
  const observer = new MutationObserver(callback)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-mode'] })
  return () => observer.disconnect()
}
const getSnapshot = (): Mode => (document.documentElement.dataset.mode === 'day' ? 'day' : 'night')
const getServerSnapshot = (): Mode => 'night'

/** Current Day/Night mode (the attribute on <html> is the single source of truth). */
export function useMode(): Mode {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}

export function applyMode(mode: Mode) {
  document.documentElement.setAttribute('data-mode', mode)
  try {
    localStorage.setItem(MODE_STORAGE_KEY, mode)
  } catch {
    /* storage blocked: the choice just won't persist */
  }
  window.dispatchEvent(new CustomEvent(MODE_EVENT, { detail: mode }))
}

export function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}
