/**
 * Browser side of the routes, plus a shared polled store of PanelState per
 * conversation.
 * @module dsh-novel-panel/client/api
 */
import { useEffect, useSyncExternalStore } from 'react'
import { PANEL_PREFIX } from '../shared/protocol'
import type {
  AnalysisState,
  ApiResult,
  BindCandidate,
  BookSummary,
  EditRequest,
  FolderListing,
  ModelCatalog,
  ModelRoute,
  PanelState,
  StoryState,
} from '../shared/protocol'

export async function call<T>(path: string, body?: unknown): Promise<T> {
  const response = await fetch(
    PANEL_PREFIX + path,
    body === undefined ? { cache: 'no-store' } : { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) },
  )
  let parsed: ApiResult<T>
  try {
    parsed = (await response.json()) as ApiResult<T>
  } catch {
    throw new Error(`故事面板没有响应（HTTP ${response.status}）`)
  }
  if (!parsed.ok) throw new Error(parsed.error)
  return parsed.value
}

export const api = {
  state: (session: string) => call<PanelState>(`/state?session=${encodeURIComponent(session)}`),
  probe: (session: string) => call<{ book: boolean; novel: boolean }>(`/probe?session=${encodeURIComponent(session)}`),
  books: () => call<BookSummary[]>('/books'),
  browse: (path?: string) =>
    call<FolderListing>(path !== undefined && path !== '' ? `/browse?path=${encodeURIComponent(path)}` : '/browse'),
  select: (session: string, root: string | null) => call<PanelState>('/select', { session, root }),
  models: () => call<ModelCatalog>('/models'),
  bind: (session: string, candidate: BindCandidate) => call<PanelState>('/bind', { session, candidate }),
  edit: (req: EditRequest) => call<StoryState>('/edit', req),
  analyze: (root: string, chapters: number[] | 'all' | 'pending') => call<AnalysisState>('/analyze', { root, chapters }),
  cancel: (root: string) => call<AnalysisState>('/cancel', { root }),
  route: (root: string, route: ModelRoute | null) => call<AnalysisState>('/route', { root, route }),
}

// ---------------------------------------------------------------- shared polled state

interface StoreEntry {
  version: number
  /** Incremented whenever a mutation updates state directly, so stale in-flight polls do not overwrite it. */
  seq: number
  state?: PanelState
  error?: string
  listeners: Set<() => void>
  users: number
  timer?: ReturnType<typeof setTimeout>
  inflight: boolean
}

const entries = new Map<string, StoreEntry>()

function entryOf(session: string): StoreEntry {
  let entry = entries.get(session)
  if (entry === undefined) {
    entry = { version: 0, seq: 0, listeners: new Set(), users: 0, inflight: false }
    entries.set(session, entry)
  }
  return entry
}

function notify(entry: StoreEntry): void {
  entry.version += 1
  for (const listener of entry.listeners) listener()
}

function pollInterval(state: PanelState | undefined): number {
  if (state?.kind === 'book' && (state.state.analysis.running || state.state.bootstrapping === true)) return 4000
  return 20000
}

async function poll(session: string): Promise<void> {
  const entry = entryOf(session)
  if (entry.timer !== undefined) clearTimeout(entry.timer)
  entry.timer = undefined
  if (entry.users === 0) return
  if (!entry.inflight && (typeof document === 'undefined' || !document.hidden)) {
    entry.inflight = true
    const seqBefore = entry.seq
    try {
      const next = await api.state(session)
      if (entry.seq === seqBefore) {
        entry.state = next
        entry.error = undefined
      }
    } catch (error) {
      if (entry.seq === seqBefore) {
        entry.error = error instanceof Error ? error.message : String(error)
      }
    } finally {
      entry.inflight = false
    }
    notify(entry)
    // If a mutation occurred while this poll was in flight, ensure a fresh poll is scheduled soon.
    if (entry.seq !== seqBefore && entry.users > 0) {
      if (entry.timer === undefined) entry.timer = setTimeout(() => void poll(session), 30)
      return
    }
  }
  if (entry.users > 0) entry.timer = setTimeout(() => void poll(session), pollInterval(entry.state))
}

/** Refresh the polled state right away (for example after a POST or window focus). */
export function refreshSoon(session: string): void {
  const entry = entries.get(session)
  if (entry === undefined || entry.users === 0) return
  if (entry.timer !== undefined) clearTimeout(entry.timer)
  entry.timer = setTimeout(() => void poll(session), 30)
}

