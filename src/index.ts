// Single public entry point for whatever-expressive-core

export { ExpressivenessProvider, type ExpressivenessProviderProps } from "./expressiveness-provider.js"
export {
  M3ThemeProvider,
  useM3Theme,
  type M3ThemeProviderProps,
} from "./m3-theme-provider.js"
export {
  DEFAULT_M3_THEME,
  SHAPE_SCALE,
  type M3Theme,
  type MotionScheme,
  type ContrastSetting,
} from "./theme.js"
export {
  ColorModeProvider,
  useColorMode,
  type ColorModeProviderProps,
} from "./color-mode-provider.js"
export {
  ColorModeScript,
  type ColorMode,
  type ResolvedColorMode,
  type ColorModeScriptProps,
} from "./color-mode.js"
export { M3ThemeScope } from "./m3-theme-scope.js"
export { PortalContainer, usePortalContainer } from "./portal-container.js"
export { useIsMobile } from "./use-mobile.js"
export { useStandardGroup } from "./use-standard-group.js"

export { Surface, surfaceClass } from "./surface-element.js"
export { Icon, registerIcons, symbolName } from "./icon.js"
export { Ripple } from "./ripple.js"
export * from "./symbols.js"

export { cn, clsx, twJoin } from "./cn.js"
export * from "./color.js"
export * from "./surface.js"
export * from "./shapes.js"
export * from "./shape-library.js"
