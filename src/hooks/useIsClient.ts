'use client'

import { useSyncExternalStore } from 'react'

const noop = () => () => {}

/** false during SSR + hydration, true afterwards (no setState-in-effect). */
export function useIsClient() {
  return useSyncExternalStore(
    noop,
    () => true,
    () => false
  )
}
