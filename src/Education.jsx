import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { person } from './data'
import { scrollToPosition } from './animation'
import { chapters } from './educationData'
import { finishChapterTurn, requestChapter } from './educationTurn'
import './education.css'

const number = index => String(index + 1).padStart(2, '0')
const last = chapters.length - 1

function Chapter({ index, copy = false }) {
  const chapter = chapters[index]
  return <div className="journal-chapter">
    <p className="journal-label">Chapter {number(index)} / {chapter.label}</p>
    {copy ? <p className="journal-chapter-title">{chapter.title}</p> : <h3 className="journal-chapter-title">{chapter.title}</h3>}
    {chapter.subtitle && <p className="journal-degree">{chapter.subtitle}</p>}
    {chapter.location && <p className="journal-label">{chapter.location}</p>}
    <p className="journal-description">{chapter.description}</p>
    {chapter.subjects && <ul className="journal-subjects">{chapter.subjects.map(subject => <li key={subject}>{subject}</li>)}</ul>}
    {chapter.keywords && <ul className="journal-keywords">{chapter.keywords.map(word => <li key={word}>{word}</li>)}</ul>}
    {chapter.note && <p className="journal-note">{chapter.note}</p>}
  </div>
}

function Endpaper({ index }) {
  return <>
    <p className="journal-label">Academic journal</p>
    <span className="journal-folio">{number(index)}</span>
    <p className="journal-signature">{person.displayName}</p>
  </>
}

