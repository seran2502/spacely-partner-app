import type { Engine } from '../engine/types'
export interface KitOptions {
  app: 's' | 'p'
  v: HTMLElement
  vo: HTMLElement
  openPartner?: () => void
  onScreen?: (screen: string) => void
  debug?: boolean
}
export function startKit(opts: KitOptions): Engine
