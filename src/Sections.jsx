import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { achievements, beyondTheCode, goals } from './data'
import { Heading, Photo } from './ui'
import { beyondReturnKey, savePortfolioScroll } from './UniverseLink'

export function Achievements() {
  if (!achievements.length) return null
  return <section className="section wrap" id="achievements"><Heading label="ACHIEVEMENTS" title="Milestones." /><ul className="details-list">{achievements.map(item => <li key={item.title}><strong>{item.title}</strong>{item.description && <p>{item.description}</p>}</li>)}</ul></section>
}
export function Interests() {
  const location = useLocation()
  const photo = beyondTheCode.photography.find(image => image.src.endsWith('/gaming/minecraft-java-edition.webp'))
    || beyondTheCode.photography[0] || beyondTheCode.memories[0]
  return <section className="section wrap beyond-preview" id="interests" aria-labelledby="beyond-preview-title">
    <div data-reveal>
      <p className="eyebrow">Beyond the Code</p>
      <h2 id="beyond-preview-title">Life beyond <em>the screen.</em></h2>
      <p className="intro">Not everything I create begins with code. Some things begin with curiosity, a camera and a moment worth remembering.</p>
      <Link className="text-link" to="/beyond-the-code" state={{ fromPortfolio: true }} onClick={event => {
        if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) savePortfolioScroll(beyondReturnKey(location.key))
      }}>Explore my world <span aria-hidden="true">↗</span></Link>
    </div>
    {photo && <figure className="beyond-preview-print" data-reveal><Photo image={photo} /></figure>}
  </section>
}
export function Goals() {
  return <section className="section goals" id="goals"><div className="wrap">
    <Heading label="09 / WHAT’S NEXT" title="The journey is just beginning." />
    <div className="body-copy">{goals.map(text => <p key={text} data-reveal>{text}</p>)}</div>
  </div></section>
}
