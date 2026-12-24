import { useEffect, useRef, useState } from 'react'
import { VERSIONS } from '../versions/index.js'
import { ORIGINAL } from '../hooks/useVersion'

interface Props {
  value: string
  onChange: (id: string) => void
  /** true on phones: a small button at the screen edge and a sheet from the bottom. */
  compact: boolean
}

const ALL = [{ id: ORIGINAL, name: 'Original', note: 'The design this app had before.', swatch: ['#fff3ec', '#0d1116', '#ff5b37'] }, ...VERSIONS]

/** Lets anyone change the look of the app. It sits outside the app screen and is not part of any version. */
export function VersionSwitcher({ value, onChange, compact }: Props) {
  const [open, setOpen] = useState(false)
  const panel = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const current = ALL.find(v => v.id === value) ?? ALL[0]
  const step = (by: number) => onChange(ALL[(ALL.indexOf(current) + by + ALL.length) % ALL.length].id)

  useEffect(() => {
    if (!open) return
    panel.current?.querySelector<HTMLInputElement>('input:checked')?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      button.current?.focus()
    }
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node
      if (compact && !panel.current?.contains(t) && !button.current?.contains(t)) setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', onDown)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', onDown)
    }
  }, [open, compact])

  if (new URLSearchParams(location.search).get('switcher') === '0') return null
  return (
    <div className={compact ? 'vs vs--compact' : 'vs'}>
      <div className="vs__bar">
        {!compact && (
          <button type="button" className="vs__step" aria-label="Previous version" onClick={() => step(-1)}>
            <Arrow left />
          </button>
        )}
        <button
          ref={button}
          type="button"
          className="vs__open"
          aria-expanded={open}
          aria-controls="versions"
          aria-label={`Version: ${current.name}. Choose another version`}
          onClick={() => setOpen(o => !o)}
        >
          <Swatch colours={current.swatch} />
          {!compact && <span>{current.name}</span>}
        </button>
        {!compact && (
          <button type="button" className="vs__step" aria-label="Next version" onClick={() => step(1)}>
            <Arrow />
          </button>
        )}
      </div>
      {open && (
        <div ref={panel} id="versions" className="vs__panel" role="dialog" aria-label="Versions">
          <div className="vs__head">
            <h2>Versions</h2>
            <button type="button" onClick={() => { setOpen(false); button.current?.focus() }}>
              Close
            </button>
          </div>
          <div className="vs__list" role="radiogroup" aria-label="Versions">
            {ALL.map(v => (
              <label key={v.id} className="vs__item">
                <input type="radio" name="version" value={v.id} checked={v.id === value} onChange={() => onChange(v.id)} />
                <Swatch colours={v.swatch} />
                <span className="vs__text">
                  <b>{v.id === ORIGINAL ? v.name : `${Number(v.id)}. ${v.name}`}</b>
                  <span>{v.note}</span>
                </span>
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function Swatch({ colours }: { colours: string[] }) {
  return (
    <span className="vs__swatch" aria-hidden="true">
      {colours.map(c => (
        <i key={c} style={{ background: c }} />
      ))}
    </span>
  )
}

function Arrow({ left }: { left?: boolean }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={left ? 'm15 6-6 6 6 6' : 'm9 6 6 6-6 6'} />
    </svg>
  )
}
