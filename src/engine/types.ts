export type AppId = 's' | 'p'

/** Screen designs exported from Figma plus the mock catalogue and icon set. */
export interface ScreenData {
  S: Partial<Record<AppId, Record<string, string>>>
  X: Record<string, unknown>
  I: Record<string, string>
}

export interface EngineOptions {
  /** Which app this build is: 's' = Spacely (seeker), 'p' = Spacely Partner (host). */
  app: AppId
  /** Element that shows the current screen. */
  v: HTMLElement
  /** Element that holds the outgoing screen during a transition. */
  vo: HTMLElement
  /** Design height of the screen in CSS pixels (width is always 393). */
  height: number
  /** Called when a seeker taps "Have space to share?". */
  openPartner?: () => void
  /** Called after every screen change with the screen id. */
  onScreen?: (screen: string) => void
  /** Exposes window.__spacely for automated tests. */
  debug?: boolean
}

/** Where the person is and how they got there. Handed over when another design takes over. */
export interface Trail {
  stack: string[]
  state: Record<string, unknown>
}

export interface Engine {
  /** Goes back one screen. Returns false when there is nowhere to go back to. */
  back(): boolean
  /** Re-lays out the current screen for a new available height. */
  setHeight(height: number): void
  /** Clears saved demo data and starts the app again. */
  reset(): void
  destroy(): void
  readonly current: string
  readonly trail: Trail
}
