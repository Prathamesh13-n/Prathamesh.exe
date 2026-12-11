import React, { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowUpRight, Menu, Moon, Sun, X } from 'lucide-react'
import { person } from './data'
import { useSiteTheme } from './themeTransition'
import { UniverseLink } from './UniverseLink'

const links = [['home','Home'], ['about','About'], ['projects','Projects'], ['education','Education'], ['experience','Experience'], ['contact','Contact']]
export function Navbar() {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('home')
  const [scrolled, setScrolled] = useState(false)
  const [theme, switchTheme] = useSiteTheme()
  const toggle = useRef(null)
  useEffect(() => {
    const update = () => {
      setScrolled(window.scrollY > 24)
      const current = [...links].reverse().find(([id]) => document.getElementById(id)?.getBoundingClientRect().top < innerHeight * .35)
      if (current) setActive(current[0])
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])
  return <header className={'nav-shell' + (scrolled || open ? ' nav-filled' : '')} onKeyDown={event => {
    if (event.key === 'Escape' && open) { setOpen(false); toggle.current.focus() }
  }}>
    <div className="nav wrap">
      <a href="#home" className="logo" aria-label={person.name + ' home'} onClick={() => setOpen(false)}>
        <span className="logo-mark">PN<span>.</span></span>
        <span className="logo-name">{person.name}</span>
      </a>
      <nav id="main-nav" aria-label="Main navigation" className={open ? 'nav-links open' : 'nav-links'}>
        {links.map(([id, label]) => <a key={id} href={'#' + id} aria-current={active === id ? 'location' : undefined} onClick={() => setOpen(false)}>{label}</a>)}
        <UniverseLink>GitHub</UniverseLink>
      </nav>
      <div className="nav-controls">
        <button className="icon" type="button" aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'} onClick={switchTheme}>{theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}</button>
        <button ref={toggle} className="icon menu-toggle" type="button" aria-label={open ? 'Close navigation' : 'Open navigation'} aria-expanded={open} aria-controls="main-nav" onClick={() => setOpen(!open)}>{open ? <X size={22} /> : <Menu size={22} />}</button>
      </div>
    </div>
  </header>
}
export function Heading({ label, title, children }) {
  return <div className="section-heading" data-reveal><p className="eyebrow">{label}</p><h2>{title}</h2>{children && <p className="intro">{children}</p>}</div>
}
export function Photo({ image, eager = false }) {
  return <img src={image.src} srcSet={image.srcSet} sizes={image.sizes} alt={image.alt || ''} width={image.width} height={image.height} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : undefined} decoding="async" />
}
export function Tags({ items }) {
  return items?.length ? <ul className="tags" aria-label="Technologies">{items.map(item => <li key={item}>{item}</li>)}</ul> : null
}
export function External({ href, children, className = 'text-link' }) {
  return href && <a className={className} href={href} target="_blank" rel="noreferrer">{children}<ArrowUpRight size={16} aria-hidden="true" /></a>
}
export function ResumeLinks() {
  return person.resume && <><External href={person.resume} className="button">View Resume</External><a className="text-link" href={person.resume} download>Download Resume <ArrowDown size={16} aria-hidden="true" /></a></>
}
export function DetailDialog({ children, onClose, opener, className, zoomTransition = false }) {
  const dialog = useRef(null)
  const body = useRef(null)
  const animator = useRef(null)
  const animation = useRef(null)
  const closing = useRef(false)
  const returnFocus = useRef(null)
  useEffect(() => {
    let mounted = true
    const element = dialog.current
    returnFocus.current = opener || document.activeElement
    element.showModal()
    document.documentElement.classList.add('dialog-open')
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      import('motion/mini').then(({ animate }) => {
        if (!mounted || closing.current) return
        animator.current = animate
        const start = zoomTransition ? 'translateY(12px) scale(.965)' : 'translateY(12px)'
        animation.current = animate(body.current, { opacity: [.65, 1], transform: [start, 'translateY(0) scale(1)'] }, { duration: .22 })
      }).catch(() => {})
    }
    return () => {
      mounted = false
      animation.current?.stop()
      element.close()
      document.documentElement.classList.remove('dialog-open')
    }
  }, [opener, zoomTransition])
  function close() {
    if (closing.current) return
    closing.current = true
    const finish = () => {
      dialog.current?.close()
      document.documentElement.classList.remove('dialog-open')
      returnFocus.current?.focus({ preventScroll: true })
      onClose()
    }
    if (!animator.current || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finish()
      return
    }
    animation.current?.stop()
    animation.current = animator.current(body.current, { opacity: 0, transform: zoomTransition ? 'translateY(8px) scale(.975)' : 'translateY(8px)' }, { duration: .16 })
    animation.current.then(finish, finish)
  }
  return <dialog ref={dialog} className={className} aria-labelledby="detail-title" data-lenis-prevent onCancel={event => { event.preventDefault(); close() }}
    onClick={event => { if (event.target === event.currentTarget) close() }}>
    <div ref={body} className="dialog-body">
      <button className="icon dialog-close" type="button" aria-label="Close preview" onClick={close}><X /></button>
      {children}
    </div>
  </dialog>
}
