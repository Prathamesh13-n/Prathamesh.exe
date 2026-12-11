import React, { lazy, Suspense, useLayoutEffect } from 'react'
import { BrowserRouter, Route, Routes, useLocation, useNavigationType } from 'react-router-dom'
import App from './App'
import { scrollToPosition } from './animation'
import { beyondReturnKey, portfolioScrollKey } from './UniverseLink'

const Explorer = lazy(() => import('./GitHubExplorer'))
const BeyondTheCode = lazy(() => import('./BeyondTheCode'))
function Portfolio() {
  const location = useLocation()
  const navigationType = useNavigationType()
  useLayoutEffect(() => {
    let position
    try {
      const saved = sessionStorage.getItem(portfolioScrollKey) ||
        (navigationType === 'POP' ? sessionStorage.getItem(beyondReturnKey(location.key)) : null)
      if (saved !== null) position = JSON.parse(saved)
      sessionStorage.removeItem(portfolioScrollKey)
    } catch {}
    if (!Number.isFinite(position?.y)) {
      if (location.state?.resetPortfolioScroll) scrollToPosition(0)
      else if (location.hash === '#education') document.getElementById('education')?.scrollIntoView({ behavior: 'instant' })
      return
    }
    let cancelled = false
    let frame
    function restore() {
      if (cancelled) return
      const section = position.id && document.getElementById(position.id)
      const target = section && Number.isFinite(position.top)
        ? scrollY + section.getBoundingClientRect().top - position.top : position.y
      if (Math.abs(scrollY - target) > 1) scrollToPosition(target)
    }
    function schedule() {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(restore)
    }
    const observer = new ResizeObserver(schedule)
    const page = document.getElementById('main')
    if (page) observer.observe(page)
    function stop() {
      cancelled = true
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('wheel', stop)
      window.removeEventListener('touchstart', stop)
      window.removeEventListener('keydown', stop)
    }
    const settle = setTimeout(stop, 800)
    window.addEventListener('wheel', stop, { passive:true })
    window.addEventListener('touchstart', stop, { passive:true })
    window.addEventListener('keydown', stop)
    restore()
    import('gsap/ScrollTrigger').then(({ScrollTrigger})=>{
      if (!cancelled) {
        ScrollTrigger.refresh()
        restore()
      }
    }).catch(()=>{})
    return () => { clearTimeout(settle); stop() }
  }, [location.hash, location.key, location.state, navigationType])
  return <App />
}

function UniverseRoute() {
  useLayoutEffect(() => { window.scrollTo({top:0,behavior:'instant'}) }, [])
  return <Suspense fallback={<main className="wrap section"><p role="status">Opening GitHub Universe…</p></main>}><Explorer /></Suspense>
}

function BeyondRoute() {
  useLayoutEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }) }, [])
  return <Suspense fallback={null}><BeyondTheCode /></Suspense>
}

export default function SiteRoutes() {
  useLayoutEffect(()=>{
    const previous = history.scrollRestoration
    history.scrollRestoration = 'manual'
    return ()=>{ history.scrollRestoration = previous }
  },[])
  return <BrowserRouter><Routes>
    <Route path="/github" element={<UniverseRoute />} />
    <Route path="/beyond-the-code" element={<BeyondRoute />} />
    <Route path="*" element={<Portfolio />} />
  </Routes></BrowserRouter>
}
