import { useCallback, useEffect, useState } from 'react'
import { VERSIONS } from '../versions/index.js'

/** The design the app had before the 20 versions. */
export const ORIGINAL = '00'
const KEY = 'spacely.version'
const known = (id: string | null) => (id && (id === ORIGINAL || VERSIONS.some(v => v.id === id)) ? id : null)

function initial() {
  const fromUrl = known(new URLSearchParams(location.search).get('v')?.padStart(2, '0') ?? null)
  if (fromUrl) return fromUrl
  // A page can also name its first version itself: <html data-version="07">.
  const fromPage = known(document.documentElement.dataset.version ?? null)
  if (fromPage) return fromPage
  try {
    return known(localStorage.getItem(KEY)) ?? ORIGINAL
  } catch {
    return ORIGINAL
  }
}

/** The chosen version. It is kept in the address (?v=07), so a link opens the same one, and in this browser. */
export function useVersion() {
  const [id, setId] = useState(initial)
  const choose = useCallback((next: string) => setId(next), [])
  useEffect(() => {
    const url = new URL(location.href)
    url.searchParams.set('v', id)
    try {
      history.replaceState(history.state, '', url)
      localStorage.setItem(KEY, id)
    } catch {
      // Private browsing: the choice lasts until the page is closed.
    }
  }, [id])
  return [id, choose] as const
}
