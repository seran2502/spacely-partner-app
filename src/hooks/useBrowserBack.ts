import { useEffect, type RefObject } from 'react'
import type { Engine } from '../skin/engine.js'

/**
 * Makes the browser and Android back button go back inside the app. When the app has
 * nowhere left to go back to, the browser leaves the page as usual.
 *
 * One extra history entry catches the back button. It is used up when Back is pressed on
 * Home and there is no earlier page to leave to, or when someone returns to the app with
 * Forward, so every tap makes sure it is there before the next screen opens.
 */
export function useBrowserBack(engine: RefObject<Engine | null>) {
  useEffect(() => {
    const arm = () => {
      if (!history.state?.spacely) history.pushState({ spacely: true }, '')
    }
    const onPop = () => {
      // Forward leads onto the extra entry itself: nothing to go back from.
      if (history.state?.spacely) return
      if (engine.current?.back()) arm()
      else history.back()
    }
    arm()
    window.addEventListener('popstate', onPop)
    window.addEventListener('click', arm, true)
    window.addEventListener('keydown', arm, true)
    return () => {
      window.removeEventListener('popstate', onPop)
      window.removeEventListener('click', arm, true)
      window.removeEventListener('keydown', arm, true)
    }
  }, [engine])
}
