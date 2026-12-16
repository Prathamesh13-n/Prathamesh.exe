import { flushSync } from 'react-dom'
import { useEffect, useRef, useState } from 'react'

let activeReveal

export function useSiteTheme() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'))
  const requestedTheme = useRef(theme)
  useEffect(() => {
    const query = matchMedia('(prefers-color-scheme: dark)')
    const sync = () => {
      if (document.documentElement.dataset.theme) return
      requestedTheme.current = query.matches ? 'dark' : 'light'
      setTheme(requestedTheme.current)
    }
    query.addEventListener('change', sync)
    return () => query.removeEventListener('change', sync)
  }, [])
  return [theme, event => {
    const next = requestedTheme.current === 'dark' ? 'light' : 'dark'
    requestedTheme.current = next
    revealTheme(event.currentTarget, () => {
      document.documentElement.dataset.theme = next
      setTheme(next)
      try { localStorage.setItem('pn-theme', next) } catch {}
    })
  }]
}

export function revealTheme(origin, update) {
  if (activeReveal) {
    activeReveal.cancel()
    update()
    return
  }
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    update()
    return
  }
  const root = document.documentElement
  const box = origin.getBoundingClientRect()
  const x = box.left + box.width / 2
  const y = box.top + box.height / 2
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 30
  const setOrigin = node => {
    node.style.setProperty('--theme-x', x + 'px')
    node.style.setProperty('--theme-y', y + 'px')
    node.style.setProperty('--theme-range', radius + 'px')
  }
  if (typeof document.startViewTransition === 'function') {
    setOrigin(root)
    root.classList.add('theme-revealing')
    let transition
    let applied = false
    const apply = () => {
      if (applied || activeReveal !== reveal) return
      applied = true
      update()
    }
    const clear = () => {
      if (activeReveal !== reveal) return
      activeReveal = undefined
      root.classList.remove('theme-revealing')
      for (const property of ['--theme-x', '--theme-y', '--theme-range']) root.style.removeProperty(property)
    }
    const reveal = {
      cancel() {
        clear()
        transition?.skipTransition()
      },
    }
    const finish = () => {
      apply()
      clear()
    }
    activeReveal = reveal
    try {
      transition = document.startViewTransition(() => flushSync(apply))
      transition.finished.then(finish, finish)
    } catch {
      finish()
    }
    return
  }
  update()
  document.querySelector('.theme-wash')?.remove()
  const wash = document.createElement('div')
  wash.className = 'theme-wash'
  wash.setAttribute('aria-hidden', 'true')
  setOrigin(wash)
  document.body.append(wash)
  wash.addEventListener('animationend', () => wash.remove(), { once: true })
  setTimeout(() => wash.remove(), 680)
}
