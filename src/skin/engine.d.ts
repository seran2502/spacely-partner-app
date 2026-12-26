import type { Engine, Trail } from '../engine/types'
import type { LoadedVersion } from '../versions/index.js'

export interface AppOptions {
  app: 's' | 'p'
  v: HTMLElement
  vo: HTMLElement
  version: LoadedVersion
  /** Screens by id: [name, section, html]. */
  screens: Record<string, string[]>
  /** Screen to open first. Without it the app starts with the splash. */
  start?: string
  /** The way back from the design that was showing before. */
  trail?: Trail
  openPartner?: () => void
  onScreen?: (screen: string) => void
  debug?: boolean
}
export interface SkinEngine extends Engine {
  setVersion(version: LoadedVersion): void
}
export function startApp(options: AppOptions): SkinEngine
