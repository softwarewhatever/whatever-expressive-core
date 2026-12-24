"use client"

import * as React from "react"

import { themeCss, type SchemeOptions } from "./color.js"

type M3ThemeScopeProps = React.ComponentPropsWithoutRef<"div"> &
  Pick<SchemeOptions, "source" | "variant" | "contrast" | "spec" | "surfaceTint">

/**
 * A subtree with its own color scheme, independent of the page theme: a card
 * tinted by an album cover, a preview of a theme before applying it.
 *
 * Light or dark follows the page (the `.dark` class). Everything that uses the
 * M3 roles (`bg-primary-container`, `text-on-surface`…) picks the scope's
 * colors up; the shadcn aliases (`bg-background`, `bg-muted`) stay on the
 * page theme.
 */
const M3ThemeScope = React.forwardRef<HTMLDivElement, M3ThemeScopeProps>(function M3ThemeScope({
  source,
  variant = "tonalSpot",
  contrast,
  spec,
  surfaceTint,
  className,
  children,
  ...props
}, ref) {
  const id = "m3-scope-" + React.useId().replace(/[^a-zA-Z0-9]/g, "")
  const css = React.useMemo(
    () =>
      themeCss(
        { source, variant, contrast, spec, surfaceTint },
        { light: `.${id}`, dark: `.dark .${id}` }
      ),
    [id, source, variant, contrast, spec, surfaceTint]
  )

  return (
    <div
      ref={ref}
      data-slot="theme-scope"
      data-surface="surface"
      className={[id, "bg-surface text-on-surface", className]
        .filter(Boolean)
        .join(" ")}
      {...props}
    >
      <style>{css}</style>
      {children}
    </div>
  )
})

export { M3ThemeScope }
