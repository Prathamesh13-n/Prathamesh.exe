import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowUpRight, Camera, Cloud, GraduationCap, Layers, Lock, Ticket } from 'lucide-react'
import { projects } from './data'
import { projectLogos } from './logos'
import { scrollToPosition } from './animation'
import { DetailDialog, External, Photo } from './ui'
import { LiquidDisplacement, MirrorReflection, OpticalRefraction } from './OpticalEffects'
import './projects.css'

const format = value => String(value).padStart(2, '0')
const projectIcons = { cloud: Cloud, cbad: GraduationCap, bookmyseat: Ticket, frames: Camera, acip: Layers }
const tabId = project => 'project-tab-' + project.id
const panelId = project => 'project-panel-' + project.id

function ProjectStack({ stack }) {
  if (!stack?.length) return null
  return <ul className="project-stack" aria-label="Technologies">{stack.map(label => {
    const logo = projectLogos[label]
    return <li key={label} data-project-tech>
      {logo?.src && <img src={logo.src} alt="" width="16" height="16" />}
      {logo?.path && <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={logo.path} /></svg>}
      {label}
    </li>
  })}</ul>
}

function CaseStudy({ project, opener, close }) {
  const fields = [
    ['Problem', project.problem], ['Objectives', project.objectives],
    ['Proposed solution', project.solution], ['Development process', project.process],
    ['System architecture', project.architecture], ['Technical implementation', project.implementation],
    ['Documented features', project.features], ['Planned scope', project.planned],
    ['Challenges', project.challenges], ['Lessons learned', project.lessons],
  ]
  return <DetailDialog onClose={close} opener={opener}>
    {project.category && <p className="eyebrow">{project.category}</p>}
    <h2 id="detail-title">{project.name}</h2>
    {project.status && <p className="eyebrow">{project.status}</p>}
    {project.description && <p className="intro">{project.description}</p>}
    {fields.filter(([, value]) => value?.length).map(([label, value]) => <section className="detail-field" key={label}>
      <h3>{label}</h3>{Array.isArray(value) ? <ul>{value.map(item => <li key={item}>{item}</li>)}</ul> : <p>{value}</p>}
    </section>)}
    <ProjectStack stack={project.stack} />
    {project.screenshots?.map(image => <figure key={image.src}><Photo image={image} />{image.caption && <figcaption>{image.caption}</figcaption>}</figure>)}
    <div className="actions"><External href={project.demo}>Live Demo</External><ProjectRepository project={project} /></div>
  </DetailDialog>
}

function ProjectRepository({ project }) {
  return project.repositoryPrivate
    ? <span className="project-private-repo"><Lock size={15} aria-hidden="true" /> Private GitHub repository</span>
    : <External href={project.repository}>View Code</External>
}

function ProjectPanel({ project, active, onSelect, engine }) {
  const [screenshot, setScreenshot] = useState(0)
  const imageTarget = useRef(null)
  const lastScreenshot = useRef(0)
  const screenshots = project.screenshots || []
  const preview = screenshots[screenshot] || screenshots[0] || project.cover
  const filter = 'project-water-' + project.id
  const details = project.features || project.planned
  useLayoutEffect(() => {
    const changed = lastScreenshot.current !== screenshot
    lastScreenshot.current = screenshot
    if (!changed || !engine || !active || !imageTarget.current) return
    const context = engine.context(() => engine.fromTo(imageTarget.current,
      { opacity: .35, scale: 1.045 },
      { opacity: 1, scale: 1, duration: .32, ease: 'power2.out', clearProps: 'opacity,transform' }))
    return () => context.revert()
  }, [screenshot, engine, active])
  return <article id={panelId(project)} role="tabpanel" aria-labelledby={tabId(project)} tabIndex={active ? 0 : -1}
    data-project-panel className={'project-panel' + (active ? ' is-active' : '')} inert={!active || undefined} aria-hidden={!active || undefined}>
    <div className="project-info">
      <div className="project-meta" data-project-copy>
        <p className="eyebrow project-category">{project.category}</p>
        {project.status && <p className="eyebrow project-status">{project.status}</p>}
      </div>
      <h3 className="project-title"><span data-project-title>{project.name}</span></h3>
      <p className="project-description" data-project-copy>{project.description}</p>
      {project.outcome && <p className="project-outcome" data-project-copy>{project.outcome}</p>}
      {details?.length > 0 && <div className="project-features">
        <h4 data-project-copy>{project.features ? 'Key features' : 'Planned scope'}</h4>
        <ul>{details.map(feature => <li key={feature} data-project-feature>{feature}</li>)}</ul>
      </div>}
      <ProjectStack stack={project.stack} />
      <div className="project-actions" data-project-copy>
        <button className="button" type="button" onClick={event => onSelect({ project, opener: event.currentTarget })}>Case Study <ArrowUpRight size={15} aria-hidden="true" /></button>
        <External href={project.demo}>Live Demo</External>
        <ProjectRepository project={project} />
      </div>
    </div>
    {preview && <div className="project-media" data-project-media>
      <figure className="project-preview">
        <div className="project-frame">
          <LiquidDisplacement id={filter} />
          {screenshots.length > 0 && <div className="project-browser-bar" aria-hidden="true"><span /><span /><span /></div>}
          <OpticalRefraction active={active} filter={filter + '-lens'} lens={<Photo image={{ ...preview, alt: '' }} />}
            className={'project-image' + (screenshots.length ? ' is-screenshot' : '')}>
            <div ref={imageTarget} className="project-image-content" data-liquid-image>
              <Photo image={preview} />
            </div>
          </OpticalRefraction>
          <MirrorReflection><Photo image={{ ...preview, alt: '' }} /></MirrorReflection>
        </div>
        <figcaption>{preview.caption || (screenshots.length ? 'Application screenshot' : 'Project cover')}</figcaption>
      </figure>
      {screenshots.length > 1 && <div className="project-gallery" role="group" aria-label="Application screenshots">
        {screenshots.map((image, index) => <button key={image.src} type="button" aria-pressed={screenshot === index}
          aria-label={image.caption || image.alt || 'Screenshot ' + (index + 1)} data-project-thumbnail onClick={() => setScreenshot(index)}>
          <img src={image.src} alt="" loading="lazy" decoding="async" />
        </button>)}
      </div>}
    </div>}
  </article>
}

