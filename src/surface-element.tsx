import type * as React from 'react'

import { cn } from './cn'
import type { SurfaceRole } from './surface'

/** Paints an element that has `data-surface`, for when `Surface` cannot be used */
export const surfaceClass = 'bg-(--surface-fill) text-(color:--surface-content)'

/**
 * A painted area. Leave `color` out to get one that stands apart from whatever
 * it is placed on; set it for a fixed region (navigation is `surface-container`)
 * or an accent. Text color follows, and children adapt to it.
 */
export function Surface({
  color,
  className,
  ...props
}: React.ComponentProps<'div'> & { color?: SurfaceRole }) {
  return (
    <div
      data-slot="surface"
      data-surface={color ?? 'auto'}
      className={cn(surfaceClass, 'text-body-medium', className)}
      {...props}
    />
  )
}
