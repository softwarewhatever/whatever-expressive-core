// Single public entry point for whatever-expressive-core

export { M3eProvider, type M3eProviderProps } from "./m3e-provider"
export {
  M3ThemeProvider,
  useM3Theme,
  DEFAULT_M3_THEME,
  SHAPE_SCALE,
  type M3Theme,
  type M3ThemeProviderProps,
  type MotionScheme,
  type ContrastSetting,
} from "./m3-theme-provider"
export {
  ColorModeProvider,
  useColorMode,
  type ColorMode,
  type ResolvedColorMode,
  type ColorModeProviderProps,
} from "./color-mode-provider"
export { M3ThemeScope } from "./m3-theme-scope"
export { PortalContainer, usePortalContainer } from "./portal-container"
export { useIsMobile } from "./use-mobile"
export { useStandardGroup } from "./use-standard-group"

export { Surface, surfaceClass } from "./surface-element"
export { Icon, registerIcons, symbolName } from "./icon"
export { Ripple } from "./ripple"
export * from "./symbols"

export { cn, clsx, twJoin } from "./cn"
export * from "./color"
export * from "./surface"
export * from "./shapes"
export * from "./shape-library"
