'use client'

import { useSyncExternalStore } from 'react'

const fmt =
  typeof Intl !== 'undefined'
    ? new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Africa/Cairo',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23'
      })
    : null

function subscribe(cb: () => void) {
  const id = window.setInterval(cb, 20_000)
  return () => window.clearInterval(id)
}

/** "HH:MM" in Sharm El-Sheikh (Africa/Cairo), null on the server. */
export function useSharmTime(): string | null {
  return useSyncExternalStore(
    subscribe,
    () => (fmt ? fmt.format(new Date()) : null),
    () => null
  )
}
