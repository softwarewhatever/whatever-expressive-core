/** What the user chose. `system` follows the OS. */
export type ColorMode = "light" | "dark" | "system"
/** What is on screen: `system` resolved to light or dark. */
export type ResolvedColorMode = "light" | "dark"

export const DARK_QUERY = "(prefers-color-scheme: dark)"
export const MODE_STORAGE_KEY = "color-mode"

export type ColorModeScriptProps = {
  /** same as the provider's `mode` / `defaultMode` (default `system`) */
  mode?: ColorMode
  /** same as the provider's `modeStorageKey` / `storageKey` */
  storageKey?: string
  /** for a Content-Security-Policy that needs one */
  nonce?: string
}

// "<" could close the script tag
const literal = (value: string) =>
  JSON.stringify(value).replaceAll("<", "\\u003c")

/**
 * For server-rendered apps: puts `light` or `dark` on `<html>` before the first
 * paint, so dark mode does not flash light while React loads. Render it in
 * `<head>` and set `suppressHydrationWarning` on `<html>`.
 */
export function ColorModeScript({
  mode = "system",
  storageKey = MODE_STORAGE_KEY,
  nonce,
}: ColorModeScriptProps) {
  const js = `(function(){var m;try{m=localStorage.getItem(${literal(storageKey)})}catch(e){}if(m!=="light"&&m!=="dark"&&m!=="system")m=${literal(mode)};if(m==="system")m=matchMedia(${literal(DARK_QUERY)}).matches?"dark":"light";var c=document.documentElement.classList;c.remove("light","dark");c.add(m)})()`
  return (
    <script
      nonce={nonce}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: js }}
    />
  )
}
