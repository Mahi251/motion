import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowDownRight, ArrowLeft, ArrowRight, ArrowUpRight, AudioLines, Camera, Check, ChevronDown, Crosshair, Focus, Lightbulb, Maximize2, RotateCcw, VolumeX, X } from 'lucide-react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import type { MouseEvent } from 'react'
import { cameraScroll, environments, paints, useShowroom } from './showroom'
import type { EnvironmentId, Quality } from './showroom'
import { muteSound, playArrival } from './sound'

const LiveScene = lazy(() => import('./Scene'))
const asset = (name: string) => import.meta.env.BASE_URL + 'assets/' + name
const chapters = [
  { id: 'intro', name: 'Experience' },
  { id: 'showroom', name: 'Showroom' },
  { id: 'lab', name: 'The Lab' },
] as const
const cameraOptions = { front: 'Front', side: 'Side', rear: 'Rear' } as const
type Chapter = (typeof chapters)[number]['id']

gsap.registerPlugin(ScrollTrigger)

function Brand() {
  return <span className="brand"><span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>MOTION<span className="brand-stop">.</span></span>
}

function Stage() {
  const stage = useRef<HTMLDivElement>(null)
  const photoOpen = useRef<HTMLButtonElement>(null)
  const photoClose = useRef<HTMLButtonElement>(null)
  const photoWasOpen = useRef(false)
  const [requested, setRequested] = useState(false)
  const [status, setStatus] = useState<'loading' | 'ready' | 'unavailable'>('loading')
  const [capture, setCapture] = useState(0)
  const { paint, headlights, environment, view, quality, photo, setPaint, toggleHeadlights, setEnvironment, setView, setQuality, setPhoto } = useShowroom()

  useEffect(() => {
    if (!stage.current) return
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      setRequested(true)
      observer.disconnect()
    }, { rootMargin: '100px' })
    observer.observe(stage.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!photo) {
      if (photoWasOpen.current) photoOpen.current?.focus({ preventScroll: true })
      photoWasOpen.current = false
      return
    }
    photoWasOpen.current = true
    photoClose.current?.focus({ preventScroll: true })
    const exit = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setPhoto(false)
    }
    window.addEventListener('keydown', exit)
    return () => window.removeEventListener('keydown', exit)
  }, [photo, setPhoto])

  return (
    <div className={'showroom-stage' + (photo ? ' is-photo' : '')} ref={stage} data-status={status}>
      <div className="viewer" aria-label="Interactive vehicle viewport">
        <img className="stage-poster" src={asset('first-light.webp')} alt="" aria-hidden="true" />
        {requested && (
          <Suspense fallback={null}>
            <LiveScene onStatus={setStatus} capture={capture} />
          </Suspense>
        )}
        <div className="stage-tag mono"><span className={'signal ' + (status === 'ready' ? 'signal-live' : '')} />{status === 'ready' ? 'LIVE RENDER' : status === 'unavailable' ? 'CINEMATIC PREVIEW' : 'LOADING SHOWROOM'}</div>
        {status === 'unavailable' && <p className="stage-message" role="status">Live 3D is unavailable on this device.</p>}
        {status === 'ready' && !photo && (
          <div className="stage-tools">
            <span className="mono drag-hint"><Crosshair size={14} /><span className="pointer-hint">Drag to orbit · Scroll to zoom</span><span className="touch-hint">Drag to orbit · Pinch to zoom</span></span>
            <button className="icon-button" onClick={() => setView('front')} aria-label="Reset camera" title="Reset camera"><RotateCcw size={17} /></button>
            <button className="icon-button" ref={photoOpen} onClick={() => setPhoto(true)} aria-label="Open photo mode" title="Photo mode"><Maximize2 size={17} /></button>
          </div>
        )}
        {photo && (
          <div className="photo-ui">
            <div className="viewfinder" aria-hidden="true"><i /><i /><i /><i /></div>
            <div className="photo-toolbar">
              <button className="icon-button" ref={photoClose} onClick={() => setPhoto(false)} aria-label="Exit photo mode"><X size={20} /></button>
              <button className="action" disabled={status !== 'ready'} onClick={() => setCapture((count) => count + 1)}><Camera size={17} /> Download photo</button>
            </div>
          </div>
        )}
      </div>
      {!photo && (
        <div className="configurator">
          <div className="config-heading"><span className="mono kicker">Vehicle setup</span><h3>Make it yours.</h3></div>
          <fieldset disabled={status !== 'ready'}>
            <legend>Paint finish</legend>
            <div className="swatch-list">
              {paints.map((option, i) => (
                <button className="swatch" key={option.name} onClick={() => setPaint(i)} aria-label={option.name} aria-pressed={i === paint} title={option.name}>
                  <span style={{ background: option.swatch }}>{i === paint && <Check size={13} />}</span>
                </button>
              ))}
            </div>
            <p className="paint-name">{paints[paint].name}</p>
          </fieldset>
          <fieldset disabled={status !== 'ready'}>
            <legend>Environment</legend>
            <div className="segments">
              {Object.entries(environments).map(([id, item]) => (
                <button key={id} aria-pressed={environment === id} onClick={() => setEnvironment(id as EnvironmentId)}>{item.name}</button>
              ))}
            </div>
          </fieldset>
          <fieldset disabled={status !== 'ready'}>
            <legend>Camera angle</legend>
            <div className="segments">
              {(Object.keys(cameraOptions) as (keyof typeof cameraOptions)[]).map((angle) => (
                <button key={angle} aria-pressed={view === angle} onClick={() => setView(angle)}>{cameraOptions[angle]}</button>
              ))}
            </div>
          </fieldset>
          <div className="config-utility">
            <button aria-pressed={headlights} disabled={status !== 'ready'} onClick={toggleHeadlights}><Lightbulb size={16} /> Lights <span>{headlights ? 'On' : 'Off'}</span></button>
            <label title="Graphics quality"><span className="visually-hidden">Graphics quality</span><select disabled={status !== 'ready'} value={quality} onChange={(e) => setQuality(e.target.value as Quality)}><option value="auto">Auto</option><option value="low">Low</option><option value="high">High</option></select><ChevronDown size={13} /></label>
          </div>
        </div>
      )}
    </div>
  )
}

