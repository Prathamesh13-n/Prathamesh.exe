import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowUp, ArrowUpRight, Copy, X } from 'lucide-react'
import { github, person } from './data'
import { External } from './ui'
import { LiquidDisplacement, OpticalRefraction } from './OpticalEffects'
import { scrollToPosition } from './animation'
import ContactForm from './ContactForm'

const title = <>Let's build something <em>together.</em></>

function useFinaleMotion(section) {
  useEffect(() => {
    let disposed = false
    let media
    Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([{ gsap }, { ScrollTrigger }]) => {
      if (disposed) return
      gsap.registerPlugin(ScrollTrigger)
      const root = section.current
      const reflection = root.querySelector('.finale-reflection')
      const footer = root.parentElement.nextElementSibling
      media = gsap.matchMedia(root)
      media.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.timeline({ scrollTrigger: { trigger: root, start: 'top 86%', end: 'top 22%', scrub: .45 } })
          .from(root.querySelector('.eyebrow'), { opacity: .15, y: 8, duration: .2 })
          .from(root.querySelector('.finale-title > span'), { clipPath: 'inset(0 0 82% 0)', y: 15, duration: .55 }, .13)
          .from(root.querySelector('.finale-description'), { opacity: .2, y: 9, duration: .3 }, .48)
          .from(reflection, { opacity: 0, duration: .33 }, .55)
          .from(root.querySelector('.finale-actions'), { opacity: .55, y: 9, duration: .3 }, .63)
        if (footer?.matches('.finale-footer')) {
          gsap.from(footer.querySelectorAll('.finale-footer-row'), { opacity: .35, y: 15, stagger: .1,
            scrollTrigger: { trigger: footer, start: 'top 99%', end: 'bottom bottom', scrub: .4 },
          })
        }
      })
      media.add('(pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
        const surface = root.querySelector('[data-liquid-map]')
        const drift = gsap.fromTo(surface, { attr: { scale: 1.25 } }, {
          attr: { scale: 3.4 }, duration: 3.2, ease: 'sine.inOut', repeat: -1, yoyo: true, paused: true, immediateRender: false,
        })
        const observer = new IntersectionObserver(([entry]) => drift.paused(!entry.isIntersecting))
        observer.observe(reflection)
        const cleanups = Array.from(root.querySelectorAll('[data-magnetic]'), element => {
          const face = element.firstElementChild
          const x = gsap.quickTo(face, 'x', { duration: .55, ease: 'elastic.out(1,.65)' })
          const y = gsap.quickTo(face, 'y', { duration: .55, ease: 'elastic.out(1,.65)' })
          const move = event => {
            if (event.pointerType !== 'mouse') return
            const box = element.getBoundingClientRect()
            x((event.clientX - box.left - box.width / 2) * .14)
            y((event.clientY - box.top - box.height / 2) * .18)
          }
          const reset = () => { x(0); y(0) }
          element.addEventListener('pointermove', move)
          element.addEventListener('pointerleave', reset)
          return () => {
            element.removeEventListener('pointermove', move)
            element.removeEventListener('pointerleave', reset)
            x.tween.kill()
            y.tween.kill()
            gsap.set(face, { clearProps: 'transform' })
          }
        })
        return () => {
          observer.disconnect()
          cleanups.forEach(cleanup => cleanup())
        }
      })
    }).catch(() => {})
    return () => { disposed = true; media?.revert() }
  }, [section])
}

