import React, { useEffect, useRef, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { github, person } from './data'
import { cachedOverview, githubOverview } from './githubService'
import { UniverseLink } from './UniverseLink'
import { Heading } from './ui'
import './github-preview.css'

const points = [[246,36],[392,85],[340,204],[232,228],[125,57],[92,174]]
export default function GitHub() {
  const section = useRef(null)
  const [data,setData] = useState(cachedOverview)
  useEffect(()=>{
    const element = section.current
    let alive = true
    const observer = new IntersectionObserver(([entry])=>{
      if (!entry.isIntersecting) return
      observer.disconnect()
      githubOverview().then(value=>{ if(alive) setData(value) }).catch(()=>{})
    },{rootMargin:'240px'})
    const visibility = new IntersectionObserver(([entry]) => {
      element.toggleAttribute('data-network-visible', entry.isIntersecting)
    })
    observer.observe(element)
    visibility.observe(element)
    return () => {
      alive = false
      observer.disconnect()
      visibility.disconnect()
    }
  },[])
  const repos = (data?.repos || []).slice(0,points.length)
  return <section className="section wrap github-preview" id="github" ref={section}>
    <Heading label="07 / OPEN SOURCE & DEVELOPMENT" title="Beyond the commits.">
      Explore the interconnected world of my projects, technologies and development journey through an interactive GitHub universe.
    </Heading>
    <div className="github-preview-content">
      <p className="eyebrow">@{person.githubUser}{data?.profile && ' · ' + data.profile.public_repos + ' public repositories'}</p>
      <div className="actions">
        <UniverseLink className="button primary">Explore My GitHub Universe <ArrowUpRight size={17} aria-hidden="true"/></UniverseLink>
        <a className="text-link" href={github}>GitHub profile</a>
      </div>
    </div>
    {repos.length>0 && <svg className="github-preview-network" viewBox="0 0 480 265" aria-hidden="true">
      {repos.map((repo,index)=><line key={repo.id} x1="242" y1="133" x2={points[index][0]} y2={points[index][1]}/>)}
      {repos.map((repo,index)=><g key={repo.id} style={{animationDelay:(index*.35)+'s'}}><circle cx={points[index][0]} cy={points[index][1]} r="5"/><text x={points[index][0]} y={points[index][1]+21}>{repo.name.length>23?repo.name.slice(0,21)+'…':repo.name}</text></g>)}
      <circle cx="242" cy="133" r="9"/><text x="242" y="157">{person.githubUser}</text>
    </svg>}
  </section>
}
