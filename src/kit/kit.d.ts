import type { Engine } from '../engine/types'
export interface KitOptions {
  app: 's' | 'p'
  v: HTMLElement
  vo: HTMLElement
  /** Screen to open first. Without it the app starts with the splash. */
  start?: string
  openPartner?: () => void
  onScreen?: (screen: string) => void
  debug?: boolean
}
export function startKit(opts: KitOptions): Engine
