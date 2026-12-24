"use client"

import * as React from "react"
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip"
import type { IconifyJSON } from "@iconify/react/offline"

import type { ColorMode } from "./color-mode.js"
import { ColorModeProvider } from "./color-mode-provider.js"
import type { SchemeSource, SchemeVariant, SpecVersion } from "./color.js"
import { registerIcons } from "./icon-registry.js"
import { M3ThemeProvider } from "./m3-theme-provider.js"
import type { ContrastSetting, M3Theme, MotionScheme } from "./theme.js"

export type ExpressivenessProviderProps = {
  children: React.ReactNode
  /** Brand seed color (`#RRGGBB`). Automatically selects `tonalSpot` when `variant` is omitted. */
  primary?: string
  /** Full key-color source (for `image` variant or explicit palettes). Overrides `primary`. */
  source?: SchemeSource
  /** Scheme variant. Defaults to `tonalSpot` when `primary`/`source` is given, else `baseline`. */
  variant?: SchemeVariant
  /** Contrast level; `system` follows `prefers-contrast: more`. */
  contrast?: ContrastSetting
  /** Material dynamic color spec version. */
  spec?: SpecVersion
  /** Motion scheme (`expressive` or `standard`). */
  motion?: MotionScheme
  /** Multiplier for every corner radius (1 = M3 scale). */
  shapeScale?: number
  /** Scales neutral & neutral-variant chroma (0 = pure neutral, 1 = M3 default, max 2). */
  surfaceTint?: number
  /** Color mode (`light`, `dark`, or `system`) until the user chooses one with `setMode`. */
  mode?: ColorMode
  /**
   * Persist user theme overrides in `localStorage`.
   * - `false` (default): props always win (ideal for branded/white-label apps).
   * - `true`: persists under `"m3-theme"`.
   * - `string`: persists under that custom storage key.
   */
  persist?: boolean | string
  /** `localStorage` key for color mode (default `"color-mode"`). */
  modeStorageKey?: string
  /** Single-key shortcut to toggle light/dark; `false` by default for WCAG 2.1.4. */
  toggleKey?: string | false
  /** Extra Iconify JSON icon bundle(s) registered before children render. */
  icons?: IconifyJSON | IconifyJSON[]
  /** Wraps children in a Base UI `Tooltip.Provider` with this delay (ms), or `false` to disable. */
  tooltipDelay?: number | false
}

/**
 * Single entry point for Material 3 Expressive:
 *
 * ```tsx
 * <ExpressivenessProvider primary="#0B57D0">
 *   <App />
 * </ExpressivenessProvider>
 * ```
 */
function ExpressivenessProvider({
  children,
  primary,
  source,
  variant,
  contrast = "system",
  spec = "2021",
  motion = "expressive",
  shapeScale = 1,
  surfaceTint = 1,
  mode = "system",
  persist = false,
  modeStorageKey = "color-mode",
  toggleKey = false,
  icons,
  tooltipDelay = 500,
}: ExpressivenessProviderProps) {
  React.useMemo(() => {
    if (!icons) return
    const list = Array.isArray(icons) ? icons : [icons]
    for (const bundle of list) registerIcons(bundle)
  }, [icons])

  const resolvedSource = source ?? (primary ? { primary } : undefined)
  const resolvedVariant: SchemeVariant =
    variant ?? (resolvedSource ? "tonalSpot" : "baseline")

  const defaultTheme: Partial<M3Theme> = {
    ...(resolvedSource ? { source: resolvedSource } : {}),
    variant: resolvedVariant,
    contrast,
    spec,
    motion,
    shapeScale,
    surfaceTint,
  }

  const shouldPersist = persist !== false
  const storageKey = typeof persist === "string" ? persist : "m3-theme"

  const content =
    tooltipDelay === false ? (
      children
    ) : (
      <TooltipPrimitive.Provider data-slot="tooltip-provider" delay={tooltipDelay}>
        {children}
      </TooltipPrimitive.Provider>
    )

  return (
    <ColorModeProvider
      defaultMode={mode}
      storageKey={modeStorageKey}
      toggleKey={toggleKey}
    >
      <M3ThemeProvider
        defaultTheme={defaultTheme}
        persist={shouldPersist}
        storageKey={storageKey}
      >
        {content}
      </M3ThemeProvider>
    </ColorModeProvider>
  )
}

export { ExpressivenessProvider }
