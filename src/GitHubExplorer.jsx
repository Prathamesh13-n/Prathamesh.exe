import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowUpRight, Crosshair, Maximize, Minimize, Minus, Moon, PanelRightOpen, Pause, Play, Plus, RefreshCw, Scan, Sun } from 'lucide-react'
import { github } from './data'
import { useSiteTheme } from './themeTransition'
import { cachedOverview, expandDirectory, githubOverview, readSource } from './githubService'
import { buildGraph, directoryId } from './graphBuilder'
import RepositoryGraph from './RepositoryGraph'
import NodeInformationPanel from './NodeInformationPanel'
import './universe.css'

const reducedQuery = '(prefers-reduced-motion: reduce)'
const speeds = [.5,1,1.5,2]
const speedKey = 'pn-github-motion'
function readSpeed() {
  try { const value = Number(localStorage.getItem(speedKey)); return speeds.includes(value) ? value : 1 } catch { return 1 }
}

export default function GitHubExplorer() {
  const location = useLocation()
  const navigate = useNavigate()
  const [theme, toggleTheme] = useSiteTheme()
  const [data, setData] = useState(cachedOverview)
  const [status, setStatus] = useState('')
  const [refreshing, setRefreshing] = useState(false)
  const [directories, setDirectories] = useState(() => new Map())
  const [sources, setSources] = useState(() => new Map())
  const [pending, setPending] = useState(null)
  const [problem, setProblem] = useState(null)
  const [active, setActive] = useState('profile')
  const [collapsed, setCollapsed] = useState(() => innerWidth < 760)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All Nodes')
  const [speed, setSpeed] = useState(readSpeed)
  const [paused, setPaused] = useState(false)
  const [reduced, setReduced] = useState(() => matchMedia(reducedQuery).matches)
  const [fullscreen, setFullscreen] = useState(false)
  const root = useRef(null)
  const map = useRef(null)
  const mounted = useRef(false)
  const pendingKeys = useRef(new Set())
  const previous = useRef([])
  const graph = useMemo(() => buildGraph(data,directories,sources,previous.current),[data,directories,sources])
  const selected = graph.nodes.find(node=>node.id===active) || graph.nodes[0]

  const sync = useCallback(async (refresh = false) => {
    setRefreshing(true)
    setStatus('')
    try {
      const overview = await githubOverview(refresh)
      if (mounted.current) setData(overview)
    } catch (error) {
      if (mounted.current) setStatus(error.message)
    } finally {
      if (mounted.current) setRefreshing(false)
    }
  },[])

  useEffect(() => { previous.current = graph.nodes },[graph])
  useEffect(() => {
    mounted.current = true
    const title = document.title
    document.title = 'GitHub Universe — Explore My Code'
    const query = matchMedia(reducedQuery)
    const motionUpdate = () => setReduced(query.matches)
    const screenUpdate = () => setFullscreen(Boolean(document.fullscreenElement))
    query.addEventListener('change',motionUpdate)
    document.addEventListener('fullscreenchange',screenUpdate)
    sync()
    let entrance
    import('gsap').then(({gsap})=>{
      if (mounted.current && !query.matches) entrance = gsap.from(root.current,{opacity:.65,y:8,duration:.34,clearProps:'opacity,transform'})
    }).catch(()=>{})
    return () => {
      mounted.current = false
      entrance?.revert()
      document.title = title
      query.removeEventListener('change',motionUpdate)
      document.removeEventListener('fullscreenchange',screenUpdate)
      if (document.fullscreenElement === root.current) document.exitFullscreen?.().catch(()=>{})
    }
  },[sync])

  async function expand(repo,path) {
    const key = directoryId(repo,path)
    if (pendingKeys.current.has(key)) return
    if (directories.size >= 9) {setProblem({ key, text:'Collapse a directory before opening another.' });return}
    pendingKeys.current.add(key)
    setPending(key)
    setProblem(null)
    try {
      const value = await expandDirectory(repo,path)
      if (mounted.current) setDirectories(current=> new Map(current).set(key,{...value, repo,path}))
    } catch (error) {
      if (mounted.current) setProblem({key,text:error.message})
    } finally {
      pendingKeys.current.delete(key)
      if (mounted.current) setPending(current=>current===key?null:current)
    }
  }

  function collapse(repo,path) {
    setDirectories(current=>new Map([...current].filter(([,entry])=>
      entry.repo.id !== repo.id || (path && entry.path !== path && !entry.path.startsWith(path + '/')))))
  }
  function select(id) {
    const node = graph.nodes.find(value=>value.id===id)
    if (!node) return
    setActive(id)
    setCollapsed(false)
    map.current?.focus(id)
    if (node.type === 'Repository' || node.type === 'Folder') {
      const path = node.path || ''
      if (!directories.has(directoryId(node.repo,path))) expand(node.repo,path)
    }
  }
  async function source(node) {
    setPending(node.id)
    setProblem(null)
    try {
      const content = await readSource(node.repo,node.path)
      if (mounted.current) setSources(current=>new Map(current).set(node.id,content))
    } catch (error) {
      if (mounted.current) setProblem({key:node.id,text:error.message})
    } finally {
      if (mounted.current) setPending(current=>current===node.id?null:current)
    }
  }
  function changeSpeed(value) {
    setSpeed(value)
    try { localStorage.setItem(speedKey,String(value)) } catch {}
  }
  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await root.current?.requestFullscreen()
    } catch { setStatus('Full-screen mode is unavailable in this browser.') }
  }

  const detailsKey = selected.type === 'Repository' ? directoryId(selected.repo,'') : selected.id
  return <main ref={root} className="github-universe">
    <header className="universe-topbar">
      <Link to="/" className="universe-brand" aria-label="Portfolio home">PN<span>.</span></Link>
      <div className="universe-heading"><h1>GitHub Universe</h1><p>Explore My Code</p></div>
      <div className="universe-header-actions">
        {location.state?.fromPortfolio ?
          <button type="button" className="universe-button" onClick={()=>navigate(-1)}><ArrowLeft size={17} aria-hidden="true" />Back to Portfolio</button> :
          <Link to="/" className="universe-button"><ArrowLeft size={17} aria-hidden="true" />Back to Portfolio</Link>}
        <a href={github} className="universe-button universe-profile-link" target="_blank" rel="noreferrer">View GitHub Profile <ArrowUpRight size={16} aria-hidden="true" /></a>
        <button type="button" className="universe-icon" aria-label={theme==='dark'?'Switch to light theme':'Switch to dark theme'} onClick={toggleTheme}>{theme==='dark'?<Sun size={17}/>:<Moon size={17}/>}</button>
        <button type="button" className="universe-icon" aria-label={fullscreen?'Exit full screen':'Enter full screen'} onClick={toggleFullscreen}>{fullscreen?<Minimize size={17}/>:<Maximize size={17}/>}</button>
      </div>
    </header>
    <div className={'universe-workspace' + (collapsed ? ' inspector-collapsed' : '')}>
      <div className="universe-graph-region">
        <div className="universe-graph-header"><div><span className="universe-kicker">PUBLIC REPOSITORY NETWORK</span><p>@{selected.profile?.login || data?.profile?.login || graph.nodes[0].label}</p></div>
          <button type="button" className="universe-icon" aria-label="Refresh GitHub data" disabled={refreshing} onClick={()=>sync(true)}><RefreshCw size={17} aria-hidden="true"/></button>
          {collapsed && <button type="button" className="universe-button" aria-controls="universe-inspector" aria-expanded={false} onClick={()=>setCollapsed(false)}><PanelRightOpen size={17} aria-hidden="true"/>Explorer</button>}
        </div>
        {(refreshing || status) && <p className="universe-status" role="status">{refreshing ? 'Fetching public GitHub data…' : status + (data ? ' Showing the last successful sync.' : ' You can retry or open the GitHub profile.')}</p>}
        <RepositoryGraph ref={map} graph={graph} active={selected.id} filter={filter} speed={speed} paused={paused} reduced={reduced} theme={theme} onSelect={select}/>
        <div className="universe-graph-controls" role="group" aria-label="Graph camera">
          <button type="button" className="universe-icon" aria-label="Zoom in" onClick={()=>map.current?.zoom(1.35)}><Plus size={17}/></button>
          <button type="button" className="universe-icon" aria-label="Zoom out" onClick={()=>map.current?.zoom(1/1.35)}><Minus size={17}/></button>
          <button type="button" className="universe-icon" aria-label="Fit graph" onClick={()=>map.current?.fit()}><Scan size={17}/></button>
          <button type="button" className="universe-icon" aria-label="Focus selected node" onClick={()=>map.current?.focus(selected.id)}><Crosshair size={17}/></button>
          <button type="button" className="universe-button" onClick={()=>map.current?.reset()}>Reset view</button>
        </div>
        <div className="universe-motion" role="group" aria-label="Graph motion">
          <span className="universe-kicker">MOTION</span>
          {speeds.map(value=><button key={value} type="button" className="universe-button" aria-pressed={speed===value} disabled={reduced} onClick={()=>changeSpeed(value)}>{value}×</button>)}
          <button type="button" className="universe-button" disabled={reduced} onClick={()=>setPaused(value=>!value)}>{paused?<Play size={14}/>:<Pause size={14}/>} {paused?'Resume':'Pause'}</button>
          {reduced && <small>Reduced motion</small>}
        </div>
      </div>
      <div className="universe-inspector-slot">
        <NodeInformationPanel graph={graph} node={selected} search={search} setSearch={setSearch} filter={filter} setFilter={setFilter} theme={theme}
          onSelect={select} collapsed={collapsed} toggle={()=>setCollapsed(true)} directories={directories} loading={pending===detailsKey}
          problem={problem?.key===detailsKey?problem.text:null} onExpand={expand} onCollapse={collapse} source={sources.get(selected.id)} onSource={source} syncedAt={data?.syncedAt}/>
      </div>
    </div>
  </main>
}
