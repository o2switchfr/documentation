#!/usr/bin/env node
/**
 * Mesure des performances du site statique.
 *
 *   npm run generate && npm run preview   (dans un autre terminal, port 3000 par défaut)
 *   node scripts/perf/measure.mjs [url de base] [chemin du navigateur]
 *
 * Affiche le poids du build par catégorie, puis, pour quelques pages ouvertes dans un navigateur Chromium headless
 * (protocole DevTools, sans dépendance) : octets transférés, LCP, CLS, et chargement éventuel de sqlite3.wasm
 * lors d'une navigation interne.
 */
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '../..')
const base = process.argv[2] ?? 'http://localhost:3000'
const browser = process.argv[3] ?? '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser'
const PAGES = ['/', '/cpanel/bases-de-donnees/mysql-distant/', '/guides/wordpress/comment-installer-wordpress/', '/questions/serveurs-dns-o2swich/']

function sizeOf(dir, filter = () => true) {
  if (!fs.existsSync(dir)) return 0
  return fs.readdirSync(dir, { withFileTypes: true }).reduce((sum, entry) => {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) return sum + sizeOf(full, filter)
    return filter(full) ? sum + fs.statSync(full).size : sum
  }, 0)
}

const mb = bytes => `${(bytes / 1024 / 1024).toFixed(1)} Mo`
const kb = bytes => `${Math.round(bytes / 1024)} Ko`

const out = path.join(root, '.output/public')
console.log('Build statique :')
console.log(`  total            ${mb(sizeOf(out))}`)
console.log(`  images (_ipx)    ${mb(sizeOf(path.join(out, '_ipx')))}`)
console.log(`  images sources   ${mb(sizeOf(path.join(out, 'img')))}`)
console.log(`  JS/CSS (_nuxt)   ${mb(sizeOf(path.join(out, '_nuxt')))}`)
console.log(`  HTML             ${mb(sizeOf(out, file => file.endsWith('.html')))}`)
console.log(`  index recherche  ${kb(sizeOf(out, file => file.endsWith('search-index.json')))}`)
console.log(`  polices          ${kb(sizeOf(path.join(out, 'fonts')))}`)

const port = 9340
const profile = path.join(process.env.TMPDIR ?? '/tmp', `o2-perf-${process.pid}`)
const proc = spawn(browser, ['--headless=new', '--disable-gpu', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' })
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))
const keepAlive = setInterval(() => {}, 1000)

try {
  let target
  for (let i = 0; i < 50 && !target; i++) {
    await sleep(200)
    try {
      target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page')
    } catch {
      // Navigateur pas encore prêt : on réessaie.
    }
  }
  const ws = new WebSocket(target.webSocketDebuggerUrl)
  await new Promise(resolve => ws.addEventListener('open', resolve))
  let id = 0
  const pending = new Map()
  const responses = new Map()
  const sizes = new Map()
  let transferred = 0
  ws.addEventListener('message', (event) => {
    const msg = JSON.parse(event.data)
    if (msg.id && pending.has(msg.id)) {
      pending.get(msg.id)(msg)
      pending.delete(msg.id)
    }
    if (msg.method === 'Network.responseReceived') responses.set(msg.params.requestId, msg.params.response.url)
    if (msg.method === 'Network.loadingFinished') {
      transferred += msg.params.encodedDataLength
      sizes.set(msg.params.requestId, msg.params.encodedDataLength)
    }
  })
  const send = (method, params = {}) => new Promise((resolve) => {
    const n = ++id
    pending.set(n, resolve)
    ws.send(JSON.stringify({ id: n, method, params }))
  })
  await send('Page.enable')
  await send('Network.enable')
  await send('Network.setCacheDisabled', { cacheDisabled: true })
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true })
  await send('Page.addScriptToEvaluateOnNewDocument', {
    source: `window.__lcp = 0; window.__cls = 0;
      new PerformanceObserver(l => { for (const e of l.getEntries()) window.__lcp = e.startTime }).observe({ type: 'largest-contentful-paint', buffered: true });
      new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value }).observe({ type: 'layout-shift', buffered: true });`
  })

  console.log('\nPages (mobile, cache désactivé) :')
  for (const page of PAGES) {
    transferred = 0
    responses.clear()
    await send('Page.navigate', { url: base + page })
    await sleep(6000)
    const metrics = await send('Runtime.evaluate', { returnByValue: true, expression: '({ lcp: Math.round(window.__lcp ?? 0), cls: (window.__cls ?? 0).toFixed(3) })' })
    const { lcp, cls } = metrics.result?.result?.value ?? { lcp: '?', cls: '?' }
    console.log(`  ${page.padEnd(48)} ${kb(transferred).padStart(8)}   LCP ${String(lcp).padStart(5)} ms   CLS ${cls}`)
    if (process.env.DETAIL) {
      const rows = [...sizes].map(([requestId, size]) => [responses.get(requestId) ?? '?', size]).sort((a, b) => b[1] - a[1]).slice(0, 8)
      for (const [url, size] of rows) console.log(`      ${kb(size).padStart(7)}  ${url.replace(base, '').slice(0, 90)}`)
    }
    sizes.clear()
  }

  // Navigation interne (clic sur un lien de la barre latérale) : la base SQLite est-elle téléchargée ?
  responses.clear()
  await send('Runtime.evaluate', { expression: 'document.querySelector(\'a[href="/questions/utiliser-smtp-externe/"]\')?.click()' })
  await sleep(4000)
  const wasm = [...responses.values()].some(url => url.includes('sqlite3') || url.includes('.wasm'))
  console.log(`\nNavigation interne : sqlite3.wasm ${wasm ? 'TÉLÉCHARGÉ' : 'non téléchargé'}`)
  ws.close()
} finally {
  clearInterval(keepAlive)
  proc.kill()
  fs.rmSync(profile, { recursive: true, force: true })
}
