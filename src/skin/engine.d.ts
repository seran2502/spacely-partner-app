export interface AppOptions {
  app: 's' | 'p'
  /** Element that shows the current screen. */
  v: HTMLElement
  /** Element that holds the outgoing screen during a transition. */
  vo: HTMLElement
  /** Screens by id: [name, section, html]. */
  screens: Record<string, string[]>
  /** Screen to open first. Without it the app starts with the splash. */
  start?: string
  /** Called when a seeker taps "Have space to share?". */
  openPartner?: () => void
  /** Called after every screen change with the screen id. */
  onScreen?: (screen: string) => void
  /** Exposes window.__spacely for automated tests. */
  debug?: boolean
}
export interface Engine {
  /** Goes back one screen. Returns false when there is nowhere to go back to. */
  back(): boolean
  /** Re-lays out the current screen for a new available height. */
  setHeight(height: number): void
  reset(): void
  destroy(): void
  readonly current: string
}
export function startApp(options: AppOptions): Engine
