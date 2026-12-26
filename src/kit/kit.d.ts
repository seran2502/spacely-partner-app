import type { Engine, Trail } from '../engine/types'
export interface KitOptions {
  app: 's' | 'p'
  v: HTMLElement
  vo: HTMLElement
  /** Screen to open first. Without it the app starts with the splash. */
  start?: string
  /** The way back from the design that was showing before. */
  trail?: Trail
  openPartner?: () => void
  onScreen?: (screen: string) => void
  debug?: boolean
}
export function startKit(opts: KitOptions): Engine
