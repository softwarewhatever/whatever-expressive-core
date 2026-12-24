"use client"

/* eslint-disable react-refresh/only-export-components */
import * as React from "react"

import {
  DARK_QUERY,
  MODE_STORAGE_KEY,
  type ColorMode,
  type ResolvedColorMode,
} from "./color-mode.js"
import { useHydrated } from "./use-hydrated.js"

export type ColorModeProviderProps = {
  children: React.ReactNode
  /** the mode before the user chooses one (default `system`) */
  defaultMode?: ColorMode
  /** localStorage key of the chosen mode */
  storageKey?: string
  /** no transitions while the colors swap, so nothing animates through gray */
  disableTransitionOnChange?: boolean
  /** key that toggles light/dark outside text fields; `false` turns it off */
  toggleKey?: string | false
}

type ColorModeContextValue = {
  /** the chosen mode, possibly `system` */
  mode: ColorMode
  /** light or dark, whatever is on screen right now */
  resolvedMode: ResolvedColorMode
  setMode: (mode: ColorMode) => void
  /** light ↔ dark (from `system`, goes to the opposite of the OS) */
  toggleMode: () => void
}

const MODES: readonly ColorMode[] = ["light", "dark", "system"]

const ColorModeContext = React.createContext<ColorModeContextValue | undefined>(
  undefined
)

const isColorMode = (value: string | null): value is ColorMode =>
  MODES.some((m) => m === value)

const subscribeSystem = (onChange: () => void) => {
  const query = window.matchMedia(DARK_QUERY)
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}
const systemIsDark = () => window.matchMedia(DARK_QUERY).matches

const opposite = (mode: ResolvedColorMode): ResolvedColorMode =>
  mode === "dark" ? "light" : "dark"

/** the mode the user chose, null before they choose one */
function readMode(key: string): ColorMode | null {
  try {
    const stored = localStorage.getItem(key)
    return isColorMode(stored) ? stored : null
  } catch {
    return null
  }
}

function writeMode(key: string, mode: ColorMode) {
  try {
    localStorage.setItem(key, mode)
  } catch {
    // storage may be blocked: the mode still applies
  }
}

/** Suspends CSS transitions; call the returned function to bring them back. */
function pauseTransitions() {
  const style = document.createElement("style")
  style.textContent =
    "*,*::before,*::after{-webkit-transition:none!important;transition:none!important}"
  document.head.appendChild(style)

  return () => {
    // force a style flush, then lift the pause after the new colors painted
    window.getComputedStyle(document.body)
    requestAnimationFrame(() => {
      requestAnimationFrame(() => style.remove())
    })
  }
}

function isTextEntry(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable ||
      target.closest("input, textarea, select, [contenteditable='true']") !==
        null)
  )
}

/**
 * Light / dark / system. Puts `light` or `dark` on `<html>` as a class; every
 * M3 color role follows it. Which colors those roles have is the job of
 * `M3ThemeProvider`.
 */
export function ColorModeProvider({
  children,
  defaultMode = "system",
  storageKey = MODE_STORAGE_KEY,
  disableTransitionOnChange = true,
  toggleKey = "d",
}: ColorModeProviderProps) {
  const hydrated = useHydrated()
  const [chosenMode, setChosenMode] = React.useState(() => readMode(storageKey))
  const mode = (hydrated ? chosenMode : null) ?? defaultMode
  const systemDark = React.useSyncExternalStore(
    subscribeSystem,
    systemIsDark,
    () => false
  )
  const systemMode: ResolvedColorMode = systemDark ? "dark" : "light"
  const resolvedMode = mode === "system" ? systemMode : mode

  const setMode = React.useCallback(
    (next: ColorMode) => {
      writeMode(storageKey, next)
      setChosenMode(next)
    },
    [storageKey]
  )

  const toggleMode = React.useCallback(
    () => setMode(opposite(resolvedMode)),
    [resolvedMode, setMode]
  )

  // put the resolved mode on <html>, once the user's choice is known
  React.useEffect(() => {
    if (!hydrated) return
    const { classList } = document.documentElement
    if (classList.contains(resolvedMode) && !classList.contains(opposite(resolvedMode)))
      return
    const resume = disableTransitionOnChange ? pauseTransitions() : null
    classList.remove("light", "dark")
    classList.add(resolvedMode)
    resume?.()
  }, [hydrated, resolvedMode, disableTransitionOnChange])

  React.useEffect(() => {
    if (toggleKey === false) return undefined
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return
      if (isTextEntry(event.target)) return
      if (event.key.toLowerCase() !== toggleKey.toLowerCase()) return
      toggleMode()
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [toggleKey, toggleMode])

  // another tab changed it
  React.useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.storageArea !== localStorage || event.key !== storageKey) return
      setChosenMode(isColorMode(event.newValue) ? event.newValue : null)
    }
    window.addEventListener("storage", onStorage)
    return () => window.removeEventListener("storage", onStorage)
  }, [storageKey])

  const value = React.useMemo(
    () => ({ mode, resolvedMode, setMode, toggleMode }),
    [mode, resolvedMode, setMode, toggleMode]
  )

  return (
    <ColorModeContext.Provider value={value}>
      {children}
    </ColorModeContext.Provider>
  )
}

export function useColorMode() {
  const ctx = React.useContext(ColorModeContext)
  if (!ctx)
    throw new Error("useColorMode must be used within a ColorModeProvider")
  return ctx
}
