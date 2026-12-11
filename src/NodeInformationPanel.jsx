import React from 'react'
import { ArrowUpRight, PanelRightClose } from 'lucide-react'
import { endpoints, hues, lightHues, repoId } from './graphBuilder'

const dateFormat = new Intl.DateTimeFormat('en',{dateStyle:'medium',timeZone:'UTC'})
const date = value => value ? dateFormat.format(new Date(value)) : undefined
const bytes = value => Number.isFinite(value) ? value < 1024 ? value + ' B' : (value/1024).toFixed(1) + ' KB' : undefined

function PublicLink({ url, children }) {
  return url ? <a className="universe-link" href={url} target="_blank" rel="noreferrer">{children}<ArrowUpRight size={15} aria-hidden="true" /></a> : null
}
function NodeFields({ node, linked }) {
  const repo = node.repo
  const profile = node.profile
  const languages = linked.filter(item => item.node.type === 'Language').map(item => item.node.label)
  const technologies = linked.filter(item => ['Technology','Dependency'].includes(item.node.type)).map(item => item.node.label)
  const rows = node.type === 'Repository' ? [
    ['Primary language',repo.language],['Languages',languages.join(', ')],['Technologies',technologies.join(', ')],
    ['Created',date(repo.created_at)],['Updated',date(repo.updated_at)],['Stars',repo.stargazers_count],['Forks',repo.forks_count],
    ['Visibility',repo.visibility || 'public'],['Default branch',repo.default_branch],['Topics',repo.topics?.join(', ')],
  ] : node.type === 'Profile' ? [['Username',node.label],['Public repositories',profile?.public_repos],['Location',profile?.location]] :
    node.type === 'File' || node.type === 'Folder' ? [['Repository',repo.name],['Path',node.path],['Language',node.language],['Size',node.type === 'File' ? bytes(node.size) : undefined]] :
    [['Category',node.group],['Repository',repo?.name]]
  return rows.some(([,value])=>value !== undefined && value !== null && value !== '') ?
    <dl className="universe-fields">{rows.map(([label,value])=>value !== undefined && value !== null && value !== '' ?
      <div key={label}><dt>{label}</dt><dd>{value}</dd></div> : null)}</dl> : null
}

export default function NodeInformationPanel({ graph, node, search, setSearch, filter, setFilter, onSelect, collapsed, toggle, theme,
  directories, loading, problem, onExpand, onCollapse, source, onSource, syncedAt }) {
  const byId = new Map(graph.nodes.map(item=>[item.id,item]))
  const linked = graph.links.flatMap(link=>{
    const [from,to] = endpoints(link)
    const other = from === node.id ? to : to === node.id ? from : null
    const match = byId.get(other)
    return match ? [{ node: match, relation: link.relation, id:link.id }] : []
  })
  const results = search.trim() ? graph.nodes.filter(item =>
    (item.label + ' ' + item.type + ' ' + (item.path || '') + ' ' + (item.repo?.name || '')).toLowerCase().includes(search.trim().toLowerCase())).slice(0,25) : []
  const groups = ['All Nodes','Repositories','Languages','Technologies','Folders','Source Files','Web Development', ...new Set(graph.nodes.flatMap(item=>[item.group,...(item.groups || [])]).filter(group=>['Frontend','Backend','Database','Cloud Engineering','DevOps','Data & AI','Projects'].includes(group)))]
  const expansion = node.repo && (node.type === 'Repository' || node.type === 'Folder')
  const path = node.type === 'Folder' ? node.path : ''
  const directory = expansion ? directories.get(repoId(node.repo) + ':' + path) : undefined

  const palette = theme === 'dark' ? hues : lightHues
  return <aside className="universe-inspector" id="universe-inspector" aria-label="Graph information" inert={collapsed || undefined} aria-hidden={collapsed || undefined}>
    <div className="universe-panel-top"><h2>Explorer</h2><button type="button" className="universe-icon" onClick={toggle} aria-label="Collapse information panel"><PanelRightClose size={18} aria-hidden="true" /></button></div>
    <label className="universe-search"><span className="sr-only">Search nodes</span><input type="search" placeholder="Search nodes..." value={search} onChange={event=>setSearch(event.target.value)}
      onKeyDown={event=>{ if (event.key === 'Enter' && results.length) { event.preventDefault(); onSelect(results[0].id); setSearch('') } }} /></label>
    {search.trim() && <div className="universe-search-results" aria-label="Search results">
      {results.length ? results.map(item=><button key={item.id} type="button" onClick={()=>{onSelect(item.id);setSearch('')}}>{item.label}<small>{item.type}</small></button>) : <p>No loaded nodes match.</p>}
    </div>}
    <div className="universe-selected">
      <p className="universe-kicker">{node.type}</p>
      <h3>{node.label}</h3>
      {(node.project?.description || (node.type === 'Repository' && node.repo.description) || node.profile?.bio) &&
        <p>{node.project?.description || node.repo?.description || node.profile?.bio}</p>}
      <NodeFields node={node} linked={linked} />
      <div className="universe-node-actions">
        <PublicLink url={node.url}>{({Profile:'View GitHub Profile', Repository:'View Repository', Folder:'View Folder on GitHub', File:'View Source Code', Project:'View Repository'})[node.type]}</PublicLink>
        {expansion && <button type="button" className="universe-button" disabled={loading} onClick={()=>directory ? onCollapse(node.repo,path) : onExpand(node.repo,path)}>{directory ? 'Collapse directory' : 'Explore directory'}</button>}
        {node.type === 'File' && <button type="button" className="universe-button" disabled={loading} onClick={()=>onSource(node)}>{source !== undefined ? 'Reload source preview' : 'Preview source'}</button>}
      </div>
      {loading && <p role="status">Fetching GitHub data…</p>}
      {problem && <p role="status">{problem}</p>}
      {directory && directory.total > directory.entries.length && <p>Showing {directory.entries.length} of {directory.total} directory entries.</p>}
      {source !== undefined && (source ? <pre tabIndex={0} className="universe-source">{source.slice(0,14000)}{source.length > 14000 ? '\n…' : ''}</pre> : <p>GitHub has no small plain-text preview for this file.</p>)}
    </div>
    {linked.length > 0 && <details className="universe-details"><summary>Connected nodes ({linked.length})</summary>
      <ul>{linked.slice(0,60).map(item=><li key={item.id}><button type="button" onClick={()=>onSelect(item.node.id)}>{item.node.label}<small>{item.relation}</small></button></li>)}</ul>
    </details>}
    <fieldset className="universe-filters"><legend>Communities</legend>
      {groups.map(group=><button key={group} type="button" aria-pressed={filter === group} onClick={()=>setFilter(group)}>
        <span style={{background:palette[group === 'Source Files' ? 'Files' : group] || palette.Profile}} aria-hidden="true" />{group}
      </button>)}
    </fieldset>
    <details className="universe-details"><summary>Browse public repositories</summary>
      <ul>{graph.nodes.filter(item=>item.type==='Repository').map(item=><li key={item.id}><button type="button" onClick={()=>onSelect(item.id)}>{item.label}<small>{item.repo.language}</small></button></li>)}</ul>
    </details>
    <p className="universe-sync">{graph.nodes.length} graph nodes · {graph.links.length} connections
      {syncedAt && <><br />Last synced <time dateTime={new Date(syncedAt).toISOString()}>{new Date(syncedAt).toLocaleString()}</time></>}
    </p>
  </aside>
}
