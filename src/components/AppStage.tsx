import { useEffect, useRef } from 'react'
import { startApp, type Engine } from '../skin/engine.js'
import { setAssetBase } from '../skin/render.js'
import { styleSheet } from '../skin/style.js'
import { APP } from '../config'
import { DESIGN_WIDTH, type Fit } from '../hooks/useViewportFit'
import { useBrowserBack } from '../hooks/useBrowserBack'

const query = new URLSearchParams(location.search)
const debug = import.meta.env.DEV || query.has('debug')
const openPartner = APP.partnerUrl ? () => window.open(APP.partnerUrl, '_blank', 'noopener') : undefined
const loadScreens = () => import('../skin/data/screens.json')
setAssetBase(import.meta.env.BASE_URL)

// Links from the time when the app had several designs still open it; the number is taken off the address.
if (query.has('v')) {
  const url = new URL(location.href)
  url.searchParams.delete('v')
  history.replaceState(history.state, '', url)
}

/** The app screen. Screens are drawn at 393 px wide and scaled to fit the viewport. */
export function AppStage({ fit }: { fit: Fit }) {
  const screenRef = useRef<HTMLDivElement>(null)
  const outgoingRef = useRef<HTMLDivElement>(null)
  const engine = useRef<Engine | null>(null)
  const height = useRef(fit.height)

  useEffect(() => {
    const v = screenRef.current
    const vo = outgoingRef.current
    if (!v || !vo) return
    vo.inert = true
    let cancelled = false
    const style = document.createElement('style')
    style.textContent = styleSheet(import.meta.env.BASE_URL)
    document.head.append(style)
    void loadScreens().then(screens => {
      if (cancelled) return
      engine.current = startApp({
        app: APP.id, v, vo, openPartner, debug,
        screens: screens.default as Record<string, string[]>,
        start: query.get('screen') ?? undefined,
        onScreen: id => {
          const phone = v.querySelector('.phone'), root = document.documentElement
          root.dataset.screen = id
          if (phone) root.style.setProperty('--page', getComputedStyle(phone).backgroundColor)
        },
      })
      engine.current.setHeight(height.current)
    })
    return () => {
      cancelled = true
      engine.current?.destroy()
      engine.current = null
      style.remove()
    }
  }, [])

  useEffect(() => {
    height.current = fit.height
    engine.current?.setHeight(fit.height)
  }, [fit.height])

  useBrowserBack(engine)

  return (
    <div
      className={fit.full ? 'stage stage--full' : 'stage stage--framed'}
      style={{ width: DESIGN_WIDTH * fit.scale, height: fit.height * fit.scale, ['--k' as string]: fit.scale }}
    >
      <div className="stage__canvas" style={{ height: fit.height, transform: `scale(${fit.scale})` }}>
        <div id="vo" ref={outgoingRef} aria-hidden="true" />
        <div id="v" ref={screenRef} aria-live="off" />
      </div>
    </div>
  )
}
