import {
  BASELINE_SEED,
  type ContrastLevel,
  type SchemeSource,
  type SchemeVariant,
  type SpecVersion,
} from "./color.js"

export type MotionScheme = "expressive" | "standard"
/** `system` is high when the OS asks for more contrast, standard otherwise */
export type ContrastSetting = ContrastLevel | "system"

export const SHAPE_SCALE = { min: 0, max: 2 } as const

export type M3Theme = {
  source: SchemeSource
  variant: SchemeVariant
  contrast: ContrastSetting
  /** color spec for dynamic schemes (Compose uses 2021) */
  spec: SpecVersion
  motion: MotionScheme
  /** multiplies every corner radius: 0.35 ≈ square, 1 = M3, 1.6 ≈ round */
  shapeScale: number
  /** scales neutral & neutral-variant chroma: 0 = pure neutral, 1 = M3 default */
  surfaceTint: number
}

export const DEFAULT_M3_THEME: M3Theme = {
  source: { primary: BASELINE_SEED },
  variant: "baseline",
  contrast: "system",
  spec: "2021",
  motion: "expressive",
  shapeScale: 1,
  surfaceTint: 1,
}