export default function App() {
  const hero = useRef<HTMLElement>(null)
  const lenis = useRef<Lenis | null>(null)
  const [chapter, setChapter] = useState<Chapter>('intro')
  const [sound, setSound] = useState(false)

  useEffect(() => {
    const motion = gsap.matchMedia()
    motion.add('(prefers-reduced-motion: no-preference)', () => {
      const smoother = new Lenis({ anchors: false, autoRaf: false, prevent: (node) => node.tagName === 'CANVAS' })
      lenis.current = smoother
      const tick = (time: number) => smoother.raf(time * 1000)
      smoother.on('scroll', ScrollTrigger.update)
      gsap.ticker.add(tick)
      gsap.from('.reveal', { y: 14, opacity: 0, stagger: 0.071, duration: 0.68, ease: 'power2.out' })
      gsap.fromTo('.hero-image', { scale: 1.035 }, {
        scale: 1.11, yPercent: 8, ease: 'none',
        scrollTrigger: { trigger: hero.current, start: 'top top', end: 'bottom top', scrub: true },
      })
      const chapterScroll = ScrollTrigger.create({
        trigger: '#showroom', start: 'top bottom', end: 'bottom top',
        onUpdate: ({ progress }) => { cameraScroll.progress = progress },
      })
      return () => {
        chapterScroll.kill()
        cameraScroll.progress = 0
        gsap.ticker.remove(tick)
        smoother.destroy()
        lenis.current = null
      }
    })

    const updateChapter = () => {
      const index = [...chapters].reverse().find(({ id }) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= window.innerHeight * 0.42)
      setChapter(index?.id ?? 'intro')
    }
    window.addEventListener('scroll', updateChapter, { passive: true })
    updateChapter()
    return () => {
      motion.revert()
      window.removeEventListener('scroll', updateChapter)
    }
  }, [])

  function goTo(event: MouseEvent<HTMLAnchorElement>, id: Chapter) {
    if (!lenis.current || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    if (window.location.hash !== '#' + id) window.history.pushState(null, '', '#' + id)
    lenis.current.scrollTo('#' + id, { duration: 1.12, onComplete: () => {
      document.getElementById(id)?.focus({ preventScroll: true })
    } })
  }

  async function toggleSound() {
    if (sound) {
      muteSound()
      setSound(false)
    } else {
      setSound(await playArrival())
    }
  }

  return (
    <>
      <a className="skip-link" href="#showroom">Skip to showroom</a>
      <header className="header" data-chapter={chapter}>
        <a className="brand-link" href="#intro" onClick={(e) => goTo(e, 'intro')} aria-label="Motion home"><Brand /></a>
        <nav aria-label="Main navigation">
          {chapters.map((item) => (
            <a key={item.id} href={'#' + item.id} onClick={(e) => goTo(e, item.id)} aria-current={chapter === item.id ? 'location' : undefined}>{item.name}</a>
          ))}
        </nav>
        <button className="sound-button mono" onClick={() => void toggleSound()} aria-label="Sound" aria-pressed={sound}>
          {sound ? <AudioLines size={15} /> : <VolumeX size={15} />}<span>SOUND {sound ? 'ON' : 'OFF'}</span>
        </button>
      </header>
      <main>
        <section className="hero" id="intro" ref={hero} tabIndex={-1} aria-labelledby="hero-title">
          <img className="hero-image" src={asset('first-light.webp')} fetchPriority="high" alt="A graphite concept vehicle in a concrete hangar at sunset" />
          <div className="hero-shade" />
          <div className="hero-inner page-gutter">
            <div className="hero-copy">
              <p className="kicker mono reveal"><span /> Automotive experience lab</p>
              <h1 id="hero-title" className="reveal">BUILT FOR<br />MOTION<span>.</span></h1>
              <p className="hero-description reveal">An independent study in automotive form,<br className="desktop-break" /> light, and the feeling of speed.</p>
              <a href="#showroom" onClick={(e) => goTo(e, 'showroom')} className="action reveal">Enter showroom <ArrowUpRight size={18} strokeWidth={1.9} /></a>
            </div>
            <div className="hero-bottom">
              <a className="scroll-link mono" href="#showroom" onClick={(e) => goTo(e, 'showroom')}><span><ArrowDown size={14}/></span> Scroll to explore</a>
              <div className="hero-index mono"><span className="index-number">01</span><i /><span>03</span></div>
              <div className="hero-caption mono"><span>FIG. 01 / FIRST LIGHT</span><small>CONCEPT STUDY</small></div>
            </div>
          </div>
        </section>
        <section id="showroom" className="showroom-section page-gutter" tabIndex={-1} aria-labelledby="showroom-title">
          <div className="section-slug mono"><span>01 / THE SHOWROOM</span><span><Focus size={14} /> REAL-TIME 3D</span></div>
          <div className="section-heading">
            <h2 id="showroom-title">THE VEHICLE<span>.</span></h2>
            <p>Walk around the concept. Change the finish, set the light, and find your angle.</p>
          </div>
          <Stage />
          <p className="credit">Live model adapted from Car Concept by Eric Chadwick, © 2024 Darmstadt Graphics Group GmbH. <a href="https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CarConcept">Source model</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></p>
        </section>
        <section className="lab-section page-gutter" id="lab" tabIndex={-1} aria-labelledby="lab-title">
          <div className="section-slug mono"><span>02 / THE LAB</span><ArrowDownRight size={15} /></div>
          <div className="lab-layout">
            <div className="lab-copy">
              <p className="kicker mono"><span /> Design study</p>
              <h2 id="lab-title">FORM IN<br />MOTION<span>.</span></h2>
              <p>MOTION is an independent automotive experience lab. First Light is a study in how the same surface can feel different as the light moves across it.</p>
              <a className="text-link" href="#showroom" onClick={(e) => goTo(e, 'showroom')}>Back to the vehicle <ArrowRight size={16} /></a>
            </div>
            <figure>
              <img src={asset('wheel-study.webp')} alt="Close-up of a graphite wheel and sculpted front fender" loading="lazy" />
              <figcaption className="mono">FIG. 02 / WHEEL STUDY</figcaption>
            </figure>
          </div>
        </section>
      </main>
      <footer className="footer page-gutter">
        <a href="#intro" onClick={(e) => goTo(e, 'intro')} aria-label="Motion home"><Brand /></a>
        <span className="mono">Automotive Experience Lab</span>
        <a href="#intro" onClick={(e) => goTo(e, 'intro')} className="text-link">Back to top <ArrowLeft className="up-arrow" size={16} /></a>
      </footer>
    </>
  )
}
