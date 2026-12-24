export interface VersionInfo {
  id: string
  slug: string
  name: string
  note: string
  /** Background, main and accent colour, for the picker. */
  swatch: string[]
  load: () => Promise<{ default: LoadedVersion }>
}
/** A version with its theme, home page and options. Only the skin engine looks inside. */
export interface LoadedVersion {
  id: string
  slug: string
  css: string
}
export const VERSIONS: VersionInfo[]
