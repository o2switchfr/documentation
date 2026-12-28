#!/usr/bin/env node
/**
 * Serveur statique minimal pour le site généré (npm run generate), sans dépendance.
 *
 *   node scripts/perf/serve.mjs [port]   (4000 par défaut)
 *
 * Sert .output/public avec compression gzip, page/ -> page/index.html et 404.html, comme un hébergement statique.
 */
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import zlib from 'node:zlib'

const root = path.resolve(import.meta.dirname, '../../.output/public')
const port = Number(process.argv[2] ?? 4000)
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.woff2': 'font/woff2',
  '.wasm': 'application/wasm', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8', '.md': 'text/markdown; charset=utf-8'
}
const COMPRESSIBLE = new Set(['.html', '.js', '.css', '.json', '.svg', '.wasm', '.txt', '.md'])

function resolveFile(urlPath) {
  const clean = path.normalize(decodeURIComponent(urlPath.split('?')[0])).replace(/^(\.\.[/\\])+/, '')
  const candidate = path.join(root, clean)
  if (!candidate.startsWith(root)) return undefined
  if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) return candidate
  const index = path.join(candidate, 'index.html')
  return fs.existsSync(index) ? index : undefined
}

http.createServer((req, res) => {
  const file = resolveFile(req.url ?? '/')
  const status = file ? 200 : 404
  const target = file ?? path.join(root, '404.html')
  const ext = path.extname(target)
  const headers = { 'Content-Type': TYPES[ext] ?? 'application/octet-stream' }
  let body = fs.readFileSync(target)
  if (COMPRESSIBLE.has(ext) && /\bgzip\b/.test(req.headers['accept-encoding'] ?? '')) {
    body = zlib.gzipSync(body)
    headers['Content-Encoding'] = 'gzip'
  }
  res.writeHead(status, headers).end(body)
}).listen(port, () => console.log(`Site statique sur http://localhost:${port}`))