export default function Projects() {
  const [selected, setSelected] = useState(null)
  const [active, setActive] = useState(0)
  const [engine, setEngine] = useState(null)
  const [horizontal, setHorizontal] = useState(() => matchMedia('(max-width: 849px)').matches)
  const showcase = useRef(null)
  const stage = useRef(null)
  const tabs = useRef(null)
  const trigger = useRef(null)
  const previous = useRef(0)
  const activeIndex = useRef(0)
  const motion = useRef(null)

  useEffect(() => {
    let cancelled = false
    let clean
    const layout = matchMedia('(max-width: 849px)')
    const updateLayout = () => setHorizontal(layout.matches)
    layout.addEventListener('change', updateLayout)
    Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([{ gsap }, { ScrollTrigger }]) => {
      if (cancelled) return
      gsap.registerPlugin(ScrollTrigger)
      const media = gsap.matchMedia()
      media.add('(prefers-reduced-motion: no-preference)', () => {
        motion.current = gsap
        setEngine(gsap)
        return () => {
          motion.current = null
          setEngine(null)
        }
      })
      media.add('(min-width: 1100px) and (min-height: 780px) and (prefers-reduced-motion: no-preference)', () => {
        function sync(self) {
          const index = Math.min(projects.length - 1, Math.floor(self.progress * projects.length))
          activeIndex.current = index
          setActive(index)
        }
        function measure() {
          if (!stage.current || !showcase.current) return
          const fits = stage.current.offsetHeight < window.innerHeight - 108
          if (fits && !trigger.current) {
            trigger.current = ScrollTrigger.create({
              trigger: showcase.current,
              pin: stage.current,
              // Measure this pin before the journal and experience triggers below it.
              refreshPriority: 1,
              start: 'top 88px',
              end: () => '+=' + Math.round(projects.length * Math.max(window.innerHeight * .48, 340)),
              onUpdate: sync,
              onRefresh: self => {
                if (self.isActive || self.progress === 1) sync(self)
              },
            })
          } else if (!fits && trigger.current) {
            trigger.current.kill()
            trigger.current = null
          }
        }
        measure()
        const observer = new ResizeObserver(measure)
        observer.observe(stage.current)
        window.addEventListener('resize', measure)
        return () => {
          observer.disconnect()
          window.removeEventListener('resize', measure)
          trigger.current?.kill()
          trigger.current = null
        }
      })
      clean = () => media.revert()
    }).catch(() => {})
    return () => {
      cancelled = true
      layout.removeEventListener('change', updateLayout)
      clean?.()
    }
  }, [])

  useLayoutEffect(() => {
    const from = previous.current
    previous.current = active
    const gsap = motion.current
    if (from === active || !gsap) return
    const panels = stage.current.querySelectorAll('[data-project-panel]')
    const outgoing = panels[from]
    const incoming = panels[active]
    const context = gsap.context(() => {
      const timeline = gsap.timeline({ defaults: { ease: 'power2.out' } })
      const media = incoming.querySelector('[data-project-media]')
      function liquid(panel, enter, at) {
        const map = panel.querySelector('[data-liquid-map]')
        const image = panel.querySelector('[data-liquid-image]')
        if (!map || !image) return
        timeline.set(image, { filter: 'url(#' + map.parentElement.id + ')' }, at)
        timeline.fromTo(map, { attr: { scale: enter ? 11 : 0 } },
          { attr: { scale: enter ? 0 : 8 }, duration: enter ? .46 : .29 }, at)
        timeline.set(image, { clearProps: 'filter' }, at + (enter ? .46 : .29))
      }
      if (outgoing.getBoundingClientRect().width && !horizontal) {
        timeline.set(outgoing, { autoAlpha: 1, zIndex: 1 }, 0)
        if (matchMedia('(min-width: 850px) and (pointer: fine)').matches) liquid(outgoing, false, 0)
        timeline.to(outgoing, { autoAlpha: 0, duration: .32 }, .035)
      }
      if (media) {
        if (!horizontal && matchMedia('(pointer: fine)').matches) liquid(incoming, true, .12)
        timeline.from(media, { opacity: 0, scale: 1.028, duration: .55 }, .1)
      }
      timeline.from(incoming.querySelector('[data-project-title]'), { yPercent: 104, duration: .45 }, .2)
      const groups = [['[data-project-copy]', .25], ['[data-project-tech]', .31], ['[data-project-feature]', .37], ['[data-project-thumbnail]', .42]]
      for (const [selector, at] of groups) {
        const elements = incoming.querySelectorAll(selector)
        if (elements.length) timeline.from(elements, { opacity: 0, y: 7, duration: .3, stagger: .026 }, at)
      }
    }, stage.current)
    return () => context.revert()
  }, [active, horizontal, engine])

  function choose(index, focus = false) {
    if (index !== activeIndex.current) {
      activeIndex.current = index
      setActive(index)
      const pin = trigger.current
      if (pin && (pin.isActive || Math.abs(window.scrollY - pin.start) < 190)) {
        scrollToPosition(pin.start + (pin.end - pin.start) * (index + .35) / projects.length)
      }
    }
    const button = tabs.current.children[index]
    if (focus) button.focus({ preventScroll: true })
    if (tabs.current.scrollWidth > tabs.current.clientWidth) {
      tabs.current.scrollTo({ left: button.offsetLeft - 8, behavior: motion.current ? 'smooth' : 'instant' })
    }
  }

  function navigate(event, index) {
    let next
    if (event.key === 'Home') next = 0
    if (event.key === 'End') next = projects.length - 1
    if (['ArrowDown', 'ArrowRight'].includes(event.key)) next = (index + 1) % projects.length
    if (['ArrowUp', 'ArrowLeft'].includes(event.key)) next = (index + projects.length - 1) % projects.length
    if (next === undefined) return
    event.preventDefault()
    choose(next, true)
  }

  return <section id="projects" className="section wrap project-section" aria-labelledby="project-heading">
    <div className="project-heading-row" data-reveal>
      <div><p className="eyebrow">02 / SELECTED PROJECTS</p>
        <h2 id="project-heading">Ideas into <em>Reality.</em></h2>
        <p className="intro">A collection of projects that reflect my learning, curiosity and approach to solving real-world problems through technology.</p>
      </div>
      <p className="project-count eyebrow">{format(projects.length)} PROJECTS</p>
    </div>
    <div ref={showcase}>
      <div ref={stage} className="project-stage">
        <div ref={tabs} className="project-tabs" role="tablist" aria-label="Selected projects" aria-orientation={horizontal ? 'horizontal' : 'vertical'}>
          {projects.map((project, index) => {
            const Icon = projectIcons[project.id] || Layers
            return <button key={project.id} id={tabId(project)} type="button" role="tab" aria-controls={panelId(project)}
              aria-selected={active === index} tabIndex={active === index ? 0 : -1} onClick={() => choose(index)} onKeyDown={event => navigate(event, index)}>
              <span className="project-tab-number">{format(index + 1)}</span><Icon className="project-tab-icon" size={19} aria-hidden="true" />
              <span className="project-tab-text"><strong>{project.name}</strong><small>{project.tabCategory || project.category}</small></span>
              <ArrowUpRight className="project-tab-arrow" size={15} aria-hidden="true" />
            </button>
          })}
        </div>
        <div className="project-panels">{projects.map((project, index) =>
          <ProjectPanel key={project.id} project={project} active={active === index} onSelect={setSelected} engine={engine} />)}
        </div>
      </div>
    </div>
    {selected && <CaseStudy {...selected} close={() => setSelected(null)} />}
  </section>
}
