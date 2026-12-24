/**
 * The parts of Google's material-color-utilities the core uses. The published
 * package imports its own files without extensions, which Node cannot resolve,
 * so scripts/build.mjs bundles it into this module.
 */
export {
  Contrast,
  DynamicScheme,
  Hct,
  MaterialDynamicColors,
  TonalPalette,
  Variant,
  argbFromHex,
  hexFromArgb,
  type DynamicColor,
} from "@material/material-color-utilities"
