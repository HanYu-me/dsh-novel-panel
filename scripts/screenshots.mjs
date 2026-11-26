#!/usr/bin/env node
// @ts-nocheck - dev script run by hand, not part of the shipped plugin
/**
 * Regenerates docs/screenshots/*.png from the demo page (test/demo): the real
 * Panel rendered against a fake host that serves a FICTIONAL novel
 * (《雾港的最后一班船》, test/demo/make-state.py) — no real book is involved.
 *
 *   python3 test/demo/make-state.py && node scripts/screenshots.mjs
 */
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import * as esbuild from 'esbuild'
import { chromium } from 'playwright-core'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const DEMO = path.join(ROOT, 'test/demo')
const OUT = path.join(ROOT, 'docs/screenshots')
const PORT = 8795
const CHROME = ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium']
  .find(candidate => fs.existsSync(candidate))
if (CHROME === undefined) { console.error('no Chrome found'); process.exit(1) }

await esbuild.build({
  entryPoints: [path.join(DEMO, 'entry.tsx')],
  outfile: path.join(DEMO, 'bundle.js'),
  bundle: true,
  format: 'iife',
  platform: 'browser',
  target: 'es2022',
  jsx: 'automatic',
  define: { 'process.env.NODE_ENV': '"production"' },
  logLevel: 'warning',
})

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8' }
const server = http.createServer((request, response) => {
  const url = new URL(request.url ?? '/', `http://127.0.0.1:${PORT}`)
  const file = path.join(DEMO, decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname))
  if (!file.startsWith(DEMO) || !fs.existsSync(file)) { response.writeHead(404).end(); return }
  response.writeHead(200, { 'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream' })
  response.end(fs.readFileSync(file))
})
await new Promise(resolve => server.listen(PORT, '127.0.0.1', resolve))

fs.mkdirSync(OUT, { recursive: true })
const browser = await chromium.launch({ executablePath: CHROME, headless: true })
// 16:10 like the store's screenshot frame (the market shows them 220x150 with object-fit: cover).
const context = await browser.newContext({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1.5 })
const page = await context.newPage()
/** @type {string[]} */
const errors = []
page.on('pageerror', error => errors.push(String(error)))
const wait = ms => page.waitForTimeout(ms)
const open = async (query) => { await page.goto(`http://127.0.0.1:${PORT}/${query}`); await wait(900) }
const tab = async (label) => { await page.click(`button:text-is("${label}")`); await wait(500) }
const shot = async (name) => { await page.screenshot({ path: path.join(OUT, name) }) }
const toChapter = async (n) => {
  await page.evaluate((value) => {
    const slider = document.querySelector('input[type="range"]')
    if (slider === null) return
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set
    setter?.call(slider, String(value))
    slider.dispatchEvent(new Event('input', { bubbles: true }))
    slider.dispatchEvent(new Event('change', { bubbles: true }))
  }, n)
  await wait(500)
}

// One scene per screenshot: the panel in the right sidebar, the fictional conversation beside it.
await open('?scene=home'); await shot('1-overview.png')
for (const [scene, label, file] of [['people', '人物', '2-people.png'], ['rel', '关系', '3-relations.png'], ['outline', '大纲', '4-outline.png'], ['mile', '里程碑', '5-milestones.png'], ['issue', '问题', '6-issues.png']]) {
  await open(`?scene=${scene}`)
  await tab(label)
  await shot(file)
}
await open('?scene=chapter5')
await toChapter(5)
await tab('人物')
await shot('7-people-at-chapter-5.png')
await open('?state=unbound&scene=bind')
await shot('8-bind.png')

// The storefront tile (square raster, shown ~96px): a book on the plugin's teal.
const icon = await browser.newContext({ viewport: { width: 180, height: 180 }, deviceScaleFactor: 1 })
const iconPage = await icon.newPage()
await iconPage.setContent(`<body style="margin:0"><svg width="180" height="180" viewBox="0 0 180 180" xmlns="http://www.w3.org/2000/svg"><rect width="180" height="180" rx="40" fill="#1d6b78"/><g fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"><path d="M90 58c-14-10-34-12-50-8v68c16-4 36-2 50 8 14-10 34-12 50-8V50c-16-4-36-2-50 8z"/><path d="M90 58v68"/></g><circle cx="132" cy="44" r="9" fill="#ffd166"/></svg></body>`)
fs.mkdirSync(path.join(ROOT, 'assets'), { recursive: true })
await iconPage.screenshot({ path: path.join(ROOT, 'assets/icon-180.png'), omitBackground: true })

await browser.close()
server.close()
if (errors.length > 0) console.log('page errors:', errors.slice(0, 3).join(' | '))
console.log('screenshots written to docs/screenshots/, icon to assets/icon-180.png')
