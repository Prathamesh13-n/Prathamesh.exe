import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, ArrowUpRight, Moon, Sun } from 'lucide-react'
import { beyondTheCode as media, projects } from './data'
import { DetailDialog, Photo } from './ui'
import { useSiteTheme } from './themeTransition'
import { LiquidDisplacement, MirrorReflection, OpticalRefraction } from './OpticalEffects'
import { attachSmoothScroll } from './animation'
import './documentary.css'

const randomFrames = projects.find(project => project.id === 'frames')
const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches

function DocumentaryHeading({ label, title, children, id }) {
  return <header className="documentary-heading" data-documentary-reveal>
    <p className="eyebrow">{label}</p>
    <h2 id={id}>{title}</h2>
    {children && <p className="intro">{children}</p>}
  </header>
}

function Frame({ image, fallback, label }) {
  return image ? <Photo image={image} /> : <div className="documentary-placeholder"><span>{fallback || label}</span></div>
}

function PhotoViewer({ images, start, close }) {
  const [index, setIndex] = useState(start.index)
  const swipe = useRef(null)
  const heading = useRef(null)
  const photo = images[index]
  const move = delta => setIndex(value => (value + delta + images.length) % images.length)
  useEffect(() => { heading.current.focus({ preventScroll: true }) }, [])
  return <DetailDialog className="documentary-viewer" opener={start.opener} onClose={close} zoomTransition>
    <div className="documentary-viewer-content" onKeyDown={event => {
      if (images.length < 2 || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return
      event.preventDefault()
      move(event.key === 'ArrowLeft' ? -1 : 1)
    }}>
      <h2 id="detail-title" tabIndex={-1} ref={heading}>{photo.title || photo.alt || 'Photograph'}</h2>
      <div className="documentary-viewer-image" onPointerDown={event => {
        if (event.pointerType !== 'mouse') swipe.current = event.clientX
      }} onPointerCancel={() => { swipe.current = null }} onPointerUp={event => {
        const startX = swipe.current
        swipe.current = null
        if (startX !== null && images.length > 1 && Math.abs(event.clientX - startX) > 45) move(event.clientX < startX ? 1 : -1)
      }}>
        <Photo image={photo} eager />
      </div>
      <div className="documentary-viewer-caption">
        <p aria-live="polite">{photo.caption || photo.title || photo.alt}</p>
        {images.length > 1 && <div className="documentary-arrows">
          <button className="icon" type="button" aria-label="Previous photograph" onClick={() => move(-1)}><ArrowLeft size={17} /></button>
          <button className="icon" type="button" aria-label="Next photograph" onClick={() => move(1)}><ArrowRight size={17} /></button>
        </div>}
      </div>
    </div>
  </DetailDialog>
}

function FilmStrip({ viewport, sync, open }) {
  const rail = useRef(null)
  const drag = useRef(null)
  const dragged = useRef(false)
  const center = useRef(null)
  const frames = media.photography
  if (!frames.length) return null
  function seek(left, smooth = false) {
    const element = rail.current
    const position = Math.max(0, Math.min(element.scrollWidth - element.clientWidth, left))
    if (!sync.current?.(position)) element.scrollTo({ left: position, behavior: smooth && !reducedMotion() ? 'smooth' : 'instant' })
  }
  function stopDrag() {
    drag.current = null
    rail.current.removeAttribute('data-dragging')
  }
  return <section className="section wrap documentary-film" aria-labelledby="film-title">
    <DocumentaryHeading label="Photography" title={<>Life through <em>frames.</em></>} id="film-title">
      Finding beauty in ordinary moments and capturing memories through a different perspective.
    </DocumentaryHeading>
    <div className="documentary-film-viewport" ref={viewport}>
      <div className="documentary-film-rail" ref={rail} tabIndex={0} aria-label="Photography film strip" onScroll={() => {
        const element = rail.current
        const midpoint = element.scrollLeft + element.clientWidth / 2
        const nearest = Array.from(element.children).reduce((best, child) => {
          const distance = Math.abs(child.offsetLeft + child.offsetWidth / 2 - midpoint)
          return distance < best.distance ? { child, distance } : best
        }, { child: null, distance: Infinity }).child
        if (nearest !== center.current) {
          center.current?.removeAttribute('data-centered')
          nearest?.setAttribute('data-centered', '')
          center.current = nearest
        }
      }} onKeyDown={event => {
        if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return
        event.preventDefault()
        seek(rail.current.scrollLeft + rail.current.clientWidth * (event.key === 'ArrowLeft' ? -.62 : .62), true)
      }} onPointerDown={event => {
        dragged.current = false
        if (event.pointerType === 'mouse' && event.button === 0) {
          drag.current = { x: event.clientX, left: rail.current.scrollLeft }
        }
      }} onPointerMove={event => {
        if (!drag.current) return
        const delta = event.clientX - drag.current.x
        if (!dragged.current && Math.abs(delta) < 6) return
        if (!dragged.current) rail.current.setPointerCapture(event.pointerId)
        dragged.current = true
        rail.current.setAttribute('data-dragging', '')
        seek(drag.current.left - delta)
      }} onPointerUp={stopDrag} onPointerCancel={stopDrag} onLostPointerCapture={stopDrag} onPointerLeave={event => {
        if (!event.currentTarget.hasPointerCapture(event.pointerId)) stopDrag()
      }} onClickCapture={event => {
        if (dragged.current && event.detail !== 0) {
          event.preventDefault()
          event.stopPropagation()
        }
        dragged.current = false
      }}>
        {frames.map((image, index) => <figure className="documentary-film-frame" key={image.src}>
          <button type="button" aria-label={`Enlarge ${image.title || image.alt || 'photograph ' + (index + 1)}`} onClick={event => open(media.photography, index, event.currentTarget)}>
            <Frame image={image} />
          </button>
          <figcaption>{image.caption || image.title || image.alt}</figcaption>
        </figure>)}
      </div>
      {frames.length > 1 && <div className="documentary-arrows documentary-film-controls">
        <button className="icon" type="button" aria-label="Scroll photographs left" onClick={() => seek(rail.current.scrollLeft - rail.current.clientWidth * .62, true)}><ArrowLeft size={18} /></button>
        <button className="icon" type="button" aria-label="Scroll photographs right" onClick={() => seek(rail.current.scrollLeft + rail.current.clientWidth * .62, true)}><ArrowRight size={18} /></button>
      </div>}
    </div>
  </section>
}

function RandomFrames({ open }) {
  const [index, setIndex] = useState(0)
  const photos = media.photography.filter(photo => photo.category === "photography")
  const photo = photos[index]
  return <section className="section wrap documentary-random" aria-labelledby="random-frames-title">
    {photo && <figure className="documentary-random-print" data-documentary-reveal>
      <button type="button" key={photo.src} aria-label="Enlarge Random Frames preview" onClick={event => open(photos, index, event.currentTarget)}><Photo image={photo} /></button>
      <figcaption>{photo.caption || photo.title || photo.alt}</figcaption>
    </figure>}
    <div>
      <DocumentaryHeading label="Photography project" title={<>Random Frames <em>— A collection of ordinary moments.</em></>} id="random-frames-title">
        {randomFrames.description}
      </DocumentaryHeading>
      {photos.length > 1 && <div className="documentary-arrows">
        <button className="icon" type="button" aria-label="Previous Random Frames preview" onClick={() => setIndex((index + photos.length - 1) % photos.length)}><ArrowLeft size={17} /></button>
        <button className="icon" type="button" aria-label="Next Random Frames preview" onClick={() => setIndex((index + 1) % photos.length)}><ArrowRight size={17} /></button>
      </div>}
      {media.collectionUrl ? <a className="text-link" href={media.collectionUrl}>View Collection <ArrowUpRight size={16} aria-hidden="true" /></a>
        : <p className="eyebrow documentary-note">Collection not published</p>}
    </div>
  </section>
}

function VideoShelf({ clips, editing = false, photos = [], open }) {
  const [index, setIndex] = useState(0)
  const player = useRef(null)
  const clip = clips[index]
  const companion = clip && photos.length === 1 ? photos[0] : null
  if (!clip && !photos.length) return null
  function pauseOtherVideos() {
    for (const video of document.querySelectorAll('.documentary-video video')) {
      if (video !== player.current && !video.paused) video.pause()
    }
  }
  function seek(delta) {
    const video = player.current
    if (Number.isFinite(video.duration)) video.currentTime = Math.max(0, Math.min(video.duration, video.currentTime + delta))
  }
  return <section className={`section wrap documentary-video ${editing ? 'documentary-editor' : 'documentary-gaming'}`} aria-labelledby={editing ? 'edits-title' : 'gaming-title'}>
    <DocumentaryHeading label={editing ? 'Video editing' : 'Gaming'} title={editing ? <>Moments in <em>motion.</em></> : <>Beyond <em>reality.</em></>} id={editing ? 'edits-title' : 'gaming-title'}>
      {editing ? 'A look at the moments that come together in an edit.' : 'Sometimes the best stories are the ones we experience through games.'}
    </DocumentaryHeading>
    {clip && <div className={companion ? 'documentary-game-pair' : undefined} data-documentary-reveal>
      <figure>
        <div className="documentary-video-frame">
          <video key={clip.src} ref={player} src={clip.src} poster={clip.poster} onPlay={pauseOtherVideos} playsInline controls preload="none" aria-label={clip.title}>
            {clip.captions && <track kind="captions" src={clip.captions} srcLang="en" label="English" />}
          </video>
        </div>
        <figcaption className="documentary-clip-caption">
          <span>{clip.description || clip.title}</span>
          {editing && <div className="documentary-arrows">
            <button className="text-link" type="button" onClick={() => seek(-5)}>Back 5 seconds</button>
            <button className="text-link" type="button" onClick={() => seek(5)}>Forward 5 seconds</button>
          </div>}
        </figcaption>
      </figure>
      {companion && <figure className="documentary-game-photo">
        <button type="button" aria-label={`Enlarge ${companion.title}`} onClick={event => open(photos, 0, event.currentTarget)}>
          <Photo image={companion} />
        </button>
        <figcaption className="documentary-clip-caption">{companion.title}</figcaption>
      </figure>}
    </div>}
    {!companion && photos.length > 0 && <div className="documentary-film-viewport" data-documentary-reveal>
      <div className="documentary-film-rail" tabIndex={0} aria-label="Gaming photographs">
        {photos.map((photo, index) => <figure className="documentary-film-frame" key={photo.src}>
          <button type="button" aria-label={`Enlarge ${photo.title}`} onClick={event => open(photos, index, event.currentTarget)}>
            <Photo image={photo} />
          </button>
          <figcaption>{photo.title}</figcaption>
        </figure>)}
      </div>
    </div>}
    {clips.length > 1 && <ol className="documentary-clips" aria-label={editing ? 'Editing timeline' : 'Gameplay recordings'}>
      {clips.map((item, clipIndex) => <li key={item.src}>
        <button type="button" aria-pressed={index === clipIndex} onClick={() => setIndex(clipIndex)}>
          <Frame image={item.poster && { src: item.poster, alt: '' }} label={item.title} />
          <span>{item.title}</span>
        </button>
      </li>)}
    </ol>}
  </section>
}

function Bookshelf() {
  const [selected, setSelected] = useState(null)
  const books = media.books
  return <section className="section documentary-reading" aria-labelledby="reading-title"><div className="wrap">
    <DocumentaryHeading label="Reading" title={<>Between <em>the lines.</em></>} id="reading-title">
      Exploring new perspectives, ideas and stories through books.
    </DocumentaryHeading>
    {books.length ? <div className="documentary-shelf" data-documentary-reveal>
      {books.map(book => <button className="documentary-book" key={book.title + book.author} type="button" onClick={event => setSelected({ book, opener: event.currentTarget })}>
        {book.cover ? <Photo image={{ ...book.cover, alt: '' }} /> : <span aria-hidden="true">{book.title}</span>}
        <span className="sr-only">{book.title}{book.author ? ` by ${book.author}` : ''}</span>
      </button>)}
    </div> : <article className="documentary-journal-feature" data-documentary-reveal>
      <div>
        <h3>The Academic Journal</h3>
        <p>Six chapters on my engineering studies, cloud computing, and learning through building.</p>
      </div>
      <Link to="/#education" className="text-link">Read the journal <ArrowUpRight size={16} aria-hidden="true" /></Link>
    </article>}
    {selected && <DetailDialog className="documentary-book-dialog" opener={selected.opener} onClose={() => setSelected(null)} zoomTransition>
      {selected.book.cover && <Photo image={selected.book.cover} eager />}
      <h2 id="detail-title">{selected.book.title}</h2>
      {selected.book.author && <p className="eyebrow">{selected.book.author}</p>}
      {selected.book.description && <p>{selected.book.description}</p>}
    </DetailDialog>}
  </div></section>
}

function MemoryWall({ open }) {
  const drag = useRef(null)
  const moved = useRef(false)
  if (!media.memories.length) return null
  return <section className="section wrap documentary-memories" aria-labelledby="memories-title">
    <DocumentaryHeading label="Travel & everyday moments" title={<>Some moments <em>stay.</em></>} id="memories-title" />
    <div className="documentary-memory-wall" data-documentary-reveal>
      {media.memories.map((photo, index) =>
        <figure className="documentary-memory" key={photo.src}>
          <button type="button" aria-label={`Enlarge ${photo.title || photo.alt || 'memory ' + (index + 1)}`}
            onPointerDown={event => {
              moved.current = false
              if (!event.isPrimary || event.button !== 0) return
              const print = event.currentTarget.parentElement
              drag.current = { print, x: event.clientX, y: event.clientY,
                left: parseFloat(print.style.getPropertyValue('--drag-x')) || 0,
                top: parseFloat(print.style.getPropertyValue('--drag-y')) || 0 }
            }} onPointerMove={event => {
              const start = drag.current
              if (!start || start.print !== event.currentTarget.parentElement) return
              const dx = event.clientX - start.x
              const dy = event.clientY - start.y
              if (!moved.current && Math.hypot(dx, dy) < 7) return
              if (!moved.current) event.currentTarget.setPointerCapture(event.pointerId)
              moved.current = true
              const box = start.print.parentElement.getBoundingClientRect()
              start.print.style.setProperty('--drag-x', `${Math.max(-box.width / 3, Math.min(box.width / 3, start.left + dx))}px`)
              start.print.style.setProperty('--drag-y', `${Math.max(-box.height / 3, Math.min(box.height / 3, start.top + dy))}px`)
            }} onPointerUp={() => { drag.current = null }} onPointerCancel={() => { drag.current = null }}
            onLostPointerCapture={() => { drag.current = null }} onPointerLeave={event => {
              if (!event.currentTarget.hasPointerCapture(event.pointerId)) drag.current = null
            }} onClick={event => {
              if (!moved.current || event.detail === 0) open(media.memories, index, event.currentTarget)
            }}><Photo image={photo} /></button>
          <figcaption>{photo.caption || photo.title}</figcaption>
        </figure>)}
    </div>
  </section>
}

export default function BeyondTheCode() {
  const root = useRef(null)
  const film = useRef(null)
  const syncFilm = useRef(null)
  const exit = useRef(null)
  const [viewer, setViewer] = useState(null)
  const [theme, switchTheme] = useSiteTheme()
  const location = useLocation()
  const navigate = useNavigate()
  const heroPhoto = media.photography[0] || media.memories[0]
  const companion = media.photography[1] || media.memories.find(photo => photo !== heroPhoto)
  const decorativePhoto = { ...heroPhoto, alt: '' }

  useLayoutEffect(() => { root.current.focus({ preventScroll: true }) }, [])

  useEffect(() => {
    let cancelled = false
    let queries
    const previousTitle = document.title
    document.title = 'Beyond the Code | Prathamesh Nehete'
    Promise.all([import('gsap'), import('gsap/ScrollTrigger'), import('lenis')]).then(([{ gsap }, { ScrollTrigger }, { default: Lenis }]) => {
      if (cancelled) return
      gsap.registerPlugin(ScrollTrigger)
      const page = root.current
      const hero = page.querySelector('.documentary-hero')
      const picture = hero.querySelector('.documentary-camera')
      queries = gsap.matchMedia(page)
      queries.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.timeline({ defaults: { ease: 'power3.out' } })
          .from(hero.querySelector('.eyebrow'), { opacity: 0, duration: .4 })
          .from(hero.querySelectorAll('h1 span > span'), { yPercent: 110, duration: .76, stagger: .1 }, .12)
          .from(hero.querySelector('.intro'), { opacity: 0, y: 10, duration: .48 }, .48)

        if (picture) gsap.from(picture, { delay: .08, opacity: 0, clipPath: 'inset(6% 10% 12% 3%)', duration: .9, clearProps: 'clipPath,opacity' })
        if (picture) gsap.to(picture, { scale: .92, yPercent: 5, ease: 'none',
          scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: .45 } })
        page.querySelectorAll('[data-documentary-reveal]').forEach(element => {
          gsap.from(element, { opacity: 0, y: 16, duration: .55, clearProps: 'opacity,transform',
            scrollTrigger: { trigger: element, start: 'top 92%', once: true } })
        })
      })
      queries.add('(min-width: 900px) and (min-height: 650px) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
        const { lenis, dispose } = attachSmoothScroll(Lenis, gsap, ScrollTrigger)
        const depth = hero.querySelector('.documentary-parallax')
        const x = depth && gsap.quickTo(depth, 'x', { duration: .7, ease: 'power3.out' })
        const y = depth && gsap.quickTo(depth, 'y', { duration: .7, ease: 'power3.out' })
        const follow = event => {
          const box = hero.getBoundingClientRect()
          x?.(((event.clientX - box.left) / box.width - .5) * 20)
          y?.(((event.clientY - box.top) / box.height - .5) * 14)
        }
        const reset = () => { x?.(0); y?.(0) }
        hero.addEventListener('pointermove', follow)
        hero.addEventListener('pointerleave', reset)
        const rail = film.current?.querySelector('.documentary-film-rail')
        const distance = () => rail ? Math.max(0, rail.scrollWidth - rail.clientWidth) : 0
        const trigger = distance() > 0 && ScrollTrigger.create({
          trigger: film.current,
          start: 'center center',
          end: () => '+=' + Math.max(1, distance()),
          pin: true,
          onUpdate: self => { rail.scrollLeft = self.progress * distance() },
        })
        syncFilm.current = left => {
          if (!trigger?.isActive || !distance()) return false
          lenis.scrollTo(trigger.start + (trigger.end - trigger.start) * left / distance(), { immediate: true })
          return true
        }
        return () => {
          syncFilm.current = null
          hero.removeEventListener('pointermove', follow)
          hero.removeEventListener('pointerleave', reset)
          dispose()
        }
      })
    }).catch(() => {})
    return () => {
      cancelled = true
      document.title = previousTitle
      exit.current?.cancel()
      queries?.revert()
    }
  }, [])

  function returnToPortfolio(event) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return
    event.preventDefault()
    if (exit.current) return
    const leave = () => {
      if (location.state?.fromPortfolio) navigate(-1)
      else navigate('/', { state: { resetPortfolioScroll: true } })
    }
    if (reducedMotion() || !root.current.animate) { leave(); return }
    exit.current = root.current.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(8px)' }],
      { duration: 190, easing: 'ease-in', fill: 'forwards' })
    exit.current.finished.then(leave, () => {})
  }

  const open = (images, index, opener) => setViewer({ images, index, opener })
  return <main className="documentary" ref={root} tabIndex={-1} aria-labelledby="documentary-title">
    <div className="documentary-top wrap">
      <Link to="/" className="text-link" onClick={returnToPortfolio}><ArrowLeft size={17} aria-hidden="true" /> Back to Portfolio</Link>
      <button className="icon" type="button" aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'} onClick={switchTheme}>
        {theme === 'dark' ? <Sun size={19} aria-hidden="true" /> : <Moon size={19} aria-hidden="true" />}
      </button>
    </div>
    <section className="documentary-hero wrap" aria-labelledby="documentary-title">
      <div className="documentary-hero-copy">
        <p className="eyebrow">A different side of me</p>
        <h1 id="documentary-title"><span><span>Life beyond</span></span> <span><span><em>the screen.</em></span></span></h1>
        <p className="intro">A collection of moments, interests, experiences and everything that makes life more than just lines of code.</p>
      </div>
      {heroPhoto && <div className="documentary-camera">
        <figure className="documentary-parallax">
          {companion && <div className="documentary-secondary-print" aria-hidden="true"><Photo image={{ ...companion, alt: '' }} /></div>}
          <div className="documentary-primary-print">
            <LiquidDisplacement id="documentary-glass" />
            <OpticalRefraction active filter="documentary-glass-lens" lens={<Photo image={decorativePhoto} />}>
              <Photo image={heroPhoto} eager />
            </OpticalRefraction>
          </div>
          <MirrorReflection className="documentary-print-reflection"><Photo image={decorativePhoto} /></MirrorReflection>
        </figure>
      </div>}
    </section>
    <FilmStrip viewport={film} sync={syncFilm} open={open} />
    <RandomFrames open={open} />
    <VideoShelf clips={media.gameplay} photos={media.photography.filter(photo => photo.category === 'gaming')} open={open} />
    <Bookshelf />
    <VideoShelf clips={media.edits} editing />
    <MemoryWall open={open} />
    <section className="section wrap documentary-closing" aria-labelledby="documentary-ending" data-documentary-reveal>
      <h2 id="documentary-ending">There is always <em>more to the story.</em></h2>
      <p>Still exploring. Still learning. Still collecting moments.</p>
      <Link to="/" className="button" onClick={returnToPortfolio}><ArrowLeft size={17} aria-hidden="true" /> Back to Portfolio</Link>
    </section>
    {viewer && <PhotoViewer images={viewer.images} start={viewer} close={() => setViewer(null)} />}
  </main>
}
