import React, { useEffect, useRef, useState } from 'react'
import { projects } from './data'
import { experience } from './experience.js'
import ExperienceAccordion from './ExperienceAccordion'
import CertificateModal from './CertificateModal'
import './experience.css'

export default function Experience() {
  const [open, setOpen] = useState(experience[0]?.id ?? null)
  const [preview, setPreview] = useState(null)
  const [engine, setEngine] = useState(null)
  const root = useRef(null)

  useEffect(() => {
    let cancelled = false
    let media
    Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([{ gsap }, { ScrollTrigger }]) => {
      if (cancelled) return
      gsap.registerPlugin(ScrollTrigger)
      const scope = root.current
      const find = gsap.utils.selector(scope)
      media = gsap.matchMedia(scope)
      media.add('(prefers-reduced-motion: no-preference)', () => {
        setEngine(gsap)
        gsap.timeline({
          defaults: { ease: 'power2.out' },
          scrollTrigger: { trigger: scope, start: 'top 84%', toggleActions: 'play none none reverse' },
        })
          .from(find('.experience-kicker'), { opacity: 0, y: 6, duration: .32 }, 0)
          .from(find('.experience-heading span > span'), { yPercent: 105, duration: .54, stagger: .085 }, .08)
          .from(find('.experience-description'), { opacity: 0, y: 8, duration: .35 }, .24)
          .from(find('.experience-entries'), { '--experience-divider': 0, duration: .57 }, .13)
          .from(find('[data-experience-entry]'), { opacity: 0, y: 11, duration: .4, stagger: .09 }, .19)
        gsap.from(find('.experience-closing p'), {
          opacity: 0, y: 9, duration: .5, ease: 'power2.out',
          scrollTrigger: { trigger: find('.experience-closing')[0], start: 'top 94%', toggleActions: 'play none none reverse' },
        })
        return () => setEngine(null)
      })
    }).catch(() => {})
    return () => { cancelled = true; media?.revert() }
  }, [])

  function navigate(event) {
    const buttons = [...event.currentTarget.querySelectorAll('.experience-company button')]
    const index = buttons.indexOf(event.target)
    if (index === -1) return
    const last = buttons.length - 1
    const next = {
      ArrowDown: index === last ? 0 : index + 1,
      ArrowUp: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    }[event.key]
    if (next === undefined) return
    event.preventDefault()
    buttons[next]?.focus()
  }

  return <section ref={root} className="section wrap experience-journal" id="experience" aria-labelledby="experience-heading">
    <div className="experience-layout">
      <header className="experience-intro">
        <p className="eyebrow experience-kicker">04 / PROFESSIONAL EXPERIENCE</p>
        <h2 className="experience-heading" id="experience-heading"><span><span>Learning beyond</span></span><span><span>the classroom.</span></span></h2>
        <p className="experience-description">Hands-on experience through internships, project-based learning and continuous experimentation.</p>
      </header>
      <div className="experience-entries" onKeyDown={navigate}>
        {experience.map((entry, index) => <ExperienceAccordion key={entry.id} entry={entry} index={index}
          expanded={open === entry.id} onToggle={() => setOpen(current => current === entry.id ? null : entry.id)}
          onPreview={setPreview} project={projects.find(project => project.id === entry.projectId)} gsap={engine} />)}
      </div>
    </div>
    <div className="experience-closing"><p>The journey continues.</p></div>
    {preview && <CertificateModal {...preview} close={() => setPreview(null)} />}
  </section>
}
