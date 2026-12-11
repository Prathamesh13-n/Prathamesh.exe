import React from 'react'
import { Link } from 'react-router-dom'

export const portfolioScrollKey = 'pn-portfolio-return'
export const beyondReturnKey = key => `pn-beyond-return-${key}`

export function savePortfolioScroll(key) {
  const section = [...document.querySelectorAll('main > section[id]')].reverse().find(element => element.getBoundingClientRect().top <= 110)
  try {
    sessionStorage.setItem(key, JSON.stringify({
      y: scrollY, id: section?.id, top: section?.getBoundingClientRect().top,
    }))
  } catch {}
}

export function UniverseLink({ children, className }) {
  return <Link to="/github" state={{ fromPortfolio:true }} className={className} onClick={event=>{
    if(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    savePortfolioScroll(portfolioScrollKey)
  }}>{children}</Link>
}
