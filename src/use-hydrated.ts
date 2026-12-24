"use client"

import * as React from "react"

const subscribe = () => () => {}

/**
 * false on the server and while React hydrates its HTML, true afterwards (and
 * from the first render in a client-only app). Anything read from the browser
 * waits for it, so the first client render matches the server's.
 */
export const useHydrated = () =>
  React.useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  )

/** useLayoutEffect, without React 18's warning on the server */
export const useBrowserLayoutEffect =
  typeof window === "undefined" ? React.useEffect : React.useLayoutEffect
