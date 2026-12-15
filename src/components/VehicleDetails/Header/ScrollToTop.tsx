'use client'
import { useLayoutEffect } from 'react'

/**
 * @description Scrolls the window to the top once, when the vehicle details layout mounts.
 * Next.js only scrolls when the new page segment is off-screen, and the tall Header sits in the layout above it.
 * Render it after `{children}` so it runs after Next.js's own scroll handler.
 * @returns null, renders nothing
 */
export default function ScrollToTop() {
   useLayoutEffect(() => {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
   }, [])
   return null
}