function DigitalLetter({ open, onOpen, onClose }) {
  const root = useRef(null)
  const panel = useRef(null)
  const timeline = useRef(null)
  const syncFloat = useRef(null)
  const intent = useRef(open)
  const [ready, setReady] = useState(false)

  useLayoutEffect(() => {
    intent.current = open
    const turn = timeline.current
    if (open && !turn) setReady(true)
    else if (open && turn.progress() === 1) setReady(true)
    else if (open) turn.play()
    else {
      setReady(false)
      turn?.reverse()
    }
    syncFloat.current?.()
  }, [open])

  useEffect(() => {
    if (!ready || !open) return
    const field = panel.current.querySelector('input[name="name"]') || panel.current.querySelector('button')
    field?.focus({ preventScroll: true })
    if (field && field.getBoundingClientRect().bottom > innerHeight - 24) {
      scrollToPosition(scrollY + panel.current.getBoundingClientRect().top - 90, { smooth: true })
    }
  }, [ready, open])

  useEffect(() => {
    let cancelled = false
    let media
    Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([{gsap}, {ScrollTrigger}]) => {
      if (cancelled) return
      gsap.registerPlugin(ScrollTrigger)
      const element = root.current
      const find = selector => element.querySelector(selector)
      const button = find('.letter-trigger')
      const envelope = find('.letter-envelope')
      const surface = find('.letter-float')
      const flap = find('.letter-flap')
      const fold = find('.letter-fold')
        const stage = find('.letter-stage')
      media = gsap.matchMedia(element)
      media.add('(prefers-reduced-motion: no-preference)', () => {
        const touch = matchMedia('(pointer: coarse)').matches
        const pull = gsap.timeline({
          paused: true,
          onComplete: () => { if (intent.current) setReady(true) },
          onReverseComplete: () => {
            reset()
            syncFloat.current?.()
          },
        })
          .to(envelope, { rotationX: 0, rotationY: 0, rotationZ: 0, x: 0, y: 0, scale: 1, duration: .32 }, 0)
          .to(find('.letter-seal'), { y: 18, rotation: -11, opacity: 0, duration: .25 }, .22)
          .to(flap, { transformPerspective: 900, rotationX: touch ? 151 : 172, duration: .5, ease: 'power2.inOut' }, .39)
          .set(flap, { zIndex: 1 }, .66)
          .to(find('.letter-insert'), { yPercent: -61, duration: .55, ease: 'power2.inOut' }, .77)
          .to(stage, { '--envelope-rows': '0fr', opacity: 0, duration: .44, ease: 'power2.inOut' }, 1.08)
          .fromTo(fold, { y: 24 }, { y: 0, duration: .5, ease: 'power2.inOut', immediateRender: false }, 1.08)
          .to(fold, { '--letter-rows': '1fr', opacity: 1, duration: .5, ease: 'power2.inOut' }, 1.08)
        timeline.current = pull
        element.setAttribute('data-animated', '')
        if (intent.current) pull.progress(1)
        gsap.from(find('.letter-entry'), {
          opacity: 0, y: 24, rotate: 3, duration: .85, ease: 'power3.out',
          scrollTrigger: { trigger: element.closest('#contact'), start: 'top 72%', once: true },
        })
        const float = !touch && gsap.to(surface, { y: -6, duration: 3, repeat: -1, yoyo: true, ease: 'sine.inOut', paused: true })
        let visible = false
        syncFloat.current = () => {
          float && float.paused(!visible || intent.current || pull.progress() > 0)
        }
        const observer = new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting
          syncFloat.current?.()
        })
        observer.observe(button)
        const tilt = gsap.quickTo(envelope, 'rotationY', { duration: .65, ease: 'elastic.out(1,.72)' })
        const pitch = gsap.quickTo(envelope, 'rotationX', { duration: .65, ease: 'elastic.out(1,.72)' })
        const x = gsap.quickTo(envelope, 'x', { duration: .55, ease: 'power3.out' })
        const y = gsap.quickTo(envelope, 'y', { duration: .55, ease: 'power3.out' })
        const scale = gsap.quickTo(envelope, 'scale', { duration: .5, ease: 'power3.out' })
        const controls = [tilt, pitch, x, y, scale]
        const move = event => {
          if (event.pointerType !== 'mouse' || intent.current || pull.progress() > 0) return
          const box = button.getBoundingClientRect()
          const dx = (event.clientX - box.left) / box.width - .5
          const dy = (event.clientY - box.top) / box.height - .5
          tilt(3 + dx * 13)
          pitch(9 - dy * 12)
          x(dx * 19)
          y(dy * 12)
          scale(1.025)
          envelope.style.setProperty('--letter-light', `${50 + dx * 70}%`)
        }
        const reset = () => {
          if (intent.current || pull.progress() > 0) return
          tilt(3); pitch(9); x(0); y(0); scale(1)
          envelope.style.removeProperty('--letter-light')
        }
        button.addEventListener('pointermove', move)
        button.addEventListener('pointerleave', reset)
        pull.eventCallback('onStart', () => controls.forEach(control => control.tween.pause()))
        return () => {
          timeline.current = null
          element.removeAttribute('data-animated')
          syncFloat.current = null
          if (intent.current) setReady(true)
          observer.disconnect()
          button.removeEventListener('pointermove', move)
          button.removeEventListener('pointerleave', reset)
          controls.forEach(control => control.tween.kill())
          envelope.style.removeProperty('--letter-light')
        }
      })
    }).catch(() => {})
    return () => { cancelled = true; media?.revert() }
  }, [])

  const showForm = open && ready
  return <div className="digital-letter" ref={root} data-open={open || undefined} onKeyDown={event => {
    if (event.key === 'Escape' && open) {
      event.preventDefault()
      onClose()
    }
  }}>
    <div className="letter-stage">
    <div className="letter-stage-content">
    <div className="letter-entry">
      <p className="letter-note">A conversation starts here.</p>
      <button className="letter-trigger" type="button" aria-label="Open the letter" aria-expanded={open} aria-controls="finale-form"
        onClick={event => { if (!open) onOpen(event.currentTarget) }} aria-disabled={open}>
        <span className="letter-float" aria-hidden="true">
          <span className="letter-envelope">
            <span className="letter-back" />
            <span className="letter-insert"><span>Dear Prathamesh,</span><span>Let's start a conversation.</span></span>
            <span className="letter-pocket" />
            <span className="letter-flap"><span /><span /></span>
            <span className="letter-seal">PN</span>
          </span>
        </span>
      </button>
      <p className="letter-instruction" aria-hidden={open}>Click to open the letter.</p>
    </div>
    </div>
    </div>
    <div id="finale-form" className="letter-fold" data-ready={showForm || undefined} inert={!showForm} aria-hidden={!showForm} ref={panel}>
      <div className="letter-fold-content">
        <div className="letter-form-sheet">
          <button type="button" className="icon letter-close" aria-label="Close letter" onClick={onClose}>
            <X size={19} aria-hidden="true" />
          </button>
          <h3>Dear Prathamesh,</h3>
          <p>Let's start a conversation.</p>
          <ContactForm />
          {!person.contactEndpoint && !person.email && <p>Send your letter on <a className="text-link" href={person.linkedin}>LinkedIn</a>.</p>}
        </div>
      </div>
    </div>
  </div>
}