function setPanelState(session: string, next: PanelState): void {
  const entry = entries.get(session)
  if (entry === undefined) return
  entry.seq += 1
  entry.state = next
  entry.error = undefined
  notify(entry)
}

function patchStoryState(session: string, root: string, nextStory: StoryState): void {
  const entry = entries.get(session)
  if (entry?.state?.kind !== 'book' || entry.state.state.book.root !== root) return
  entry.seq += 1
  entry.state = { ...entry.state, state: nextStory }
  entry.error = undefined
  notify(entry)
}

function patchAnalysisState(session: string, root: string, nextAnalysis: AnalysisState): void {
  const entry = entries.get(session)
  if (entry?.state?.kind !== 'book' || entry.state.state.book.root !== root) return
  entry.seq += 1
  entry.state = { ...entry.state, state: { ...entry.state.state, analysis: nextAnalysis } }
  entry.error = undefined
  notify(entry)
}

/** POST helpers that update the store immediately and trigger a background refresh. */
export async function selectBook(session: string, root: string | null): Promise<PanelState> {
  const next = await api.select(session, root)
  setPanelState(session, next)
  refreshSoon(session)
  return next
}

export async function bindBook(session: string, candidate: BindCandidate): Promise<PanelState> {
  const next = await api.bind(session, candidate)
  setPanelState(session, next)
  refreshSoon(session)
  return next
}

export async function applyEdit(session: string, req: EditRequest): Promise<StoryState> {
  const next = await api.edit(req)
  patchStoryState(session, req.root, next)
  refreshSoon(session)
  return next
}

export async function startAnalyze(session: string, root: string, chapters: number[] | 'all' | 'pending'): Promise<AnalysisState> {
  const next = await api.analyze(root, chapters)
  patchAnalysisState(session, root, next)
  refreshSoon(session)
  return next
}

export async function cancelAnalyze(session: string, root: string): Promise<AnalysisState> {
  const next = await api.cancel(root)
  patchAnalysisState(session, root, next)
  refreshSoon(session)
  return next
}

export async function setAnalyzeRoute(session: string, root: string, route: ModelRoute | null): Promise<AnalysisState> {
  const next = await api.route(root, route)
  patchAnalysisState(session, root, next)
  refreshSoon(session)
  return next
}

/** Polled PanelState of one conversation. */
export function useStory(sessionId: string | undefined): { state?: PanelState; error?: string; refresh: () => void } {
  useEffect(() => {
    if (sessionId === undefined || sessionId === '') return undefined
    const entry = entryOf(sessionId)
    entry.users += 1
    if (entry.users === 1) void poll(sessionId)

    const onFocus = (): void => refreshSoon(sessionId)
    const onVisible = (): void => {
      if (!document.hidden) refreshSoon(sessionId)
    }
    window.addEventListener('focus', onFocus)
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      entry.users -= 1
      window.removeEventListener('focus', onFocus)
      document.removeEventListener('visibilitychange', onVisible)
      if (entry.users === 0 && entry.timer !== undefined) {
        clearTimeout(entry.timer)
        entry.timer = undefined
      }
    }
  }, [sessionId])

  useSyncExternalStore(
    (listener) => {
      if (sessionId === undefined || sessionId === '') return () => {}
      const entry = entryOf(sessionId)
      entry.listeners.add(listener)
      return () => entry.listeners.delete(listener)
    },
    () => (sessionId === undefined || sessionId === '' ? 0 : (entries.get(sessionId)?.version ?? 0)),
  )

  const snapshot = sessionId === undefined || sessionId === '' ? undefined : entries.get(sessionId)
  return {
    ...(snapshot?.state !== undefined ? { state: snapshot.state } : {}),
    ...(snapshot?.error !== undefined ? { error: snapshot.error } : {}),
    refresh: () => {
      if (sessionId !== undefined && sessionId !== '') refreshSoon(sessionId)
    },
  }
}

// ---------------------------------------------------------------- model catalog

let modelsCache: { at: number; value: Promise<ModelCatalog> } | undefined

export function loadModels(force = false): Promise<ModelCatalog> {
  if (!force && modelsCache !== undefined && Date.now() - modelsCache.at < 60_000) return modelsCache.value
  const value = api.models().catch((error) => {
    modelsCache = undefined
    throw error
  })
  modelsCache = { at: Date.now(), value }
  return value
}
