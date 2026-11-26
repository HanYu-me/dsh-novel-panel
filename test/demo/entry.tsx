/**
 * Demo page for the README screenshots: renders the real Panel against a fake
 * host (fetch is stubbed with a fictional novel, test/demo/state.json).
 */
import { createRoot } from 'react-dom/client'
import { Panel } from '../../src/client/Panel'
import { ensureStyles } from '../../src/client/styles'
import state from './state.json'
import unbound from './unbound.json'
import browse from './browse.json'

const ok = (value: unknown): Response =>
  new Response(JSON.stringify({ ok: true, value }), { headers: { 'content-type': 'application/json' } })

const params = new URLSearchParams(location.search)
const which = params.get('state') ?? 'book'

window.fetch = ((input: RequestInfo | URL, init?: RequestInit) => {
  const url = String(input)
  const path = url.replace(/^.*\/novel-panel/, '').split('?')[0]
  if (path === '/state') return Promise.resolve(ok(which === 'unbound' ? unbound : state))
  if (path === '/books') return Promise.resolve(ok((state as { books: unknown }).books))
  if (path === '/browse') return Promise.resolve(ok(browse))
  if (path === '/models') {
    return Promise.resolve(ok({
      groups: [
        { id: 'antigravity', name: 'Antigravity', models: [{ id: 'gemini-4-hydrogen', name: 'Gemini 4 Hydrogen' }] },
        { id: 'deepseek-official', name: 'DeepSeek', models: [{ id: 'deepseek-flash', name: 'DeepSeek-V4.1-Flash' }, { id: 'deepseek-v4-pro', name: 'DeepSeek-V4-Pro' }] },
      ],
    }))
  }
  if (init?.method === 'POST') return Promise.resolve(ok((state as { state: unknown }).state))
  return Promise.resolve(ok({}))
}) as typeof fetch

ensureStyles()
createRoot(document.getElementById('root')!).render(<Panel sessionId="demo-session" />)
