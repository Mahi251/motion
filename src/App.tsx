import { useCallback, useEffect, useLayoutEffect, useRef } from 'react'
import { ArrowDown, ArrowDownRight, ArrowUpRight, Building2, CarFront, Crosshair, Mouse, X } from 'lucide-react'
import { World } from './World'
import { samplePart } from './timeline/core'
import type { Experience } from './timeline/core'
import { currentChapter, replaceInspection, send, stories, travel, useStory } from './timeline/session'

const modes = ['car', 'house'] as const

export default function App() {
  const viewport = useRef<HTMLDivElement>(null)
  const anchor = useRef<HTMLButtonElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const inspectionOpener = useRef<HTMLElement | null>(null)
  const frozenOffset = useRef<number | null>(null)
  const active = useStory(state => state.active)
  const progress = useStory(state => state.progress[active])
  const inspection = useStory(state => state.inspection)
  const story = stories[active]
  const chapter = currentChapter()
  const chapterIndex = story.chapters.indexOf(chapter)
  const suggested = story.parts.find(part => part.id === chapter.focus)
  const selection = inspection && story.parts.find(part => part.id === inspection.partId)
  const count = String(chapterIndex + 1).padStart(2, '0')
  const total = String(story.chapters.length).padStart(2, '0')
  const interior = (active === 'house' && progress >= .68) || (active === 'car' && progress >= .80)

  const syncOffset = useCallback(() => {
    const view = viewport.current
    if (!view) return
    if (useStory.getState().inspection) {
      if (frozenOffset.current !== null && view.scrollTop !== frozenOffset.current) view.scrollTop = frozenOffset.current
      return
    }
    const normalized = view.scrollTop / travel
    if (normalized !== useStory.getState().progress[useStory.getState().active]) {
      send({ type: 'scroll', progress: normalized })
    }
  }, [])

  const goTo = useCallback((offset: number) => {
    const view = viewport.current
    if (!view || useStory.getState().inspection) return
    view.scrollTop = Math.max(0, Math.min(travel, Math.round(offset)))
    syncOffset()
  }, [syncOffset])

  const inspect = useCallback((partId: string) => {
    const view = viewport.current
    if (!view || useStory.getState().inspection) return
    syncOffset()
    const opener = document.activeElement
    inspectionOpener.current = opener instanceof HTMLElement && opener !== document.body ? opener : view
    frozenOffset.current = view.scrollTop
    send({ type: 'inspect', partId })
    if (!useStory.getState().inspection) frozenOffset.current = null
  }, [syncOffset])

  const close = useCallback(() => {
    const view = viewport.current
    if (view && frozenOffset.current !== null) view.scrollTop = frozenOffset.current
    send({ type: 'close' })
    frozenOffset.current = null
  }, [])

  useLayoutEffect(() => {
    const popup = dialog.current
    if (!popup) return
    if (inspection && !popup.open) popup.showModal()
    if (!inspection && popup.open) {
      popup.close()
      const opener = inspectionOpener.current
      if (opener?.isConnected) opener.focus({ preventScroll: true })
      inspectionOpener.current = null
    }
  }, [inspection])

  function switchTo(experience: Experience) {
    const view = viewport.current
    if (!view || useStory.getState().active === experience || useStory.getState().inspection) return
    syncOffset()
    send({ type: 'switch', experience })
    view.scrollTop = Math.round(useStory.getState().progress[experience] * travel)
    syncOffset()
  }

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      const view = viewport.current
      if (!view || useStory.getState().inspection || event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return
      const button = event.target instanceof HTMLElement && event.target.closest('button')
      const page = view.clientHeight * .69
      const delta = { ArrowDown: 88, ArrowUp: -88, PageDown: page, PageUp: -page }
      if (event.key === 'Home' || event.key === 'End') {
        goTo(event.key === 'Home' ? 0 : travel)
      } else if (event.key in delta) {
        goTo(view.scrollTop + delta[event.key as keyof typeof delta])
      } else if (event.key === ' ' && !button) {
        goTo(view.scrollTop + page * (event.shiftKey ? -1 : 1))
      } else {
        return
      }
      event.preventDefault()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [goTo])

  return (
    <main className="platform" data-experience={active} data-progress={progress.toFixed(6)} data-interior={interior}>
      <World viewport={viewport} anchor={anchor} inspect={inspect} />
      <div className="stage-vignette" aria-hidden="true" />
      <div className="scroll-viewport" ref={viewport} tabIndex={0} onScroll={syncOffset}
        data-frozen={Boolean(inspection)} aria-label={story.label + ' scroll experience'} role="region">
        <div className="scroll-spacer" style={{ height: 'calc(100% + ' + travel + 'px)' }} />
      </div>

      <header className="topbar">
        <button className="wordmark" onClick={() => goTo(0)} aria-label="MOTION, return to start">
          <span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>MOTION<span className="period">.</span>
        </button>
        <div className="switcher" role="tablist" aria-label="Experience">
          {modes.map(mode => {
            const Icon = mode === 'car' ? CarFront : Building2
            const isActive = active === mode
            return <button key={mode} type="button" role="tab" id={'tab-' + mode} aria-selected={isActive}
              aria-controls="experience-panel" tabIndex={isActive ? 0 : -1} onClick={() => switchTo(mode)}
              onKeyDown={event => {
                if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return
                event.preventDefault()
                const other = mode === 'car' ? 'house' : 'car'
                switchTo(other)
                document.getElementById('tab-' + other)?.focus()
              }}>
              <Icon size={17} strokeWidth={1.7} />{stories[mode].label}
            </button>
          })}
        </div>
        {suggested && <button className="inspect-trigger" aria-label="Inspect objects" onClick={() => inspect(suggested.id)}>
          <Crosshair size={17} strokeWidth={1.6} /><span>Inspect</span>
        </button>}
      </header>

      <section className="story-panel" id="experience-panel" role="tabpanel" aria-labelledby={'tab-' + active}>
        <div className="study-type mono"><i />{story.label} study</div>
        <h1>{story.title[0]}<br />{story.title[1]}<span>.</span></h1>
        <div className="chapter-copy">
          <div className="chapter-number mono">{count} <span>/ {total}</span></div>
          <h2>{chapter.title}</h2>
          <p>{chapter.text}</p>
        </div>
      </section>

      <nav className="chapter-rail" aria-label="Chapters">
        {story.chapters.map((item, i) => <button key={item.start} onClick={() => goTo(item.start * travel)}
          aria-label={'Chapter ' + (i + 1) + ', ' + item.title} aria-current={i === chapterIndex ? 'step' : undefined}>
          <span className="rail-text">{item.title}</span><span className="mono rail-number">{String(i + 1).padStart(2, '0')}</span><i />
        </button>)}
      </nav>

      {suggested && <button ref={anchor} className="object-pin" tabIndex={-1}
        onClick={() => inspect(suggested.id)} aria-label={'Inspect ' + suggested.name}>
        <span className="pin-dot" aria-hidden="true"><i /></span>
        <span className="pin-name mono">{suggested.name}<ArrowUpRight size={12} /></span>
      </button>}

      <footer className="transport">
        <div className="transport-info">
          <button className="scroll-cue mono" onClick={() => goTo((story.chapters[chapterIndex + 1]?.start ?? (progress < 1 ? 1 : 0)) * travel)}>
            <Mouse size={16} strokeWidth={1.6} /><span>{progress < 1 ? 'Scroll to explore' : 'Return to start'}</span><ArrowDown size={13} strokeWidth={1.6} />
          </button>
          <div className="transport-caption mono"><span>{count} / {total}</span>{chapter.title}</div>
          <div className="progress-value mono">{String(Math.floor(progress * 100)).padStart(2, '0')}<span>%</span></div>
        </div>
        <div className="progress-track" role="progressbar" aria-label="Experience progress" aria-valuemin={0} aria-valuemax={100}
          aria-valuenow={Math.round(progress * 100)}>
          <div className="progress-fill" style={{ transform: 'scaleX(' + progress + ')' }} />
          {story.chapters.slice(1).map(item => <i key={item.start} style={{ left: item.start * 100 + '%' }} />)}
        </div>
      </footer>

      <dialog className="inspection" ref={dialog} aria-labelledby="inspection-title" onCancel={event => {
        event.preventDefault()
        close()
      }} onClick={event => { if (event.target === event.currentTarget) close() }}>
        {selection && <div className="inspection-content">
          <div className="inspection-head"><p className="mono"><Crosshair size={15} /> Object inspection</p>
            <button className="close-dialog" aria-label="Close inspection" onClick={close}><X size={20} /></button>
          </div>
          <h2 id="inspection-title">{selection.name}</h2>
          <p className="inspection-copy">{selection.details}</p>
          <label className="object-picker"><span className="mono">Inspect another object</span>
            <select value={selection.id} onChange={event => replaceInspection(event.target.value)}>
              {story.parts.filter(part => samplePart(part, progress).visible).map(part => <option key={part.id} value={part.id}>{part.name}</option>)}
            </select>
          </label>
          <button className="resume mono" onClick={close}>Resume experience <ArrowDownRight size={15} /></button>
        </div>}
      </dialog>
    </main>
  )
}
