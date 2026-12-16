import { useEffect } from 'react'

let smoothScroll

export function attachSmoothScroll(Lenis, gsap, ScrollTrigger, options = {}) {
  const lenis = new Lenis({ ...options, prevent: element => element.matches('dialog, [data-lenis-prevent]') })
  const frame = seconds => lenis.raf(seconds * 1000)
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add(frame)
  smoothScroll = lenis
  return {
    lenis,
    dispose() {
      gsap.ticker.remove(frame)
      lenis.destroy()
      if (smoothScroll === lenis) smoothScroll = undefined
    },
  }
}

export function scrollToPosition(top, { smooth = false } = {}) {
  const animate = smooth && !matchMedia('(prefers-reduced-motion: reduce)').matches
  if (smoothScroll) smoothScroll.scrollTo(top, { immediate: !animate, duration: animate ? 1.15 : undefined })
  else window.scrollTo({ top, behavior: animate ? 'smooth' : 'instant' })
}

export function useSiteAnimation() {
  useEffect(() => {
    let clean
    let cancelled = false
    Promise.all([import('gsap'), import('gsap/ScrollTrigger'), import('lenis')]).then(([{ gsap }, { ScrollTrigger }, { default: Lenis }]) => {
      if (cancelled) return
      gsap.registerPlugin(ScrollTrigger)
      const media = gsap.matchMedia()
      media.add('(prefers-reduced-motion: no-preference)', () => {
        const entrance = gsap.timeline({ defaults: { ease: 'power3.out' } })
        entrance.from('.nav-shell', { y: -7, opacity: 0, duration: .5, clearProps: 'transform,opacity' }, 0)
        const art = document.querySelector('.hero-art')
        const portrait = art?.querySelector('.hero-portrait-frame')
        if (portrait) {
          entrance.from(art.querySelector('.hero-portrait-panel'), { clipPath: 'inset(100% 0 0 0)', duration: .7, clearProps: 'clipPath' }, .08)
            .from(art.querySelector('.hero-portrait-outline'), { opacity: 0, rotation: -8, duration: .65, clearProps: 'opacity,transform' }, .19)
            .from(portrait, { yPercent: 7, clipPath: 'inset(100% 0 0 0)', duration: .9, clearProps: 'clipPath' }, .27)
        } else if (art) entrance.from(art, { opacity: 0, clipPath: 'inset(2% 0 7% 12%)', duration: .9, clearProps: 'opacity,clipPath' }, .08)
        entrance.from('.hero-intro', { y: 6, opacity: 0, duration: .44, clearProps: 'transform,opacity' }, .15)
        entrance.from('.hero-line > span', { yPercent: 115, duration: .72, stagger: .12, clearProps: 'transform' }, .25)
        entrance.from('.hero-copy > *:not(.actions), .hero-copy .actions > *', { y: 14, opacity: 0, duration: .5, stagger: .068, clearProps: 'transform,opacity' }, .55)
        entrance.from('.hero-meta', { opacity: 0, duration: .4, clearProps: 'opacity' }, .89)
        gsap.utils.toArray('[data-reveal]').forEach(element => {
          if (element.getBoundingClientRect().top < innerHeight * .9) return
          gsap.from(element, { opacity: 0, y: 20, duration: .62, clearProps: 'transform,opacity', scrollTrigger: { trigger: element, start: 'top 91%', once: true } })
        })
      })
      media.add('(min-width: 900px) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
        const { dispose } = attachSmoothScroll(Lenis, gsap, ScrollTrigger, { anchors: true })
        const hero = document.querySelector('.hero')
        const heroImage = hero.querySelector('.water-media')
        const scroll = { trigger: hero, start: 'top top', end: 'bottom top', scrub: .55 }
        if (heroImage) gsap.to(heroImage, { scale: 1.025, yPercent: 1, ease: 'none', scrollTrigger: scroll })
        const scene = hero.querySelector('.hero-portrait-scene')
        const panel = scene?.querySelector('.hero-portrait-panel')
        const outline = scene?.querySelector('.hero-portrait-outline')
        const frame = scene?.querySelector('.hero-portrait-frame')
        let observer
        if (scene) {
          gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: scroll })
            .to(scene, { scale: .94, y: 18 }, 0)
            .to(panel, { yPercent: 4 }, 0)
            .to(outline, { yPercent: 7 }, 0)
          const float = gsap.to(frame, { yPercent: -1.1, duration: 3.6, repeat: -1, yoyo: true, ease: 'sine.inOut', paused: true })
          observer = new IntersectionObserver(([entry]) => float.paused(!entry.isIntersecting))
          observer.observe(scene)
        }
        gsap.to(hero.querySelector('h1'), { y: -12, ease: 'none', scrollTrigger: scroll })
        const depth = hero.querySelector('.hero-image-depth')
        const shiftX = depth && gsap.quickTo(depth, 'x', { duration: .58, ease: 'power3.out' })
        const shiftY = depth && gsap.quickTo(depth, 'y', { duration: .58, ease: 'power3.out' })
        const layers = scene ? [[panel, 9], [outline, -13], [frame, 21]].map(([element, distance]) => ({
          distance,
          x: gsap.quickTo(element, 'x', { duration: .65, ease: 'power3.out' }),
          y: gsap.quickTo(element, 'y', { duration: .65, ease: 'power3.out' }),
          tilt: gsap.quickTo(element, 'rotationY', { duration: .65, ease: 'power3.out' }),
        })) : []
        function moveImage(event) {
          if (event.pointerType !== 'mouse') return
          const box = hero.getBoundingClientRect()
          const x = (event.clientX - box.left) / box.width - .5
          const y = (event.clientY - box.top) / box.height - .5
          shiftX?.(x * 14)
          shiftY?.(y * 10)
          layers.forEach(layer => { layer.x(x * layer.distance); layer.y(y * layer.distance); layer.tilt(x * layer.distance * .36) })
          panel?.style.setProperty('--portrait-light-x', `${50 + x * 64}%`)
          panel?.style.setProperty('--portrait-light-y', `${20 + y * 32}%`)
        }
        function resetImage() {
          shiftX?.(0); shiftY?.(0)
          layers.forEach(layer => { layer.x(0); layer.y(0); layer.tilt(0) })
          panel?.style.removeProperty('--portrait-light-x')
          panel?.style.removeProperty('--portrait-light-y')
        }
        hero.addEventListener('pointermove', moveImage)
        hero.addEventListener('pointerleave', resetImage)
        const buttonCleanups = Array.from(hero.querySelectorAll('.actions .button'), button => {
          const x = gsap.quickTo(button, 'x', { duration: .3, ease: 'power3.out' })
          const y = gsap.quickTo(button, 'y', { duration: .3, ease: 'power3.out' })
          function move(event) {
            const rect = button.getBoundingClientRect()
            x((event.clientX - rect.left - rect.width / 2) * .075)
            y((event.clientY - rect.top - rect.height / 2) * .12)
          }
          function reset() { x(0); y(0) }
          button.addEventListener('pointermove', move)
          button.addEventListener('pointerleave', reset)
          return () => {
            button.removeEventListener('pointermove', move)
            button.removeEventListener('pointerleave', reset)
          }
        })
        return () => {
          hero.removeEventListener('pointermove', moveImage)
          hero.removeEventListener('pointerleave', resetImage)
          observer?.disconnect()
          panel?.style.removeProperty('--portrait-light-x')
          panel?.style.removeProperty('--portrait-light-y')
          buttonCleanups.forEach(dispose => dispose())
          dispose()
        }
      })
      clean = () => media.revert()
    }).catch(() => {})
    return () => { cancelled = true; clean?.() }
  }, [])
}
