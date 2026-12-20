import { useEffect, type RefObject } from 'react'
import type { Engine } from '../engine/types'

/**
 * Makes the browser and Android back button go back inside the app. When the app has
 * nowhere left to go back to, the browser leaves the page as usual.
 */
export function useBrowserBack(engine: RefObject<Engine | null>) {
  useEffect(() => {
    if (!history.state?.spacely) history.pushState({ spacely: true }, '')
    const onPop = () => {
      const moved = engine.current?.back() ?? false
      if (moved) history.pushState({ spacely: true }, '')
      else history.back()
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [engine])
}
