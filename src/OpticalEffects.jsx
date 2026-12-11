import React, { useEffect, useRef } from 'react'
import './effects.css'

const reducedMotion = '(prefers-reduced-motion: reduce)'
const mouseLens = '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)'

export function MirrorReflection({ children, className = '' }) {
  return <div className={'mirror-reflection ' + className} aria-hidden="true"><div className="mirror-content">{children}</div></div>
}

export function WaterRipple({ children }) {
  const root = useRef(null)
  const canvas = useRef(null)

  useEffect(() => {
    const element = root.current
    const layer = canvas.current
    const photo = element.querySelector('img')
    const preference = matchMedia(reducedMotion)
    let renderer
    let loading = false
    let unavailable = false
    let disposed = false
    let visible = true
    let pending
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (!visible) renderer?.stop()
    })
    observer.observe(element)

    function activate(event) {
      const touch = event.pointerType === 'touch'
      if (touch !== (event.type === 'pointerdown') || preference.matches || !visible || unavailable || !photo?.naturalWidth) return
      const box = element.getBoundingClientRect()
      if (!box.width || !box.height) return
      const x = (event.clientX - box.left) / box.width
      const y = 1 - (event.clientY - box.top) / box.height
      if (renderer) { renderer.add(x, y, touch); return }
      pending = [x, y, touch]
      if (loading) return
      loading = true
      import('./waterRenderer').then(({ createWaterRenderer }) => {
        if (disposed) return
        renderer = createWaterRenderer(layer, photo)
        unavailable = !renderer
        if (renderer && pending && visible && !preference.matches) renderer.add(...pending)
        pending = null
      }).catch(() => { unavailable = true })
    }
    function reset() { pending = null; renderer?.stop() }
    function loseContext() { unavailable = true; reset() }
    element.addEventListener('pointermove', activate, { passive: true })
    element.addEventListener('pointerdown', activate, { passive: true })
    layer.addEventListener('webglcontextlost', loseContext)
    preference.addEventListener('change', reset)
    return () => {
      disposed = true
      element.removeEventListener('pointermove', activate)
      element.removeEventListener('pointerdown', activate)
      layer.removeEventListener('webglcontextlost', loseContext)
      preference.removeEventListener('change', reset)
      observer.disconnect()
      renderer?.destroy()
    }
  }, [])

  return <div className="water-media" ref={root}>{children}<canvas aria-hidden="true" ref={canvas} className="water-canvas" /></div>
}

export function OpticalRefraction({ active, lens, filter, children, className = '' }) {
  const root = useRef(null)
  useEffect(() => {
    const element = root.current
    const query = matchMedia(mouseLens)
    if (!active || !element) return
    let frame = 0
    let pointer
    function leave() {
      cancelAnimationFrame(frame)
      frame = 0
      element.classList.remove('is-refracting')
    }
    function move(event) {
      if (!query.matches || event.pointerType !== 'mouse') return
      pointer = event
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        const box = element.getBoundingClientRect()
        element.style.setProperty('--lens-x', (pointer.clientX - box.left) + 'px')
        element.style.setProperty('--lens-y', (pointer.clientY - box.top) + 'px')
        element.classList.add('is-refracting')
      })
    }
    element.addEventListener('pointermove', move, { passive: true })
    element.addEventListener('pointerleave', leave)
    query.addEventListener('change', leave)
    return () => {
      leave()
      element.removeEventListener('pointermove', move)
      element.removeEventListener('pointerleave', leave)
      query.removeEventListener('change', leave)
    }
  }, [active])
  return <div ref={root} className={'optical-preview ' + className}>
    {children}
    {active && <div className="optical-lens" aria-hidden="true"><div className="optical-lens-image" style={{ filter: 'url(#' + filter + ')' }}>{lens}</div></div>}
  </div>
}

export function LiquidDisplacement({ id }) {
  return <svg className="optical-definitions" width="0" height="0" aria-hidden="true">
    <defs>
      <filter id={id} x="-6%" y="-6%" width="112%" height="112%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency=".016 .023" numOctaves="1" seed="8" result="water" />
        <feDisplacementMap data-liquid-map in="SourceGraphic" in2="water" scale="0" xChannelSelector="R" yChannelSelector="G" />
      </filter>
      <filter id={id + '-lens'} x="-3%" y="-3%" width="106%" height="106%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency=".008 .011" numOctaves="1" seed="4" result="glass" />
        <feDisplacementMap in="SourceGraphic" in2="glass" scale="2.5" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </defs>
  </svg>
}