export default function Contact() {
  const section = useRef(null)
  const opener = useRef(null)
  const [expanded, setExpanded] = useState(false)
  const [clipboardStatus, setClipboardStatus] = useState('')
  useFinaleMotion(section)

  function openLetter(button) {
    opener.current = button
    setExpanded(true)
  }
  function closeLetter() {
    setExpanded(false)
    requestAnimationFrame(() => opener.current?.focus({ preventScroll: true }))
  }

  async function copyEmail() {
    setClipboardStatus('')
    try {
      await navigator.clipboard.writeText(person.email)
      setClipboardStatus('Email copied.')
    } catch {
      setClipboardStatus('Copy failed. You can select the email address to copy it manually.')
    }
  }

  return <section id="contact" className="section finale wrap" aria-labelledby="finale-title" ref={section}>
    <div className="finale-copy" onKeyDown={event => {
      if (event.key === 'Escape' && expanded) closeLetter()
    }}>
    <p className="eyebrow">Contact / Let's connect</p>
    <div className="finale-type">
      <h2 className="finale-title" id="finale-title"><span>{title}</span></h2>
      <div className="finale-reflection" aria-hidden="true">
        <LiquidDisplacement id="finale-water" />
        <OpticalRefraction active filter="finale-water-lens" lens={<div className="finale-reflected-type">{title}</div>}>
          <div className="finale-reflected-type finale-water-surface">{title}</div>
        </OpticalRefraction>
      </div>
    </div>
    <div className="finale-description">
      <p>Good things begin with a conversation. Whether it's an opportunity, a collaboration, a project or simply an interesting idea, I'd love to connect.</p>
      <p className="eyebrow">Open to internships, collaborations and opportunities.</p>
    </div>
    <div className="finale-actions actions">
      <button className="button primary finale-hello" type="button" aria-expanded={expanded} aria-controls="finale-form"
        data-magnetic onClick={event => expanded ? closeLetter() : openLetter(event.currentTarget)}>
        <span>Say hello <ArrowUpRight size={19} aria-hidden="true" /></span>
      </button>
      {person.email && <div className="finale-email">
        <a className="text-link" href={`mailto:${person.email}`}>{person.email}</a>
        <button type="button" className="icon" aria-label="Copy email address" onClick={copyEmail}><Copy size={17} aria-hidden="true" /></button>
        <p role="status" className="finale-copy-feedback">{clipboardStatus}</p>
      </div>}
    </div>
    <nav className="finale-links" aria-label="Contact and profile links">
      {[[github, 'GitHub'], [person.linkedin, 'LinkedIn'], [person.leetcode, 'LeetCode'], [person.instagram, 'Instagram']].map(([href, label]) =>
        href && <a className="text-link finale-social" key={label} href={href} target="_blank" rel="noreferrer" data-magnetic>
          <span>{label} <ArrowUpRight size={15} aria-hidden="true" /></span>
        </a>)}
      {person.email && <a className="text-link" href={`mailto:${person.email}`}>Email</a>}
    </nav>
    {person.resume && <div className="finale-resume">
      <External href={person.resume} className="button">View Resume</External>
      <a href={person.resume} className="text-link" download>Download Resume</a>
    </div>}
    </div>
    <DigitalLetter open={expanded} onOpen={openLetter} onClose={closeLetter} />
  </section>
}

export function Footer() {
  return <footer className="wrap finale-footer">
    <div className="finale-footer-row">
      <div>
        <p className="finale-footer-name">{person.displayName}</p>
        <p>{person.tagline}</p>
      </div>
      <button type="button" className="text-link finale-top" onClick={() => {
        document.querySelector('.nav .logo')?.focus({ preventScroll: true })
        scrollToPosition(0, { smooth: true })
      }}>Back to top <ArrowUp size={17} aria-hidden="true" /></button>
    </div>
    <div className="finale-footer-row finale-colophon">
      <small>© {new Date().getFullYear()} {person.displayName}.</small>
      <small>Designed with curiosity. Built with intention.</small>
    </div>
  </footer>
}
