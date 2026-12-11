import React, { useLayoutEffect, useRef } from 'react'
import { ChevronDown } from 'lucide-react'
import { External, Photo, Tags } from './ui'

export default function ExperienceAccordion({ entry, index, expanded, onToggle, onPreview, project, gsap }) {
  const panel = useRef(null)
  const content = useRef(null)
  const wasOpen = useRef(expanded)
  const triggerId = 'experience-trigger-' + entry.id
  const panelId = 'experience-panel-' + entry.id

  useLayoutEffect(() => {
    const area = panel.current
    const changed = wasOpen.current !== expanded
    wasOpen.current = expanded
    if (!gsap || !changed) {
      area.style.height = expanded ? 'auto' : '0px'
      area.style.opacity = expanded ? '1' : '0'
      return
    }
    const timeline = gsap.timeline()
    timeline.to(area, {
      height: expanded ? content.current.offsetHeight : 0,
      opacity: expanded ? 1 : 0,
      duration: expanded ? .38 : .28,
      ease: 'power2.inOut',
      onComplete: () => { area.style.height = expanded ? 'auto' : '0px' },
    })
    if (expanded) {
      const details = content.current.querySelectorAll('[data-experience-detail]')
      timeline.fromTo(details, { opacity: .35, y: 5 }, {
        opacity: 1, y: 0, clearProps: 'opacity,transform', duration: .28, stagger: .024,
      }, .08)
    }
    return () => {
      timeline.kill()
      gsap.set(content.current?.querySelectorAll('[data-experience-detail]') || [], { clearProps: 'opacity,transform' })
    }
  }, [expanded, gsap])

  return <article className="experience-entry" data-experience-entry data-expanded={expanded}>
    <h3 className="experience-company">
      <button id={triggerId} type="button" aria-controls={panelId} aria-expanded={expanded} onClick={onToggle}>
        <span className="eyebrow experience-meta">
          <span>{String(index + 1).padStart(2, '0')}</span>
          <span>{entry.duration}{entry.location && ' · ' + entry.location}</span>
        </span>
        <span className="experience-company-name">{entry.logo?.src && <Photo image={entry.logo} />}{entry.company}</span>
        <ChevronDown className="experience-chevron" size={20} aria-hidden="true" />
      </button>
    </h3>
    <p className="experience-role">{entry.roles.join(' / ')}</p>
    <p className="experience-summary">{entry.description}</p>
    <div ref={panel} id={panelId} role="region" aria-labelledby={triggerId} className="experience-panel" inert={!expanded || undefined} aria-hidden={!expanded || undefined}>
      <div ref={content} className="experience-panel-content">
        <h4 data-experience-detail>Key responsibilities</h4>
        <ul className="details-list">{entry.details.map(detail => <li key={detail} data-experience-detail>{detail}</li>)}</ul>
        <div data-experience-detail><Tags items={entry.stack} /></div>
        {(entry.certificate?.src || project?.repository) && <div className="actions experience-actions" data-experience-detail>
          {entry.certificate?.src && <button className="button" type="button" onClick={event => onPreview({ entry, opener: event.currentTarget })}>View Certificate</button>}
          <External href={project?.repository}>Explore Project · {project?.name}</External>
        </div>}
      </div>
    </div>
  </article>
}
