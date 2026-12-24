"use client"

import { addCollection, type IconifyJSON } from "@iconify/react/offline"

import coreIcons from "./icon-data.js"

/*
 * Icons are bundled, not fetched: the glyphs the core and Expressiveness components use
 * are in icon-data.ts and registered here.
 * Consumer apps pass their own icon bundle via `<ExpressivenessProvider icons={appIcons}>`
 * or `registerIcons(appIcons)`.
 */
// replaced by the bundler (Vite, Next…), so this is dev-only code
declare const process: { env: { NODE_ENV?: string } }

const known = new Set<string>()
const registered = new WeakSet<IconifyJSON>()

/** register more icons, e.g. from an Iconify JSON file (idempotent) */
export function registerIcons(data: IconifyJSON) {
  if (registered.has(data)) return
  registered.add(data)
  addCollection(data)
  const prefix = data.prefix ?? ""
  for (const name of [
    ...Object.keys(data.icons ?? {}),
    ...Object.keys(data.aliases ?? {}),
  ])
    known.add(`${prefix}:${name}`)
}
registerIcons(coreIcons)

const warned = new Set<string>()

/** in development, say once when an icon was never bundled */
export function warnIfMissing(icon: string) {
  if (process.env.NODE_ENV === "production") return
  if (known.has(icon) || warned.has(icon)) return
  warned.add(icon)
  console.warn(`[expressiveness] Icon "${icon}" is not registered. Pass its Iconify JSON to <ExpressivenessProvider icons={...}> or registerIcons().`)
}
