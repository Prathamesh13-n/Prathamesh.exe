import React, { useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { github, projects } from './data'
import { logos } from './logos'
import { orbits } from './orbitalData'
import { DetailDialog, External } from './ui'
import { MirrorReflection } from './OpticalEffects'
import './skills.css'

const speedOptions = [.5, 1, 1.5, 2]
const speedKey = 'pn-orbital-speed'
const motionQuery = '(prefers-reduced-motion: reduce)'
const directory = [...orbits, {
  id: 'tools', category: 'Additional Developer Tools',
  tools: [
    ['Visual Studio Code', 'siVisualstudiocode', 'I use Visual Studio Code to work across my frontend and backend projects.'],
    ['Postman', 'siPostman', 'I use Postman to explore API requests and inspect responses.'],
  ],
}]

function getSpeed() {
  try {
    const value = Number(localStorage.getItem(speedKey))
    return speedOptions.includes(value) ? value : 1
  } catch { return 1 }
}

function TechnologyLogo({ name }) {
  const logo = logos[name]
  if (!logo) return null
  if (logo.src) return <img src={logo.src} alt="" width="23" height="23" />
  return <svg viewBox="0 0 24 24" width="23" height="23" fill={'#' + logo.hex} aria-hidden="true"><path d={logo.path} /></svg>
}

function polar(index, count, offset = 0) {
  const radians = (index / count - .25 + offset) * 2 * Math.PI
  return { left: (50 + Math.cos(radians) * 50) + '%', top: (50 + Math.sin(radians) * 50) + '%' }
}

function TechnologyDialog({ selection, close }) {
  const { tool, orbit, opener } = selection
  const [name, icon, summary, stackNames = []] = tool
  const related = projects.filter(project => project.stack?.some(item => stackNames.includes(item)))
  return <DetailDialog onClose={close} opener={opener}>
    <p className="eyebrow">{orbit.category}</p>
    <h2 id="detail-title">{name}</h2>
    <span className="orbit-logo orbit-dialog-logo"><TechnologyLogo name={icon} /></span>
    <p className="intro">{summary}</p>
    <p className="orbit-knowledge eyebrow">Beginner to intermediate</p>
    {related.length > 0 && <section className="detail-field">
      <h3>Related projects</h3>
      <ul>{related.map(project => <li key={project.id}>
        {project.repository ? <External href={project.repository}>{project.name}</External> : project.name}
      </li>)}</ul>
    </section>}
    {['Git', 'GitHub'].includes(name) && <External href={github}>GitHub profile</External>}
  </DetailDialog>
}

function updatePlayback(player, { speed, paused, selectedRing }, hovering, focused) {
  if (!player) return
  const { gsap, rings, breath, visible } = player
  for (const [index, timeline] of [...rings, breath].entries()) {
    gsap.killTweensOf(timeline, 'timeScale')
    if (paused || !visible || selectedRing === index) {
      timeline.pause()
      continue
    }
    if (hovering?.ring === index || focused?.ring === index) {
      if (!timeline.paused()) {
        gsap.to(timeline, { timeScale: 0, duration: .23, ease: 'power2.out', onComplete: () => timeline.pause() })
      }
      continue
    }
    timeline.play()
    gsap.to(timeline, { timeScale: speed, duration: .32, ease: 'power2.inOut' })
  }
}

export default function Skills() {
  const [speed, setSpeed] = useState(getSpeed)
  const [paused, setPaused] = useState(false)
  const [reduced, setReduced] = useState(() => matchMedia(motionQuery).matches)
  const [hovered, setHovered] = useState(null)
  const [focused, setFocused] = useState(null)
  const [selection, setSelection] = useState(null)
  const root = useRef(null)
  const stage = useRef(null)
  const playback = useRef(null)
  const controls = useRef(null)
  controls.current = { speed, paused, selectedRing: selection?.ring, hovered, focused }

  useEffect(() => {
    const query = matchMedia(motionQuery)
    const check = () => setReduced(query.matches)
    query.addEventListener('change', check)
    return () => query.removeEventListener('change', check)
  }, [])

  useEffect(() => {
    const { hovered, focused, ...preferences } = controls.current
    updatePlayback(playback.current, preferences, hovered, focused)
  }, [speed, paused, hovered, focused, selection])

  useEffect(() => {
    let cancelled = false
    let media
    Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([{ gsap }, { ScrollTrigger }]) => {
      if (cancelled) return
      gsap.registerPlugin(ScrollTrigger)
      const select = gsap.utils.selector(root.current)
      media = gsap.matchMedia(root.current)

      media.add('(prefers-reduced-motion: no-preference)', () => {
        const rings = select('[data-orbit-rotor]').map((rotor, index) => {
          const { direction, duration } = orbits[index]
          const timeline = gsap.timeline({ repeat: -1, paused: true, defaults: { duration, ease: 'none' } })
          timeline.to(rotor, { rotation: direction * 360, force3D: true }, 0)
          timeline.to(rotor.querySelectorAll('.orbit-upright'), { rotation: direction * -360, force3D: true }, 0)
          timeline.timeScale(controls.current.speed)
          return timeline
        })
        const breath = gsap.timeline({ repeat: -1, yoyo: true, paused: true })
          .to(select('.orbit-core-inner'), { scale: 1.027, duration: 3.8, ease: 'sine.inOut' })
        breath.timeScale(controls.current.speed)
        const player = { gsap, rings, breath, visible: false }
        playback.current = player
        let entered = false

        const sync = () => {
          const { hovered, focused, ...preferences } = controls.current
          updatePlayback(player, preferences, hovered, focused)
        }
        const visibility = new IntersectionObserver(([entry]) => {
          player.visible = entered && entry.isIntersecting
          sync()
        }, { threshold: .01 })
        visibility.observe(stage.current)

        gsap.timeline({
          defaults: { ease: 'power2.out' },
          scrollTrigger: { trigger: root.current, start: 'top 82%', once: true },
          onComplete: () => {
            entered = true
            const rect = stage.current.getBoundingClientRect()
            player.visible = rect.bottom > 0 && rect.top < innerHeight
            sync()
          },
        })
          .from(select('.toolkit-intro'), { opacity: 0, y: 8, duration: .34 }, 0)
          .from(select('.toolkit-title > span > span'), { yPercent: 105, duration: .56, stagger: .08 }, .04)
          .from(select('.toolkit-description'), { y: 10, opacity: 0, duration: .4 }, .17)
          .from(select('.orbit-core'), { opacity: 0, scale: .9, duration: .48 }, .14)
          .from(select('.orbit-node'), { opacity: 0, duration: .34, stagger: .024 }, .32)
          .from(select('.toolkit-notes, .toolkit-closing'), { opacity: 0, y: 10, duration: .4, stagger: .07 }, .4)

        return () => {
          visibility.disconnect()
          if (playback.current === player) playback.current = null
          for (const timeline of [...rings, breath]) {
            gsap.killTweensOf(timeline, 'timeScale')
            timeline.kill()
          }
        }
      })
      media.add('(min-width: 900px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
        const layers = select('.orbit-layer, .orbit-core')
        const shifts = layers.map((layer, index) => ({
          factor: 5 + index * 2,
          x: gsap.quickTo(layer, 'x', { duration: .55, ease: 'power2.out' }),
          y: gsap.quickTo(layer, 'y', { duration: .55, ease: 'power2.out' }),
        }))
        const target = stage.current
        function move(event) {
          if (event.pointerType !== 'mouse') return
          const box = target.getBoundingClientRect()
          const x = (event.clientX - box.left) / box.width - .5
          const y = (event.clientY - box.top) / box.height - .5
          shifts.forEach(shift => { shift.x(x * shift.factor); shift.y(y * shift.factor) })
        }
        function reset() { shifts.forEach(shift => { shift.x(0); shift.y(0) }) }
        target.addEventListener('pointermove', move)
        target.addEventListener('pointerleave', reset)
        return () => {
          target.removeEventListener('pointermove', move)
          target.removeEventListener('pointerleave', reset)
        }
      })
    }).catch(() => {})
    return () => { cancelled = true; media?.revert() }
  }, [])

  function selectSpeed(value) {
    setSpeed(value)
    try { localStorage.setItem(speedKey, String(value)) } catch {}
  }

  function openTool(event, tool, orbit, ring) {
    setSelection({ tool, orbit, ring, opener: event.currentTarget })
  }

  const inspected = hovered || focused
  return <section ref={root} className="section toolkit" id="skills" aria-labelledby="toolkit-title">
    <div className="wrap toolkit-layout">
      <div className="toolkit-editorial">
        <p className="eyebrow toolkit-intro">03 / TECHNICAL TOOLKIT</p>
        <h2 className="toolkit-title" id="toolkit-title"><span><span>The tools behind</span></span><span><span><em>my ideas.</em></span></span></h2>
        <p className="toolkit-description">A practical and evolving set of technologies I use to build applications, explore cloud infrastructure and bring ideas to life.</p>
        <dl className="toolkit-notes">
          <div><dt>Build</dt><dd>Turning ideas into applications.</dd></div>
          <div><dt>Deploy</dt><dd>Exploring cloud infrastructure and automation.</dd></div>
          <div><dt>Learn</dt><dd>Experimenting, improving and evolving.</dd></div>
        </dl>
        <p className="toolkit-closing">Build. Deploy. Learn. Repeat.</p>
      </div>
      <div className="toolkit-visual">
        <div ref={stage} className="orbital-stage" aria-label="Orbital Toolkit">
          <div className="orbit-core" aria-hidden="true"><div className="orbit-core-inner">My <em>Toolkit.</em><MirrorReflection><div /></MirrorReflection></div></div>
          {orbits.map((orbit, ring) => <div className={'orbit-layer orbit-' + orbit.id} key={orbit.id}>
            <svg className="orbit-path" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="50" /></svg>
            <div className="orbit-rotor" data-orbit-rotor>
              {orbit.tools.map((tool, index) => <div className="orbit-node" style={polar(index, orbit.tools.length, ring * .09)} key={tool[0]}>
                <div className="orbit-upright">
                  <button className="orbit-technology" type="button" onClick={event => openTool(event, tool, orbit, ring)}
                    onPointerEnter={event => { if (event.pointerType === 'mouse') setHovered({ tool, ring }) }}
                    onPointerLeave={() => setHovered(null)}
                    onFocus={event => { if (event.currentTarget.matches(':focus-visible')) setFocused({ tool, ring }) }}
                    onBlur={() => setFocused(null)}>
                    <span className="orbit-logo"><TechnologyLogo name={tool[1]} /></span><span className="orbit-label">{tool[0]}</span>
                  </button>
                </div>
              </div>)}
            </div>
          </div>)}
        </div>
        <p className="orbit-inspector" aria-hidden="true">{inspected && <><strong>{inspected.tool[0]}</strong> {inspected.tool[2]}</>}</p>
        <div className="orbit-controller" role="group" aria-labelledby="orbit-motion-label">
          <p id="orbit-motion-label" className="eyebrow">ORBITAL MOTION</p>
          <div className="orbit-segments">
            {speedOptions.map(value => <button key={value} type="button" aria-pressed={speed === value} disabled={reduced} onClick={() => selectSpeed(value)}>{value}×</button>)}
            <button type="button" className="orbit-playback" disabled={reduced} onClick={() => setPaused(value => !value)}>
              {paused ? <Play size={15} aria-hidden="true" /> : <Pause size={15} aria-hidden="true" />}{paused ? 'Resume' : 'Pause'}
            </button>
          </div>
          <p className="orbit-motion-status" role="status">
            {reduced ? 'Motion is disabled by your reduced-motion preference.' :
              paused ? `Paused · Resume at ${speed}×` : `Speed ${speed}×${speed === 1 ? ' · Default' : ''}`}
          </p>
        </div>
        <details className="orbit-directory">
          <summary>Browse technologies</summary>
          {directory.map((orbit, ring) => <div className="orbit-directory-row" key={orbit.id}>
            <h3>{orbit.category}</h3>
            <ul>{orbit.tools.map(tool => <li key={tool[0]}><button type="button" className="text-link" onClick={event => openTool(event, tool, orbit, ring < orbits.length ? ring : undefined)}>{tool[0]}</button></li>)}</ul>
          </div>)}
        </details>
      </div>
    </div>
    {selection && <TechnologyDialog selection={selection} close={() => {
      setSelection(null)
      setFocused(null)
    }} />}
  </section>
}
