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
const context = await browser.newContext({ viewport: { width: 460, height: 900 }, deviceScaleFactor: 2 })
const page = await context.newPage()
/** @type {string[]} */
const errors = []
page.on('pageerror', error => errors.push(String(error)))
const wait = ms => page.waitForTimeout(ms)
const open = async (query = '') => { await page.goto(`http://127.0.0.1:${PORT}/${query}`); await wait(900) }
const tab = async (label) => { await page.click(`button:text-is("${label}")`); await wait(500) }
const shot = async (name) => { await page.screenshot({ path: path.join(OUT, name) }) }

await open()
await shot('1-home.png')
for (const [label, file] of [['人物', '2-people.png'], ['关系', '3-relations.png'], ['大纲', '4-outline.png'], ['时间线', '5-timeline.png'], ['里程碑', '6-milestones.png'], ['文风', '7-style.png'], ['问题', '8-issues.png']]) {
  await tab(label)
  await shot(file)
}

// Drag the chapter slider back to chapter 5: the whole panel follows.
await tab('总览')
await page.evaluate(() => {
  const slider = document.querySelector('input[type="range"]')
  if (slider === null) return
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set
  setter?.call(slider, '5')
  slider.dispatchEvent(new Event('input', { bubbles: true }))
  slider.dispatchEvent(new Event('change', { bubbles: true }))
})
await wait(500)
await tab('人物')
await shot('9-people-at-chapter-5.png')

await open('?state=unbound')
await shot('10-bind.png')

await browser.close()
server.close()
if (errors.length > 0) console.log('page errors:', errors.slice(0, 3).join(' | '))
console.log('screenshots written to docs/screenshots/')
