import { useEffect, useRef } from 'react'
import { startKit } from '../kit/kit.js'
import kitCss from '../kit/kit.css?inline'
import kitAppCss from '../kit/kit-app.css?inline'
import { startApp, type SkinEngine } from '../skin/engine.js'
import { setAssetBase } from '../skin/render.js'
import { styleSheet } from '../skin/style.js'
import flowCss from '../flow/flow.css?inline'
import { VERSIONS } from '../versions/index.js'
import type { Engine } from '../engine/types'
import { APP } from '../config'
import { DESIGN_WIDTH, type Fit } from '../hooks/useViewportFit'
import { ORIGINAL } from '../hooks/useVersion'
import { useBrowserBack } from '../hooks/useBrowserBack'

interface Props {
  fit: Fit
  /** Id of the chosen version, "00" for the original design. */
  version: string
}

const debug = import.meta.env.DEV || new URLSearchParams(location.search).has('debug')
const openPartner = APP.partnerUrl ? () => window.open(APP.partnerUrl, '_blank', 'noopener') : undefined
const loadScreens = () => import('../skin/data/screens.json')
setAssetBase(import.meta.env.BASE_URL)

/** The app screen. Screens are drawn at 393 px wide and scaled to fit the viewport. */
export function AppStage({ fit, version }: Props) {
  const screenRef = useRef<HTMLDivElement>(null)
  const outgoingRef = useRef<HTMLDivElement>(null)
  const engine = useRef<Engine | null>(null)
  /** Set while one of the 45 versions runs; they can change place without a restart. */
  const skin = useRef<SkinEngine | null>(null)
  const screen = useRef<string | undefined>(new URLSearchParams(location.search).get('screen') ?? undefined)

  useEffect(() => {
    const v = screenRef.current
    const vo = outgoingRef.current
    if (!v || !vo) return
    vo.inert = true
    let cancelled = false
    const onScreen = (id: string) => {
      screen.current = id
      document.documentElement.dataset.screen = id
      const phone = v.querySelector('.phone')
      if (phone && version !== ORIGINAL) document.documentElement.style.setProperty('--page', getComputedStyle(phone).backgroundColor)
      else document.documentElement.style.removeProperty('--page')
    }
    const show = async () => {
      const info = VERSIONS.find(x => x.id === version)
      const loaded = info && (await Promise.all([info.load(), loadScreens()]))
      if (cancelled) return
      const style = document.getElementById('app-style') ?? document.head.appendChild(Object.assign(document.createElement('style'), { id: 'app-style' }))
      document.documentElement.dataset.version = version
      if (loaded) {
        const [{ default: next }, screens] = loaded
        style.textContent = styleSheet(next, import.meta.env.BASE_URL) + flowCss
        if (skin.current) {
          skin.current.setVersion(next)
          return
        }
        const trail = engine.current?.trail
        engine.current?.destroy()
        engine.current = skin.current = startApp({
          app: APP.id, v, vo, version: next, screens: screens.default as Record<string, string[]>, start: screen.current, trail, openPartner, onScreen, debug,
        })
      } else {
        const trail = engine.current?.trail
        engine.current?.destroy()
        skin.current = null
        style.textContent = kitCss + kitAppCss + flowCss
        engine.current = startKit({ app: APP.id, v, vo, start: screen.current, trail, openPartner, onScreen, debug })
      }
    }
    void show()
    return () => {
      cancelled = true
    }
  }, [version])

  useEffect(
    () => () => {
      engine.current?.destroy()
      engine.current = skin.current = null
    },
    [],
  )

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
