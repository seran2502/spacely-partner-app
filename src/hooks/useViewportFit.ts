import { useLayoutEffect, useState, type RefObject } from 'react'

export const DESIGN_WIDTH = 393
export const DESIGN_HEIGHT = 852

export interface Fit {
  /** CSS scale applied to the 393 px wide design. */
  scale: number
  /** Design height of the app in CSS pixels before scaling. */
  height: number
  /** true on phones: the app fills the whole screen. */
  full: boolean
}

const PAD = 24

/**
 * Phones (portrait, up to 600 px wide) get the app full screen: the design is scaled to
 * the screen width and made as tall as the screen allows. Everything larger gets the app
 * centred at its original proportions, as large as the viewport height allows. On short
 * laptop screens the app keeps a readable size and becomes shorter instead of tiny;
 * the content area scrolls inside the app, never the page.
 */
export function computeFit(width: number, height: number): Fit {
  if (width <= 500 || (width <= 600 && height > width)) {
    const scale = width / DESIGN_WIDTH
    const h = Math.round(Math.min(1100, Math.max(540, height / scale)))
    return { scale, height: h, full: true }
  }
  const maxW = (width - PAD) / DESIGN_WIDTH
  let scale = Math.min(1.2, (height - PAD) / DESIGN_HEIGHT, maxW)
  let h = DESIGN_HEIGHT
  if (scale < 0.8) {
    scale = Math.min(0.8, maxW)
    h = Math.min(DESIGN_HEIGHT, Math.max(600, Math.floor((height - PAD) / scale)))
    if (h * scale > height - PAD) scale = (height - PAD) / h
  }
  return { scale: Math.max(0.3, scale), height: h, full: false }
}

export function useViewportFit(ref: RefObject<HTMLElement | null>): Fit | null {
  const [fit, setFit] = useState<Fit | null>(null)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const measure = () => {
      const r = el.getBoundingClientRect()
      const cs = getComputedStyle(el)
      const w = r.width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)
      const h = r.height - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom)
      const next = computeFit(Math.floor(w), Math.floor(h))
      setFit(prev =>
        prev && prev.full === next.full && prev.height === next.height && Math.abs(prev.scale - next.scale) < 0.001 ? prev : next,
      )
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    window.addEventListener('orientationchange', measure)
    return () => {
      ro.disconnect()
      window.removeEventListener('orientationchange', measure)
    }
  }, [ref])
  return fit
}
