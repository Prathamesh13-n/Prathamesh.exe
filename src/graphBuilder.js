import { github, person, projects } from './data'

const tech = {
  react: ['React', 'Frontend'], 'react-dom': ['React', 'Frontend'], vite: ['Vite','Frontend'], tailwindcss:['Tailwind CSS','Frontend'],
  django: ['Django','Backend'], fastapi:['FastAPI','Backend'], flask:['Flask','Backend'], express:['Express','Backend'],
  sqlalchemy:['SQLAlchemy','Database'], psycopg2:['PostgreSQL','Database'], 'psycopg2-binary':['PostgreSQL','Database'],
  docker:['Docker','DevOps'], kubernetes:['Kubernetes','DevOps'], terraform:['Terraform','Cloud Engineering'],
  'hashicorp/aws':['AWS','Cloud Engineering'], boto3:['AWS','Cloud Engineering'], aws:['AWS','Cloud Engineering'],
  numpy:['NumPy','Data & AI'], pandas:['pandas','Data & AI'], 'scikit-learn':['scikit-learn','Data & AI'],
}
const extensionLanguage = { js:'JavaScript', jsx:'JavaScript', mjs:'JavaScript', ts:'TypeScript', tsx:'TypeScript', py:'Python', html:'HTML', css:'CSS', tf:'HCL', hcl:'HCL', sql:'SQL', java:'Java', go:'Go', rs:'Rust', md:'Markdown', json:'JSON', yml:'YAML', yaml:'YAML' }
export const hues = { Profile:'#d1b58a', Repositories:'#8298bf', Projects:'#c695a5', Languages:'#65b6b4', Frontend:'#d2ad60', Backend:'#8cb483', Database:'#ad94cf', 'Cloud Engineering':'#68a7d1', DevOps:'#ca8c69', 'Data & AI':'#c58ab7', Folders:'#a6a6b6', Files:'#8da9ae', Dependencies:'#b5a9a0' }
export const lightHues = { Profile:'#866640', Repositories:'#4f6897', Projects:'#975f73', Languages:'#3d8581', Frontend:'#946517', Backend:'#547e4b', Database:'#786294', 'Cloud Engineering':'#3677a4', DevOps:'#a16a4a', 'Data & AI':'#8f5982', Folders:'#737283', Files:'#527d86', Dependencies:'#837168' }
const slug = label => label.toLowerCase()
const identify = label => Object.hasOwn(tech,slug(label)) ? tech[slug(label)] : undefined
export const repoId = repo => 'repo:' + repo.id
export const fileId = (repo,path) => repoId(repo) + ':' + path
export const directoryId = (repo,path) => fileId(repo,path)
export const pathLabel = path => path.split('/').at(-1)
const asId = value => typeof value === 'object' ? value.id : value
export const endpoints = link => [asId(link.source), asId(link.target)]

export function buildGraph(data, directories, sources, previous = []) {
  const nodes = new Map()
  const links = new Map()
  const old = new Map(previous.map(node => [node.id, node]))
  function add(node) {
    if (!nodes.has(node.id)) {
      const prev = old.get(node.id)
      nodes.set(node.id, prev ? { ...node, x:prev.x, y:prev.y, vx:prev.vx, vy:prev.vy } : node)
    }
  }
  function connect(source, target, relation) {
    if (source === target) return
    const id = source + '|' + target + '|' + relation
    links.set(id, { id, source, target, relation })
  }
  add({ id:'profile', label:person.githubUser, type:'Profile', group:'Profile', url:github, profile:data?.profile })
  function language(value, id) {
    const key = 'language:' + slug(value)
    add({ id:key, label:value, type:'Language', group:'Languages' })
    connect(id, key, 'Uses language')
  }
  function technology(value, id, relation) {
    const known = identify(value)
    if (!known && relation === 'Repository topic') return
    const label = known?.[0] || value
    const key = 'tech:' + slug(label)
    add({ id:key, label, type:known ? 'Technology' : 'Dependency', group:known?.[1] || 'Dependencies' })
    connect(id, key, relation)
  }

  for (const repo of data?.repos || []) {
    const id = repoId(repo)
    const root = directories.get(directoryId(repo,''))
    const inputs = [...(repo.topics || []), ...[...directories.values()].filter(entry => entry.repo.id === repo.id).flatMap(entry => entry.dependencies)]
    const groups = [...new Set(inputs.map(value => identify(value)?.[1]).filter(Boolean))]
    if (/^(HTML|CSS|JavaScript|TypeScript)$/i.test(repo.language || '') && !groups.includes('Frontend')) groups.push('Frontend')
    if (/^HCL$/i.test(repo.language || '') && !groups.includes('Cloud Engineering')) groups.push('Cloud Engineering')
    add({ id, label:repo.name, type:'Repository', group:groups[0] || 'Repositories', groups, repo, url:repo.html_url })
    connect('profile', id, 'Owns repository')
    const featured = projects.find(project => slug(project.repository || '').replace(/\/$/, '') === slug(repo.html_url || '').replace(/\/$/, ''))
    if (featured) {
      const projectId = 'project:' + featured.id
      add({ id:projectId, label:featured.name, type:'Project', group:'Projects', project:featured, repo, url:repo.html_url })
      connect(id, projectId, 'Portfolio project')
    }
    for (const name of Object.keys(root?.languages || {})) language(name,id)
    if (repo.language) language(repo.language,id)
    for (const topic of repo.topics || []) technology(topic,id,'Repository topic')
  }

  for (const dir of directories.values()) {
    const parent = dir.path ? fileId(dir.repo,dir.path) : repoId(dir.repo)
    if (!nodes.has(parent)) continue
    for (const file of dir.entries) {
      const id = fileId(dir.repo,file.path)
      const type = file.type === 'dir' ? 'Folder' : 'File'
      add({ id, type, group:type === 'Folder' ? 'Folders' : 'Files', label:file.name, repo:dir.repo, path:file.path,
        language:extensionLanguage[file.name.split('.').at(-1)], size:file.size, url:file.html_url })
      connect(parent,id,'Contains')
    }
    for (const dependency of dir.dependencies) technology(dependency,repoId(dir.repo),'Declares dependency')
  }

  for (const [id, source] of sources) {
    const file = nodes.get(id)
    if (!file || !['JavaScript','TypeScript'].includes(file.language)) continue
    const statements = source.replace(/\/\*[\s\S]*?\*\//g, '')
    const matches = statements.matchAll(/^\s*(?:(?:import|export)\s+(?:[^;\n]*?\bfrom\s*)?|(?:const|let|var)\s+[^=;\n]+=\s*require\(\s*)['"]([^'"]+)['"]/gm)
    for (const [, specifier] of matches) {
      if (!specifier.startsWith('.')) continue
      let path
      try {
        const url = new URL(specifier, 'https://local.invalid/' + file.path.split('/').map(encodeURIComponent).join('/'))
        path = decodeURIComponent(url.pathname.slice(1))
      } catch { continue }
      const candidates = [path,...['js','jsx','mjs','ts','tsx','json'].flatMap(extension => [path + '.' + extension, path + '/index.' + extension])]
        .map(name => fileId(file.repo,name)).filter(name => nodes.get(name)?.type === 'File')
      if (candidates.length === 1) connect(id,candidates[0],'Imports')
    }
  }
  return { nodes:[...nodes.values()], links:[...links.values()] }
}
