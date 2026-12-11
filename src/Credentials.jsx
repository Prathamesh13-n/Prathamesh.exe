import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { certificates, certificateCategories } from './certificates'
import { scrollToPosition } from './animation'
import { MirrorReflection } from './OpticalEffects'
import CredentialViewer, { formatDate } from './CredentialViewer'
import './credentials.css'

const filters = [['all', 'All Certificates'], ['internships', 'Internships'], ['coursera', 'Coursera']]
const reducedQuery = '(prefers-reduced-motion: reduce)'
const normalize = (value, count) => (value % count + count) % count

export default function Credentials() {
  const [category, setCategory] = useState('all')
  const [active, setActive] = useState(0)
  const [modal, setModal] = useState(null)
  const [engine, setEngine] = useState(null)
  const [reduced, setReduced] = useState(() => matchMedia(reducedQuery).matches)
  const items = useMemo(() => certificates.filter(item => category === 'all' || item.category === category), [category])
  const stage = useRef(null)
  const showcase = useRef(null)
  const carousel = useRef(null)
  const cards = useRef([])
  const position = useRef(0)
  const pin = useRef(null)
  const animation = useRef(null)
  const manualIndex = useRef(null)
  const previewOpen = useRef(false)
  const currentFront = useRef(0)
  const gesture = useRef(null)
  const suppressClick = useRef(0)
  const displayed = items[active] || items[0]

  const paint = useCallback(value => {
    if (!items.length || !carousel.current) return
    position.current = value
    const front = normalize(Math.round(value), items.length)
    const width = carousel.current.clientWidth
    const height = carousel.current.clientHeight
    const mobile = width < 620
    const radius = width * (mobile ? .33 : .37)
    const depth = mobile ? 225 : 425
    cards.current.slice(0, items.length).forEach((card, index) => {
      if (!card) return
      const theta = (index - value) / items.length * Math.PI * 2
      const near = (Math.cos(theta) + 1) / 2
      const offset = Math.min(normalize(index - front, items.length), normalize(front - index, items.length))
      card.style.transform = 'translate(-50%, -50%) translate3d(' + Math.sin(theta) * radius + 'px,' +
        (near - 1) * height * .26 + 'px,' + (near - 1) * depth + 'px) rotateY(' + Math.sin(theta) * -13 + 'deg)'
      card.style.opacity = String(.38 + near * .62)
      card.style.visibility = (reduced && index !== front) || (mobile && offset > 2) ? 'hidden' : 'visible'
      card.dataset.front = String(index === front)
    })
    if (currentFront.current !== front) {
      currentFront.current = front
      setActive(front)
    }
  }, [items.length, reduced])

  useEffect(() => {
    let cancelled = false
    const query = matchMedia(reducedQuery)
    const sync = () => setReduced(query.matches)
    query.addEventListener('change', sync)
    Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([{gsap}, {ScrollTrigger}]) => {
      if (cancelled) return
      gsap.registerPlugin(ScrollTrigger)
      setEngine({ gsap, ScrollTrigger })
    }).catch(() => {})
    return () => { cancelled = true; query.removeEventListener('change', sync) }
  }, [])

  useLayoutEffect(() => {
    animation.current?.kill()
    position.current = 0
    paint(0)
    return () => animation.current?.kill()
  }, [category, paint])

  useEffect(() => {
    if (!carousel.current) return
    const observer = new ResizeObserver(() => paint(position.current))
    observer.observe(carousel.current)
    return () => observer.disconnect()
  }, [paint])

  useEffect(() => {
    if (!engine || reduced || items.length < 2) return
    const media = engine.gsap.matchMedia()
    media.add('(min-width: 1050px) and (min-height: 820px)', () => {
      pin.current = engine.ScrollTrigger.create({
        trigger: showcase.current,
        pin: stage.current,
        start: 'top 88px',
        end: () => '+=' + (items.length - 1) * Math.max(105, Math.round(innerHeight * .18)),
        onUpdate(self) {
          if (previewOpen.current) return
          const next = self.progress * (items.length - 1)
          if (manualIndex.current !== null) {
            if (Math.abs(next - manualIndex.current) < .035) return
            manualIndex.current = null
          }
          if (gesture.current?.dragging) return
          animation.current?.kill()
          paint(next)
        },
      })
      return () => { pin.current?.kill(); pin.current = null }
    })
    return () => {
      media.revert()
      animation.current?.kill()
      manualIndex.current = null
    }
  }, [engine, items, paint, reduced])

  function choose(requested, wrap = false) {
    if (!items.length) return
    animation.current?.kill()
    const target = normalize(requested, items.length)
    const timeline = pin.current
    const pinned = timeline?.isActive
    if (pinned) {
      manualIndex.current = target
      scrollToPosition(timeline.start + (timeline.end - timeline.start) * (target / (items.length - 1)))
    }
    if (!engine || reduced) { paint(target); return }
    let next = target
    if (!pinned && wrap) next += Math.round((position.current - target) / items.length) * items.length
    const frame = { value: position.current }
    animation.current = engine.gsap.to(frame, {
      value: next, duration: .58, ease: 'power2.out',
      onUpdate: () => paint(frame.value),
      onComplete: () => { paint(target); animation.current = null },
    })
  }

  function filter(value) {
    if (value === category) return
    animation.current?.kill()
    if (pin.current?.isActive) scrollToPosition(pin.current.start + 1)
    setCategory(value)
  }

  function startDrag(event) {
    if (items.length < 2 || event.button !== 0) return
    gesture.current = { x: event.clientX, y: event.clientY, position: position.current, dragging: false }
  }

  function moveDrag(event) {
    const state = gesture.current
    if (!state) return
    const dx = event.clientX - state.x
    if (!state.dragging && Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(event.clientY - state.y)) {
      animation.current?.kill()
      state.dragging = true
      event.currentTarget.setPointerCapture(event.pointerId)
    }
    if (state.dragging && !reduced) paint(state.position - dx / Math.max(125, carousel.current.clientWidth * .22))
  }

  function endDrag(event) {
    const state = gesture.current
    gesture.current = null
    if (!state?.dragging) return
    suppressClick.current = performance.now() + 180
    const delta = event.clientX - state.x
    const next = Math.abs(delta) > 35 ? Math.round(state.position) - Math.sign(delta) : Math.round(state.position)
    choose(next, true)
  }

  function openPreview(opener) {
    const index = active
    animation.current?.kill()
    previewOpen.current = true
    setModal({ index, opener })
  }

  function keyNavigation(event) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    choose(active + (event.key === 'ArrowLeft' ? -1 : 1), true)
  }

  if (!certificates.length) return null
  return <section id="credentials" className="section wrap credentials-exhibit" aria-labelledby="credentials-heading">
    <header className="credentials-heading" data-reveal>
      <p className="eyebrow">05 / CERTIFICATIONS &amp; CREDENTIALS</p>
      <h2 id="credentials-heading">Proof of <em>learning.</em></h2>
      <p className="intro">A collection of my learning milestones and professional development.</p>
    </header>
    <div ref={showcase}>
      <div ref={stage} className="credential-stage">
        <div role="group" aria-label="Certificate categories" className="credential-filters">
          {filters.map(([id, label]) => <button type="button" key={id} aria-pressed={category === id} onClick={() => filter(id)}>{label}</button>)}
        </div>
        {displayed ? <>
          <div className="credential-controls" onKeyDown={keyNavigation}>
            <button className="icon credential-previous" type="button" aria-label="Previous certificate" disabled={items.length < 2} onClick={() => choose(active - 1, true)}><ChevronLeft size={20} aria-hidden="true" /></button>
            <div className="credential-carousel" ref={carousel} role="group" aria-roledescription="carousel" aria-label="Certificates"
              onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={endDrag} onPointerCancel={() => { gesture.current = null }}
              onClickCapture={event => { if (performance.now() < suppressClick.current) { event.preventDefault(); event.stopPropagation() } }}>
              <div className="credential-orbit" aria-hidden="true" />
              <div className="credential-space">
                {items.map((certificate, index) => <button key={certificate.id} ref={node => { cards.current[index] = node }}
                  className="credential-card" type="button" tabIndex={index === active ? 0 : -1} aria-current={index === active ? 'true' : undefined}
                  aria-label={(index === active ? 'View ' : 'Bring forward ') + certificate.title}
                  onClick={event => index === active ? openPreview(event.currentTarget) : choose(index, true)}>
                  <img src={certificate.thumbnail || certificate.image} alt="" loading={index < 3 ? 'eager' : 'lazy'} draggable="false" />
                  <MirrorReflection><img src={certificate.thumbnail || certificate.image} alt="" loading="lazy" draggable="false" /></MirrorReflection>
                </button>)}
              </div>
            </div>
            <button className="icon credential-next" type="button" aria-label="Next certificate" disabled={items.length < 2} onClick={() => choose(active + 1, true)}><ChevronRight size={20} aria-hidden="true" /></button>
          </div>
          <div className="credential-info" key={displayed.id}>
            <p className="eyebrow">{certificateCategories[displayed.category]}{displayed.date && ' · ' + formatDate(displayed.date)}</p>
            <h3>{displayed.title}</h3>
            <p>{displayed.issuer}</p>
            {displayed.description && <p>{displayed.description}</p>}
            {displayed.credentialId && <p className="credential-id">Credential ID {displayed.credentialId}</p>}
            <div className="actions">
              {(displayed.image || displayed.pdf) && <button type="button" className="button primary" onClick={event => openPreview(event.currentTarget)}>View Certificate</button>}
              {displayed.verify && <a className="text-link" href={displayed.verify}>Verify Credential</a>}
            </div>
          </div>
        </> : <p className="credential-empty">No certificates in this category yet.</p>}
      </div>
    </div>
    {modal && <CredentialViewer items={items} index={modal.index} opener={modal.opener}
      onChange={index => setModal(current => ({ ...current, index }))} close={() => {
        previewOpen.current = false
        setModal(null)
      }} />}
  </section>
}
