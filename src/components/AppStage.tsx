import { useEffect, useRef } from 'react'
import { startKit } from '../kit/kit.js'
import type { Engine } from '../engine/types'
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

  useEffect(() => {
    const v = screenRef.current
    const vo = outgoingRef.current
    if (!v || !vo) return
    vo.inert = true
    const e = startKit({
        app: APP.id,
        v,
        vo,
        openPartner: APP.partnerUrl ? () => window.open(APP.partnerUrl, '_blank', 'noopener') : undefined,
        onScreen: screen => {
          document.documentElement.dataset.screen = screen
        },
        debug: import.meta.env.DEV || new URLSearchParams(location.search).has('debug'),
      })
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
