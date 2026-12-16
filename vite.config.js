import { defineConfig, loadEnv } from 'vite'
import tailwind from '@tailwindcss/vite'
import { closeSync, existsSync, openSync, readSync, readdirSync } from 'node:fs'
import { relative, resolve, sep } from 'node:path'

function webpDimensions(file) {
  const header = Buffer.alloc(30)
  const descriptor = openSync(file, 'r')
  try {
    if (readSync(descriptor, header, 0, header.length, 0) < 30 ||
        header.toString('ascii', 0, 4) !== 'RIFF' || header.toString('ascii', 8, 12) !== 'WEBP') return
    const kind = header.toString('ascii', 12, 16)
    if (kind === 'VP8X') return { width: header.readUIntLE(24, 3) + 1, height: header.readUIntLE(27, 3) + 1 }
    if (kind === 'VP8L' && header[20] === 0x2f) {
      const bits = header.readUInt32LE(21)
      return { width: (bits & 0x3fff) + 1, height: ((bits >>> 14) & 0x3fff) + 1 }
    }
    if (kind === 'VP8 ' && header.readUIntLE(23, 3) === 0x2a019d) {
      return { width: header.readUInt16LE(26) & 0x3fff, height: header.readUInt16LE(28) & 0x3fff }
    }
  } finally {
    closeSync(descriptor)
  }
}

function beyondPhotoManifest() {
  const moduleId = '\0virtual:beyond-photos'
  const categories = ['photography', 'travel', 'gaming', 'memories']
  const imageFile = /\.(avif|webp|jpe?g|png)$/i
  let publicDir
  return {
    name: 'beyond-photo-manifest',
    configResolved(config) { publicDir = config.publicDir },
    configureServer(server) {
      const folder = resolve(publicDir, 'images/beyond')
      const update = file => {
        const [category, filename, ...nested] = relative(folder, file).split(sep)
        if (!categories.includes(category) || !imageFile.test(filename || '') || nested.length) return
        const manifest = server.moduleGraph.getModuleById(moduleId)
        if (manifest) server.moduleGraph.invalidateModule(manifest)
        server.ws.send({ type: 'full-reload' })
      }
      server.watcher.on('add', update).on('unlink', update)
    },
    resolveId(id) { if (id === 'virtual:beyond-photos') return moduleId },
    load(id) {
      if (id !== moduleId) return
      const photos = categories.flatMap(category => {
        const folder = resolve(publicDir, 'images/beyond', category)
        let entries
        try { entries = readdirSync(folder, { withFileTypes: true }) }
        catch (error) {
          if (error.code === 'ENOENT') return []
          throw error
        }
        return entries.filter(entry => entry.isFile() && imageFile.test(entry.name))
          .sort((a, b) => a.name.localeCompare(b.name, 'en', { numeric: true }))
          .map(({ name }) => {
            const title = name.replace(/\.[^.]+$/, '').replace(/^\d+[-_ ]+/, '').replace(/[-_]+/g, ' ').trim()
            const dimensions = /\.webp$/i.test(name) ? webpDimensions(resolve(folder, name)) : undefined
            return { category, src: `images/beyond/${category}/${encodeURIComponent(name)}`, title, alt: title, ...dimensions }
          })
      })
      return `export default ${JSON.stringify(photos)}`
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = { ...loadEnv(mode, process.cwd(), 'VITE_'), ...process.env }
  const site = env.VITE_SITE_URL ? new URL('/', env.VITE_SITE_URL).href : ''
  const image = site && env.VITE_SOCIAL_IMAGE ? new URL(env.VITE_SOCIAL_IMAGE, site).href : ''
  return {
    define: { __HERO_PORTRAIT_URL__: JSON.stringify(
      ['/images/hero-portrait-blazer.jpeg', '/images/hero-portrait-front.webp', '/images/hero-portrait.webp', '/images/hero-portrait.jpeg']
        .find(path => existsSync(resolve('public' + path))) || '',
    ) },
    plugins: [tailwind(), beyondPhotoManifest(), {
      name: 'portfolio-metadata',
      transformIndexHtml(html) {
        const tags = []
        if (site) tags.push(
          { tag: 'link', attrs: { rel: 'canonical', href: site } },
          { tag: 'meta', attrs: { property: 'og:url', content: site } },
        )
        if (image) {
          html = html.replace('name="twitter:card" content="summary"', 'name="twitter:card" content="summary_large_image"')
          tags.push(
            { tag: 'meta', attrs: { property: 'og:image', content: image } },
            { tag: 'meta', attrs: { name: 'twitter:image', content: image } },
          )
        }
        return { html, tags }
      },
      generateBundle() {
        this.emitFile({ type: 'asset', fileName: 'robots.txt', source: 'User-agent: *\nAllow: /\n' + (site ? 'Sitemap: ' + site + 'sitemap.xml\n' : '') })
        if (site) this.emitFile({
          type: 'asset', fileName: 'sitemap.xml',
          source: '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>' + site + '</loc></url></urlset>',
        })
      },
    }],
  }
})
