import { flushSync } from 'react-dom'
import { useEffect, useState } from 'react'

export function useSiteTheme() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'))
  useEffect(() => {
    const query = matchMedia('(prefers-color-scheme: dark)')
    const sync = () => { if (!document.documentElement.dataset.theme) setTheme(query.matches ? 'dark' : 'light') }
    query.addEventListener('change', sync)
    return () => query.removeEventListener('change', sync)
  }, [])
  return [theme, event => {
    const next = theme === 'dark' ? 'light' : 'dark'
    revealTheme(event.currentTarget, () => {
      document.documentElement.dataset.theme = next
      setTheme(next)
      try { localStorage.setItem('pn-theme', next) } catch {}
    })
  }]
}

export function revealTheme(origin, update) {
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
    if (root.classList.contains('theme-revealing')) return
    setOrigin(root)
    root.classList.add('theme-revealing')
    const transition = document.startViewTransition(() => flushSync(update))
    transition.finished.finally(() => {
      root.classList.remove('theme-revealing')
      for (const property of ['--theme-x', '--theme-y', '--theme-range']) root.style.removeProperty(property)
    }).catch(() => {})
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
