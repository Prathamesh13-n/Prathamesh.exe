import React, { useEffect, useRef } from 'react'
import { person } from './data'
import './about.css'

const facts = [
  ['Education', person.degree],
  ['University', person.university],
  ['Specialization', person.specialization],
  ['Expected graduation', person.graduation],
]

export default function About() {
  const section = useRef(null)

  useEffect(() => {
    let cancelled = false
    let media
    Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([{ gsap }, { ScrollTrigger }]) => {
      if (cancelled) return
      gsap.registerPlugin(ScrollTrigger)
      const root = section.current
      const select = gsap.utils.selector(root)
      media = gsap.matchMedia(root)
      media.add('(prefers-reduced-motion: no-preference)', () => {
        const timeline = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: select('.about-title')[0], start: 'top 94%', end: 'top 44%', scrub: .35 },
        })
        timeline.from(select('.about-word > span'), { yPercent: 108, opacity: .3, scale: .96, stagger: .11, duration: .48 })

        for (const line of select('.about-copy-line')) {
          const highlight = line.querySelector('mark')
          gsap.timeline({
            defaults: { ease: 'none' },
            scrollTrigger: { trigger: line, start: 'top 94%', end: 'bottom 72%', scrub: .35 },
          }).from(line.firstElementChild, { y: 18, opacity: .25, duration: .65 })
            .fromTo(highlight, { '--about-highlight': 0 }, { '--about-highlight': 1, duration: .55 }, .35)
        }

        const facts = select('.about-fact')
        gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: select('.about-facts')[0], start: 'top 92%', end: 'bottom 69%', scrub: .35 },
        }).fromTo(facts, { '--about-rule': 0 }, { '--about-rule': 1, duration: .35, stagger: .11 })
          .from(facts.flatMap(row => [...row.children]), { y: 8, opacity: .35, duration: .38, stagger: .05 }, .08)

        gsap.fromTo(select('.about-closing'), { '--about-rule': 0 }, {
          '--about-rule': 1, ease: 'none', scrollTrigger: { trigger: select('.about-closing')[0], start: 'top 94%', end: 'top 69%', scrub: .35 },
        })
        gsap.from(select('.about-closing p'), {
          y: 15, opacity: .4, ease: 'none', scrollTrigger: { trigger: select('.about-closing')[0], start: 'top 91%', end: 'top 63%', scrub: .35 },
        })
      })
      media.add('(min-width: 850px) and (prefers-reduced-motion: no-preference)', () => {
        gsap.to(select('.about-texture'), {
          y: -26, ease: 'none', scrollTrigger: { trigger: root, start: 'top bottom', end: 'bottom top', scrub: .6 },
        })
      })
    }).catch(() => {})
    return () => { cancelled = true; media?.revert() }
  }, [])

  return <section ref={section} id="about" className="section about-section" aria-labelledby="about-heading">
    <div className="about-texture" aria-hidden="true" />
    <div className="wrap about-inner">
      <div className="about-layout">
        <div>
          <p className="eyebrow">01 / INTRODUCTION</p>
          <h2 id="about-heading" className="about-title">
            <span className="about-word"><span>Curiosity.</span></span>
            <span className="about-word"><span><em>Creativity.</em></span></span>
            <span className="about-word"><span>Code.</span></span>
          </h2>
        </div>
        <div className="about-copy">
          <div className="about-copy-line"><p>I'm {person.displayName}, a Computer Science Engineering student at {person.university}, specializing in <mark>{person.specialization}</mark>.</p></div>
          <div className="about-copy-line"><p>I enjoy exploring technology, <mark>building applications</mark>, experimenting with new ideas and continuously improving my technical knowledge.</p></div>
          <div className="about-copy-line"><p>I don't just want to understand technology. I want to <mark>build something meaningful</mark> with it.</p></div>
          <dl className="about-facts">
            {facts.map(([label, value]) => <div key={label} className="about-fact"><dt>{label}</dt><dd>{value}</dd></div>)}
          </dl>
        </div>
      </div>
      <div className="about-closing"><p>Never stop being curious.</p></div>
    </div>
  </section>
}
