import { useRef } from 'react'
import { AppStage } from './components/AppStage'
import { useViewportFit } from './hooks/useViewportFit'
import { APP } from './config'

export default function App() {
  const viewport = useRef<HTMLElement>(null)
  const fit = useViewportFit(viewport)
  return (
    <main ref={viewport} className={fit?.full ? 'viewport viewport--full' : 'viewport'} aria-label={APP.name}>
      {fit && <AppStage fit={fit} />}
    </main>
  )
}
