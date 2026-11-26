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
import { SCENES } from './scenes'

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

/** The conversation column next to the panel: a stand-in for the dsh chat, with the fictional exchange of this scene. */
function Chat({ scene }: { scene: string }) {
  const data = SCENES[scene] ?? SCENES['home']!
  return (
    <div className="demo-chat">
      <div className="demo-chat-head">{data.title}</div>
      <div className="demo-chat-body">
        {data.user !== '' ? <div className="demo-user">{data.user}</div> : null}
        {data.chips.map((chip) => (
          <div key={chip.tool} className="demo-chip"><code>{chip.tool}</code><span>{chip.text}</span></div>
        ))}
        {data.reply.map((paragraph) => <p key={paragraph} className="demo-reply">{paragraph}</p>)}
      </div>
      <div className="demo-composer">
        <div className={`demo-input${data.draft !== undefined ? ' has-draft' : ''}`}>{data.draft ?? '给雾港的最后一班船写下一章……'}</div>
      </div>
    </div>
  )
}

createRoot(document.getElementById('root')!).render(
  <div className="demo-app">
    <Chat scene={params.get('scene') ?? 'home'} />
    <aside className="demo-side"><Panel sessionId="demo-session" /></aside>
  </div>,
)
