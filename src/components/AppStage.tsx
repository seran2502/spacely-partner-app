import { useEffect, useRef } from 'react'
import { startEngine } from '../engine/engine'
import type { Engine, ScreenData } from '../engine/types'
import screens from '../data/screens.json'
import { APP } from '../config'
import { DESIGN_WIDTH, type Fit } from '../hooks/useViewportFit'
import { useBrowserBack } from '../hooks/useBrowserBack'

interface Props {
  fit: Fit
}

/** The app screen. Screens are drawn at 393 px wide and scaled to fit the viewport. */
export function AppStage({ fit }: Props) {
  const screenRef = useRef<HTMLDivElement>(null)
  const outgoingRef = useRef<HTMLDivElement>(null)
  const engine = useRef<Engine | null>(null)
  const firstHeight = useRef(fit.height)

  useEffect(() => {
    const v = screenRef.current
    const vo = outgoingRef.current
    if (!v || !vo) return
    vo.inert = true
    const e = startEngine(
      {
        app: APP.id,
        v,
        vo,
        height: firstHeight.current,
        openPartner: APP.partnerUrl ? () => window.open(APP.partnerUrl, '_blank', 'noopener') : undefined,
        onScreen: screen => {
          document.documentElement.dataset.screen = screen
        },
        debug: import.meta.env.DEV || new URLSearchParams(location.search).has('debug'),
      },
      screens as ScreenData,
    )
    engine.current = e
    return () => {
      e.destroy()
      engine.current = null
    }
  }, [])

  useEffect(() => {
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
