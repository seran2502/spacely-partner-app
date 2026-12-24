import { useRef } from 'react'
import { AppStage } from './components/AppStage'
import { VersionSwitcher } from './components/VersionSwitcher'
import { useVersion } from './hooks/useVersion'
import { useViewportFit } from './hooks/useViewportFit'
import { APP } from './config'

export default function App() {
  const viewport = useRef<HTMLElement>(null)
  const fit = useViewportFit(viewport)
  const [version, chooseVersion] = useVersion()
  return (
    <>
      <main ref={viewport} className={fit?.full ? 'viewport viewport--full' : 'viewport'} aria-label={APP.name}>
        {fit && <AppStage fit={fit} version={version} />}
      </main>
      {fit && <VersionSwitcher value={version} onChange={chooseVersion} compact={fit.full} />}
    </>
  )
}