export default function Education() {
  const section = useRef(null)
  const track = useRef(null)
  const stage = useRef(null)
  const scrollTrigger = useRef(null)
  const motion = useRef(null)
  const leaf = useRef(null)
  const destination = useRef(null)
  const requested = useRef(0)
  const announce = useRef(false)
  const finishTurn = useRef(null)
  const [page, setPage] = useState({ index: 0, turningTo: null })
  const [announcement, setAnnouncement] = useState('')

  function show(index, manual = false) {
    if (index < 0 || index > last || requested.current === index) return
    requested.current = index
    announce.current = manual
    const animate = Boolean(motion.current)
    setPage(current => requestChapter(current, index, animate))
    if (!animate && manual) {
      setAnnouncement(`Chapter ${number(index)} of ${chapters.length}. ${chapters[index].title}.`)
    }
  }

  function select(index) {
    if (index < 0 || index > last || index === requested.current) return
    show(index, true)
    const trigger = scrollTrigger.current
    if (trigger?.isActive) {
      const progress = Math.min(.998, Math.max(.002, index / last))
      scrollToPosition(trigger.start + (trigger.end - trigger.start) * progress)
      trigger.update()
    }
  }

  useEffect(() => {
    let disposed = false
    let media
    Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([{ gsap }, { ScrollTrigger }]) => {
      if (disposed) return
      gsap.registerPlugin(ScrollTrigger)
      const root = section.current
      const find = selector => root.querySelector(selector)
      media = gsap.matchMedia(root)
      media.add('(prefers-reduced-motion: no-preference)', () => {
        motion.current = gsap
        gsap.timeline({ defaults: { ease: 'power3.out' }, scrollTrigger: { trigger: find('.journal-heading'), start: 'top 88%', once: true } })
          .from(find('.journal-heading .eyebrow'), { opacity: 0, duration: .35 })
          .from(find('.journal-heading h2 > span'), { yPercent: 110, duration: .65 }, .1)
          .from(find('.journal-heading .intro'), { opacity: 0, y: 10, duration: .45 }, .34)
        gsap.timeline({ scrollTrigger: { trigger: find('.journal-book'), start: 'top 79%', once: true } })
          .from(find('.journal-scene'), { opacity: 0, y: 16, scale: .975, duration: .5, ease: 'power2.out' })
          .fromTo(find('.journal-cover'), { autoAlpha: 1, rotationY: 0 }, {
            rotationY: () => window.matchMedia('(max-width: 650px)').matches ? -85 : -108,
            autoAlpha: 0, duration: .8, ease: 'power2.inOut',
          }, .24)
        gsap.fromTo(find('.journal-reflection'), { y: -5 }, {
          y: 6, ease: 'none', scrollTrigger: { trigger: root, start: 'top bottom', end: 'bottom top', scrub: true },
        })
        return () => {
          motion.current = null
          finishTurn.current?.()
        }
      })
      media.add('(min-height: 670px) and (prefers-reduced-motion: no-preference)', () => {
        const rail = track.current
        const sticky = stage.current
        const stickyTop = 88
        const fit = () => rail.classList.toggle('journal-scroll', sticky.offsetHeight + stickyTop < window.innerHeight)
        fit()
        let previous = 0
        const trigger = ScrollTrigger.create({
          trigger: rail,
          start: () => `top ${stickyTop}px`,
          end: () => `+=${Math.max(1, rail.offsetHeight - sticky.offsetHeight)}`,
          onRefreshInit: fit,
          onUpdate(self) {
            if (!rail.classList.contains('journal-scroll')) return
            const index = Math.round(self.progress * last)
            if (index === previous) return
            previous = index
            show(index)
          },
        })
        const resize = new ResizeObserver(() => trigger.refresh())
        resize.observe(sticky)
        scrollTrigger.current = trigger
        return () => {
          resize.disconnect()
          scrollTrigger.current = null
          rail.classList.remove('journal-scroll')
        }
      })
    }).catch(() => {})
    return () => { disposed = true; media?.revert() }
  }, [])

  const turning = page.turningTo !== null
  const backwards = turning && page.turningTo < page.index

  useLayoutEffect(() => {
    const next = page.turningTo
    if (next === null) return
    const gsap = motion.current
    const complete = () => {
      const latest = requested.current
      const settled = finishChapterTurn(next, latest, Boolean(motion.current))
      if (settled.turningTo === null && announce.current) {
        setAnnouncement(`Chapter ${number(settled.index)} of ${chapters.length}. ${chapters[settled.index].title}.`)
      }
      setPage(settled)
    }
    if (!gsap) {
      complete()
      return
    }

    const mobile = window.matchMedia('(max-width: 650px)').matches
    const angle = mobile ? 78 : 102
    const duration = .65
    const ease = 'power2.inOut'
    finishTurn.current = complete
    const animation = gsap.timeline({ onComplete: complete })
      .fromTo(leaf.current, { rotationY: 0 }, { rotationY: backwards ? angle : -angle, duration, ease })
      .fromTo(leaf.current, { '--curl': 0 }, {
        '--curl': .55, duration: duration / 2, repeat: 1, yoyo: true, ease: 'sine.inOut',
      }, 0)
    if (backwards && !mobile) {
      animation.fromTo(destination.current, { clipPath: 'inset(0 100% 0 0)' }, {
        clipPath: 'inset(0 0% 0 0)', duration, ease,
      }, 0)
    }
    return () => {
      finishTurn.current = null
      animation.revert()
    }
  }, [page, backwards])

  return <section className="section wrap academic-journal" id="education" aria-labelledby="education-title" ref={section}>
    <div className="journal-heading">
      <p className="eyebrow">06 / Education</p>
      <h2 id="education-title"><span>Chapters of <em>growth</em>.</span></h2>
      <p className="intro">A visual journal of my academic journey, learning experiences and the foundation behind my development as an engineer.</p>
    </div>
    <div className="journal-track mx-auto max-w-[1060px]" ref={track}>
      <div className="journal-stage" ref={stage} onKeyDown={event => {
        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault()
          select(requested.current + (event.key === 'ArrowRight' ? 1 : -1))
        }
      }}>
        <div className="journal-scene">
          <div className="journal-reflection" aria-hidden="true" />
          <div className="journal-book" id="education-book">
            <div className="journal-endpaper" aria-hidden="true">
              <Endpaper index={page.index} />
            </div>
            <div className="journal-paper">
              <div className="journal-paper-measure" aria-hidden="true"><Chapter index={3} copy /></div>
              <div className="journal-paper-copy"><Chapter key={page.index} index={page.index} /></div>
              {turning && <div className="journal-paper-copy journal-destination" ref={destination} aria-hidden="true">
                <Chapter index={page.turningTo} copy />
              </div>}
              <div className="journal-cover" aria-hidden="true">
                <p className="journal-label">Learning · Exploring · Building</p>
                <p className="journal-cover-title">The Academic<br />Journal</p>
                <p>{person.displayName}</p>
              </div>
            </div>
            {turning && <div className="journal-leaf" ref={leaf} data-backwards={backwards || undefined} aria-hidden="true">
              <div className="journal-leaf-face journal-leaf-front">
                <div className="journal-leaf-chapter"><Chapter index={page.index} copy /></div>
                {backwards && <div className="journal-endpaper"><Endpaper index={page.index} /></div>}
              </div>
              <div className="journal-leaf-face journal-leaf-back">
                {backwards ? <div className="journal-leaf-chapter"><Chapter index={page.turningTo} copy /></div>
                  : <div className="journal-endpaper"><Endpaper index={page.turningTo} /></div>}
              </div>
            </div>}
          </div>
        </div>
        <nav className="journal-controls" aria-label="Education chapters">
          <button className="journal-step" type="button" aria-controls="education-book" aria-disabled={(page.turningTo ?? page.index) === 0} onClick={() => select(requested.current - 1)}><span aria-hidden="true">←</span> Previous<span className="journal-step-word"> Chapter</span></button>
          <p className="journal-count">Chapter {number(page.index)} / {number(last)}</p>
          <button className="journal-step" type="button" aria-controls="education-book" aria-disabled={(page.turningTo ?? page.index) === last} onClick={() => select(requested.current + 1)}>Next<span className="journal-step-word"> Chapter</span> <span aria-hidden="true">→</span></button>
          <ol className="journal-index" aria-label="Choose a chapter">
            {chapters.map((chapter, index) => <li key={chapter.label}>
              <button type="button" aria-controls="education-book" aria-label={`Chapter ${number(index)}: ${chapter.title}`} aria-current={page.index === index ? 'step' : undefined} onClick={() => select(index)}>{number(index)}</button>
            </li>)}
          </ol>
        </nav>
        <p className="sr-only" role="status">{announcement}</p>
      </div>
    </div>
  </section>
}
