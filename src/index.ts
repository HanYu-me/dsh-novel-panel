/**
 * Host half of the novel panel: opens the bound books, watches their chapter
 * folders, analyses changed chapters through the harness LLM service, gives
 * the writing model 「故事现状」 every turn plus four tools, and serves
 * /novel-panel/* for the browser half (the right-sidebar 「故事」 tab).
 * @module dsh-novel-panel
 */
import type { Context } from '@deepseek-ai/cordis'
import type { IncomingMessage, ServerResponse } from 'node:http'
import type { LlmFace } from './analyze'
import { servePanel } from './routes'
import { DEFAULT_OPTIONS, NovelService, type ServiceOptions } from './service'
import { PANEL_PREFIX, type ModelRoute } from './shared/protocol'
import { registerTools, type AgentLike, type ToolsFace } from './tools'

export const name = 'novel-panel'
/** The model service is the one hard requirement; everything else is read when used. */
export const inject = ['llm']

export { NovelService } from './service'
export * from './shared/protocol'

function serviceOf(ctx: Context, key: string): unknown {
  try {
    return ctx.get(key)
  } catch {
    return undefined
  }
}

function routeOf(value: unknown): ModelRoute | undefined {
  if (typeof value !== 'object' || value === null) return undefined
  const record = value as { provider?: unknown; model?: unknown }
  return typeof record.provider === 'string' && typeof record.model === 'string' && record.provider !== '' && record.model !== '' ? { provider: record.provider, model: record.model } : undefined
}

export function apply(ctx: Context, _config?: unknown, options: ServiceOptions = DEFAULT_OPTIONS): void {
  // The live working directory (it follows a conversation's cd), else the one it started in.
  const cwdOfSession = (session: AgentLike['session'] | undefined): string | undefined => {
    if (session === undefined) return undefined
    const wd = serviceOf(ctx, 'workingDirectory') as { get?: (session: unknown) => unknown } | undefined
    try {
      const live = wd?.get?.(session)
      if (typeof live === 'string' && live !== '') return live
    } catch {
      // fall back to the header
    }
    return session.header?.cwd
  }
  const service = new NovelService(
    {
      llm: () => serviceOf(ctx, 'llm') as LlmFace | undefined,
      defaultRoute: () => {
        const face = serviceOf(ctx, 'agentDefaultModel') as { currentSelection?: () => unknown } | undefined
        try {
          return typeof face?.currentSelection === 'function' ? routeOf(face.currentSelection()) : undefined
        } catch {
          return undefined
        }
      },
      cwdOf: (sessionId) => {
        const sessions = serviceOf(ctx, 'sessions') as { get?: (id: string) => unknown } | undefined
        const session = typeof sessions?.get === 'function' ? (sessions.get(sessionId) as AgentLike['session'] | undefined) : undefined
        return cwdOfSession(session ?? undefined)
      },
    },
    options,
  )
  ctx.effect(() => {
    void service.start().catch(() => undefined)
    return () => service.dispose()
  }, 'novel-panel: service')

  ctx.inject(['webServer'], (inner: Context) => {
    const webserver = inner.get('webServer') as unknown as { register(route: unknown): unknown } | undefined
    if (webserver === undefined) return
    inner.effect(() => {
      const dispose = webserver.register({
        kind: 'prefix',
        path: PANEL_PREFIX,
        handler: (req: IncomingMessage, res: ServerResponse): Promise<void> => servePanel(service, req, res),
      })
      return typeof dispose === 'function' ? (dispose as () => void) : (): void => {}
    }, 'novel-panel: route')
  })

  ctx.inject(['tools'], (inner: Context) => {
    const tools = inner.get('tools') as unknown as ToolsFace | undefined
    if (tools === undefined) return
    inner.effect(() => {
      let disposers: Array<() => void> = []
      try {
        disposers = registerTools(tools, service, (agent) => cwdOfSession(agent?.session))
      } catch (error) {
        console.warn('[novel-panel] the model tools could not be registered', error)
      }
      return () => {
        for (const dispose of disposers) dispose()
      }
    }, 'novel-panel: tools')
  })

  ctx.inject(['systemPrompt'], (inner: Context) => {
    const prompt = inner.get('systemPrompt') as unknown as { context(entry: { name: string; order: number; interpolate?: boolean; text: (context: { agent?: AgentLike }) => string }): () => void } | undefined
    if (prompt === undefined || typeof prompt.context !== 'function') return
    inner.effect(
      () =>
        prompt.context({
          name: 'novel-panel:status',
          order: 950,
          interpolate: false,
          text: (context) => {
            try {
              if (context?.agent === undefined) return ''
              const cwd = cwdOfSession(context.agent.session)
              return service.statusFor({ sessionId: context.agent.session.id, ...(cwd !== undefined ? { cwd } : {}) })
            } catch {
              return ''
            }
          },
        }),
      'novel-panel: story status',
    )
  })
}
