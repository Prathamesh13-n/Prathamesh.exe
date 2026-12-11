import { person } from './data'

const key = 'pn-universe-v1:'
const origin = 'https://api.github.com'
const minute = 60000
const pending = new Map()
const memory = new Map()
const userPath = '/users/' + encodeURIComponent(person.githubUser)
let cooldown = 0

function read(id) {
  if (memory.has(id)) return memory.get(id)
  try { return JSON.parse(localStorage.getItem(key + id)) } catch { return null }
}
function save(id, value) {
  const record = { value, time: Date.now() }
  memory.set(id, record)
  try { localStorage.setItem(key + id, JSON.stringify(record)) } catch {}
  return record
}
async function api(path, { refresh = false, ttl = 30 * minute } = {}) {
  const stored = read(path)
  if (!refresh && stored && Date.now() - stored.time < ttl) return stored.value
  if (pending.has(path)) return pending.get(path)
  const request = (async () => {
    const until = Math.max(cooldown, read('cooldown')?.value || 0)
    if (until > Date.now()) throw new Error('GitHub rate limit reached. Try again after ' + new Date(until).toLocaleTimeString() + '.')
    const response = await fetch(origin + path, { headers: { Accept: 'application/vnd.github+json' }, signal: AbortSignal.timeout(12000) })
    if (!response.ok) {
      const retryAfter = Number(response.headers.get('retry-after')) * 1000 || 0
      if (response.status === 429 || (response.status === 403 && (retryAfter || response.headers.get('x-ratelimit-remaining') === '0'))) {
        cooldown = Math.max(Date.now() + Math.max(minute, retryAfter), Number(response.headers.get('x-ratelimit-reset')) * 1000 || 0)
        save('cooldown', cooldown)
        throw new Error('GitHub rate limit reached. Try again after ' + new Date(cooldown).toLocaleTimeString() + '.')
      }
      throw new Error(response.status === 404 ? 'This public GitHub resource is unavailable.' : 'GitHub returned an error (' + response.status + ').')
    }
    return save(path, await response.json()).value
  })()
  pending.set(path, request)
  try { return await request } finally { pending.delete(path) }
}
let overviewRequest
export const cachedOverview = () => read('overview')?.value
export async function githubOverview(refresh = false) {
  const existing = read('overview')
  if (!refresh && existing && Date.now() - existing.time < 30 * minute) return existing.value
  if (overviewRequest) return overviewRequest
  overviewRequest = (async () => {
    const options = { refresh }
    const profile = await api(userPath, options)
    const repos = []
    const pages = Math.max(1, Math.ceil(profile.public_repos / 100))
    for (let page = 1; page <= pages; page++) {
      const result = await api(userPath + '/repos?type=owner&sort=updated&per_page=100&page=' + page, options)
      repos.push(...result.filter(repo => !repo.private))
      if (result.length < 100) break
    }
    return save('overview', { profile, repos, syncedAt: Date.now() }).value
  })()
  try { return await overviewRequest } finally { overviewRequest = null }
}

const repoPath = repo => '/repos/' + encodeURIComponent(repo.owner?.login || person.githubUser) + '/' + encodeURIComponent(repo.name)
const encodePath = path => path.split('/').map(encodeURIComponent).join('/')
const contentPath = (repo, path) => repoPath(repo) + '/contents' + (path ? '/' + encodePath(path) : '') + '?ref=' + encodeURIComponent(repo.default_branch)
export const manifestNames = /^(package\.json|requirements[^/]*\.txt|pyproject\.toml|.*\.tf)$/i

export async function readSource(repo, path) {
  const file = await api(contentPath(repo, path), { ttl: 45 * minute })
  if (file.encoding !== 'base64' || !file.content || file.size > 160000) return ''
  const bytes = Uint8Array.from(atob(file.content.replace(/\s/g, '')), character => character.charCodeAt(0))
  if (bytes.includes(0)) return ''
  return new TextDecoder().decode(bytes)
}

function manifestDependencies(path, text) {
  if (/package\.json$/i.test(path)) {
    const data = JSON.parse(text)
    return Object.keys({ ...data.dependencies, ...data.devDependencies, ...data.peerDependencies, ...data.optionalDependencies })
  }
  if (/requirements.*\.txt$/i.test(path)) {
    return text.split('\n').flatMap(line => line.trim().match(/^([a-z][\w.-]*)(?=\s*(?:\[|[<>=!~;#]|$))/i)?.[1] || [])
  }
  if (/pyproject\.toml$/i.test(path)) {
    const dependencies = text.match(/^dependencies\s*=\s*\[([\s\S]*?)^\s*\]/m)?.[1] || ''
    return [...dependencies.matchAll(/["']([a-z][\w.-]*)/gi)].map(match => match[1])
  }
  return [...text.matchAll(/^\s*source\s*=\s*"((?:hashicorp|integrations)\/[\w-]+)"/gm)].map(match => match[1])
}

export async function expandDirectory(repo, path = '') {
  const files = await api(contentPath(repo, path), { ttl: 45 * minute })
  if (!Array.isArray(files)) throw new Error('GitHub did not return a directory.')
  const entries = files.filter(file => ['dir', 'file'].includes(file.type))
  const manifests = entries.filter(file => file.type === 'file' && manifestNames.test(file.name) && file.size < 160000).slice(0, 4)
  const languages = path ? Promise.resolve(null) : api(repoPath(repo) + '/languages').catch(() => null)
  const results = await Promise.allSettled(manifests.map(async item => manifestDependencies(item.path, await readSource(repo, item.path))))
  return {
    entries: entries.slice(0, 45),
    total: entries.length,
    dependencies: [...new Set(results.flatMap(result => result.status === 'fulfilled' ? result.value : []))].slice(0, 32),
    languages: await languages,
  }
}
