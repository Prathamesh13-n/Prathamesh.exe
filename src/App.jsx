import React from 'react'
import { ArrowUpRight } from 'lucide-react'
import { person, introduction } from './data'
import { External, Heading, Navbar, Photo, ResumeLinks } from './ui'
import Contact, { Footer } from './Contact'
import { Achievements, Goals, Interests } from './Sections'
import Education from './Education'
import Credentials from './Credentials.jsx'
import Experience from './Experience.jsx'
import About from './About'
import Skills from './Skills'
import Projects from './Projects'
import GitHub from './GitHub'
import { WaterRipple } from './OpticalEffects'
import { useSiteAnimation } from './animation'

function Hero() {
  const [givenName, ...surname] = person.displayName.split(' ')
  return <section id="home" className="hero" aria-labelledby="hero-title">
    <div className="hero-main wrap">
      <div className="hero-type">
        <p className="eyebrow hero-intro">COMPUTER SCIENCE / CLOUD / SOFTWARE</p>
        <h1 id="hero-title" aria-label={person.displayName}>
          <span className="hero-line" aria-hidden="true"><span>{givenName}</span></span>
          <span className="hero-line" aria-hidden="true"><span>{surname.join(' ')}<b>.</b></span></span>
        </h1>
        <div className="hero-copy">
          <p className="hero-role">{person.title}</p>
          <p className="hero-tagline">{person.tagline}</p>
          <p className="intro">{introduction}</p>
          <div className="actions"><a href="#projects" className="button primary">Explore My Work <ArrowUpRight size={17} aria-hidden="true" /></a><External href={person.resume} className="button hero-resume">View Resume</External></div>
        </div>
        <div className="hero-meta eyebrow"><span>Based in {person.location}</span><span>B.Tech CSE — Class of {person.graduation}</span></div>
      </div>
      {person.heroImage && <div className="hero-art"><div className="hero-image-depth"><WaterRipple><Photo image={person.heroImage} eager /></WaterRipple></div></div>}
    </div>
  </section>
}

export default function App() {
  useSiteAnimation()
  return <>
    <a href="#main" className="skip">Skip to main content</a>
    <Navbar />
    <main id="main">
      <Hero />
      <About />
      <Projects />
      <Skills />
      <Education />
      <Experience />
      <Credentials />
      <Achievements />
      <GitHub />
      <Interests />
      <Goals />
      {person.resume && <section className="section wrap" id="resume"><Heading label="RESUME" title="Resume." /><div className="actions"><ResumeLinks /></div></section>}
      <Contact />
    </main>
    <Footer />
  </>
}
