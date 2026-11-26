/**
 * HTTP routes under /novel-panel (loopback, served by the dsh web server).
 * The list and the bodies are documented beside PANEL_PREFIX in shared/protocol.
 * @module dsh-novel-panel/routes
 */
import type { IncomingMessage, ServerResponse } from 'node:http'
import { PanelError, type NovelService } from './service'
import { PANEL_PREFIX, type BindCandidate, type EditRequest, type ModelRoute } from './shared/protocol'

const MAX_BODY = 256 * 1024

function send(res: ServerResponse, status: number, body: unknown): void {
  if (res.headersSent) return
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
  res.end(JSON.stringify(body))
}

async function readJson(req: IncomingMessage): Promise<Record<string, unknown>> {
  const chunks: Buffer[] = []
  let size = 0
  for await (const chunk of req) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk as string)
    size += buffer.length
    if (size > MAX_BODY) throw new PanelError('请求太大')
    chunks.push(buffer)
  }
  const text = Buffer.concat(chunks).toString('utf8')
  if (text.trim() === '') return {}
  const value: unknown = JSON.parse(text)
  if (typeof value !== 'object' || value === null || Array.isArray(value)) throw new PanelError('请求体必须是 JSON 对象')
  return value as Record<string, unknown>
}

function stringOf(value: unknown, what: string): string {
  if (typeof value !== 'string' || value === '' || value.length > 2000) throw new PanelError(`缺少 ${what}`)
  return value
}

function routeOf(value: unknown): ModelRoute | null {
  if (value === null) return null
  const record = typeof value === 'object' && value !== null ? (value as Record<string, unknown>) : {}
  if (typeof record.provider !== 'string' || typeof record.model !== 'string' || record.provider === '' || record.model === '') throw new PanelError('模型不对')
  return { provider: record.provider, model: record.model, ...(typeof record.effort === 'string' && record.effort !== '' ? { effort: record.effort } : {}) }
}

function chaptersOf(value: unknown): number[] | 'all' | 'pending' {
  if (value === 'all' || value === 'pending') return value
  if (Array.isArray(value)) return value.map(Number).filter((n) => Number.isInteger(n) && n > 0)
  return 'pending'
}

export async function servePanel(service: NovelService, req: IncomingMessage, res: ServerResponse): Promise<void> {
  const url = new URL(req.url ?? '/', 'http://localhost')
  const path = url.pathname.startsWith(PANEL_PREFIX) ? url.pathname.slice(PANEL_PREFIX.length) : url.pathname
  try {
    if (req.method === 'GET') {
      if (path === '/state') {
        const session = stringOf(url.searchParams.get('session'), 'session')
        const root = url.searchParams.get('root')
        send(res, 200, { ok: true, value: root !== null && root !== '' ? await service.select(session, root) : await service.panelState(session) })
        return
      }
      if (path === '/books') {
        send(res, 200, { ok: true, value: await service.bookList() })
        return
      }
      if (path === '/browse') {
        const at = url.searchParams.get('path')
        send(res, 200, { ok: true, value: await service.browse(at !== null && at !== '' ? at : undefined) })
        return
      }
      if (path === '/probe') {
        send(res, 200, { ok: true, value: service.probe(stringOf(url.searchParams.get('session'), 'session')) })
        return
      }
      if (path === '/models') {
        send(res, 200, { ok: true, value: await service.catalog() })
        return
      }
    } else if (req.method === 'POST') {
      const body = await readJson(req)
      if (path === '/bind') {
        send(res, 200, { ok: true, value: await service.bind(stringOf(body.session, 'session'), body.candidate as BindCandidate) })
        return
      }
      if (path === '/select') {
        const root = body.root === null || body.root === undefined ? null : stringOf(body.root, 'root')
        send(res, 200, { ok: true, value: await service.select(stringOf(body.session, 'session'), root) })
        return
      }
      if (path === '/edit') {
        stringOf(body.root, 'root')
        stringOf(body.op, 'op')
        send(res, 200, { ok: true, value: await service.edit(body as unknown as EditRequest) })
        return
      }
      if (path === '/analyze') {
        send(res, 200, { ok: true, value: await service.analyze(stringOf(body.root, 'root'), chaptersOf(body.chapters)) })
        return
      }
      if (path === '/cancel') {
        send(res, 200, { ok: true, value: service.cancel(stringOf(body.root, 'root')) })
        return
      }
      if (path === '/route') {
        send(res, 200, { ok: true, value: await service.setRoute(stringOf(body.root, 'root'), routeOf(body.route)) })
        return
      }
    }
    send(res, 404, { ok: false, error: '没有这个接口' })
  } catch (error) {
    const known = error instanceof PanelError || error instanceof SyntaxError
    send(res, known ? 400 : 500, { ok: false, error: error instanceof Error ? error.message : String(error) })
  }
}
