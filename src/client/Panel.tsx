/**
 * Right-sidebar 「故事」 tab body.
 * Renders either the unbound folder picker, the folder browser, or the bound
 * story workspace with header controls, chapter slider, 8 tabs, toast/error
 * banners, and draft footer.
 * @module dsh-novel-panel/client/Panel
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import type { EditRequest, ModelCatalog, ModelRoute, StoryState } from '../shared/protocol'
import { applyEdit, cancelAnalyze, loadModels, setAnalyzeRoute, startAnalyze, useStory } from './api'
import { BindView } from './Bind'
import { BookChooser, FolderBrowser, parentDir } from './BookChooser'
import { putIntoComposer } from './compose'
import { BookIcon, RefreshIcon, StopIcon } from './icons'
import { chapterAt, TABS, wanWords, type TabId } from './parts'
import { HomeTab } from './tabs/Home'
import { IssuesTab } from './tabs/Issues'
import { MilestonesTab } from './tabs/Milestones'
import { OutlineTab } from './tabs/Outline'
import { PeopleTab } from './tabs/People'
import { RelationsTab } from './tabs/Relations'
import { StyleTab } from './tabs/Style'
import { TimelineTab } from './tabs/Timeline'

const SEP = '\u0000'

function routeKey(route: ModelRoute | undefined): string {
  return route === undefined ? '' : `${route.provider}${SEP}${route.model}`
}

function routeFromKey(key: string): ModelRoute | null {
  const [provider, model] = key.split(SEP)
  return provider !== undefined && model !== undefined && provider !== '' && model !== '' ? { provider, model } : null
}

function routeLabel(catalog: ModelCatalog | undefined, route: ModelRoute): string {
  const group = catalog?.groups.find((g) => g.id === route.provider)
  const model = group?.models.find((m) => m.id === route.model)
  if (model !== undefined) return model.name
  if (route.provider === 'antigravity' && route.model === 'gemini-4-hydrogen') return 'Gemini 4 Hydrogen'
  return route.model
}

interface SessionViewState {
  n?: number
  follow: boolean
  bookRoot?: string
}

const DEFAULT_SESSION: SessionViewState = { follow: true }

export function Panel({ sessionId }: { sessionId?: string }) {
  const [perSession, setPerSession] = useState<Record<string, SessionViewState>>({})
  const [tab, setTab] = useState<TabId>('home')
  const [browsing, setBrowsing] = useState(false)
  const [catalog, setCatalog] = useState<ModelCatalog | undefined>(undefined)
  const [bannerError, setBannerError] = useState<string | undefined>(undefined)
  const [toast, setToast] = useState<string | undefined>(undefined)
  const [actionBusy, setActionBusy] = useState(false)
  const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const bodyRef = useRef<HTMLDivElement>(null)

  const sid = sessionId ?? ''
  const sessionView = perSession[sid] ?? DEFAULT_SESSION
  const { state, error, refresh } = useStory(sessionId)

  const showToast = (msg: string): void => {
    setToast(msg)
    if (toastTimer.current !== undefined) clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(undefined), 3400)
  }

  useEffect(() => {
    return () => {
      if (toastTimer.current !== undefined) clearTimeout(toastTimer.current)
    }
  }, [])

  useEffect(() => {
    setBrowsing(false)
    setBannerError(undefined)
  }, [sid])

  useEffect(() => {
    let alive = true
    void loadModels()
      .then((res) => {
        if (alive) setCatalog(res)
      })
      .catch(() => {
        // Model catalog is optional; the picker still keeps the plugin default.
      })
    return () => {
      alive = false
    }
  }, [])

  const story: StoryState | undefined = state?.kind === 'book' ? state.state : undefined
  const bookRoot = story?.book.root
  const chapters = story?.chapters ?? []
  const firstN = chapters[0]?.n ?? 1
  const lastN = chapters[chapters.length - 1]?.n ?? 0

  // Keep per-session chapter selection N synced with the active book and new chapters while following latest.
  useEffect(() => {
    if (sid === '' || bookRoot === undefined) return
    setPerSession((prev) => {
      const cur = prev[sid] ?? DEFAULT_SESSION
      if (cur.bookRoot !== bookRoot) {
        return { ...prev, [sid]: { n: lastN > 0 ? lastN : undefined, follow: true, bookRoot } }
      }
      if (lastN === 0) return prev
      if (cur.follow && cur.n !== lastN) return { ...prev, [sid]: { ...cur, n: lastN } }
      if (cur.n !== undefined && cur.n > lastN) return { ...prev, [sid]: { ...cur, n: lastN, follow: true } }
      if (cur.n === undefined) return { ...prev, [sid]: { ...cur, n: lastN, follow: true } }
      return prev
    })
  }, [sid, bookRoot, lastN])

  const activeN = useMemo(() => {
    if (lastN === 0) return 0
    const raw = sessionView.n ?? lastN
    return Math.min(lastN, Math.max(firstN, raw))
  }, [firstN, lastN, sessionView.n])

  const setN = (next: number): void => {
    if (sid === '' || lastN === 0) return
    const clamped = Math.min(lastN, Math.max(firstN, next))
    setPerSession((prev) => ({
      ...prev,
      [sid]: { ...(prev[sid] ?? DEFAULT_SESSION), n: clamped, follow: clamped === lastN },
    }))
  }

  const followLatest = (): void => {
    if (sid === '' || lastN === 0) return
    setPerSession((prev) => ({
      ...prev,
      [sid]: { ...(prev[sid] ?? DEFAULT_SESSION), n: lastN, follow: true },
    }))
  }

  const putDraft = (text: string): void => {
    if (sid !== '' && putIntoComposer(sid, text)) {
      showToast('已放进对话框')
      return
    }
    try {
      void navigator.clipboard?.writeText(text).catch(() => {})
    } catch {
      // Clipboard may be unavailable.
    }
    showToast('没找到这个对话的输入框，切到对话页面再试一次')
  }

  const runEdit = async (req: EditRequest, successToast?: string): Promise<boolean> => {
    if (sid === '') return false
    setBannerError(undefined)
    try {
      await applyEdit(sid, req)
      if (successToast !== undefined) showToast(successToast)
      return true
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : String(err))
      return false
    }
  }

  const switchTab = (nextTab: TabId): void => {
    setTab(nextTab)
    if (bodyRef.current !== null) bodyRef.current.scrollTop = 0
  }

  if (sessionId === undefined || sessionId === '') {
    return (
      <div className="np-root">
        <div className="np-bind-wrap">
          <p className="np-muted">打开一个对话后，这里会显示当前工作区的小说进度。</p>
        </div>
      </div>
    )
  }

  if (state === undefined) {
    return (
      <div className="np-root">
        <div className="np-bind-wrap">
          {error !== undefined ? (
            <div className="np-banner is-err" style={{ margin: 0 }}>
              <span>{error}</span>
              <button type="button" className="np-btn sm" onClick={refresh}>
                重试
              </button>
            </div>
          ) : (
            <div className="np-muted" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <BookIcon size={16} /> 正在读取故事面板…
            </div>
          )}
        </div>
      </div>
    )
  }

  if (state.kind === 'unbound') {
    return (
      <div className="np-root">
        {error !== undefined || bannerError !== undefined ? (
          <div className="np-banner is-err">
            <span>{bannerError ?? error}</span>
            <button type="button" className="np-link" onClick={() => setBannerError(undefined)}>
              收起
            </button>
          </div>
        ) : null}
        {browsing ? (
          <FolderBrowser
            sessionId={sid}
            onCancel={() => setBrowsing(false)}
            onSelected={() => setBrowsing(false)}
          />
        ) : (
          <BindView
            sessionId={sid}
            cwd={state.cwd}
            folder={state.folder}
            candidates={state.candidates}
            books={state.books}
            onOpenBrowser={() => setBrowsing(true)}
            onError={setBannerError}
          />
        )}
      </div>
    )
  }

  const { book, analysis, issues } = story!
  const books = state.books
  const pendingCount = chapters.filter((c) => c.status === 'new' || c.status === 'changed' || c.status === 'stale' || c.status === 'error').length
  const curChapter = chapterAt(chapters, activeN)
  const selectedRoute = analysis.routeFrom === 'book' ? analysis.route : undefined
  const selectedRouteKey = routeKey(selectedRoute)
  const defaultRouteLabel = routeLabel(catalog, analysis.defaultRoute)
  const knownInCatalog =
    selectedRoute !== undefined &&
    (catalog?.groups.some((g) => g.id === selectedRoute.provider && g.models.some((m) => m.id === selectedRoute.model)) ?? false)

  const handleAnalyzePending = (): void => {
    setActionBusy(true)
    setBannerError(undefined)
    void startAnalyze(sid, book.root, 'pending')
      .catch((err: unknown) => setBannerError(err instanceof Error ? err.message : String(err)))
      .finally(() => setActionBusy(false))
  }

  const handleCancelAnalyze = (): void => {
    setActionBusy(true)
    setBannerError(undefined)
    void cancelAnalyze(sid, book.root)
      .catch((err: unknown) => setBannerError(err instanceof Error ? err.message : String(err)))
      .finally(() => setActionBusy(false))
  }

  const handleRouteChange = (value: string): void => {
    const nextRoute = routeFromKey(value)
    setBannerError(undefined)
    void setAnalyzeRoute(sid, book.root, nextRoute)
      .then(() => showToast(nextRoute === null ? `分析模型已设为默认（${defaultRouteLabel}）` : '分析模型已切换'))
      .catch((err: unknown) => setBannerError(err instanceof Error ? err.message : String(err)))
  }

  const activeError = bannerError ?? error ?? analysis.lastError
  const viaHint = state.via === 'workspace' ? '跟随工作目录' : state.via === 'recent' ? '上次打开的书' : undefined

  return (
    <div className="np-root">
      <div className="np-head">
        <div className="np-book">
          <BookChooser
            sessionId={sid}
            currentRoot={book.root}
            currentTitle={book.title}
            books={books}
            onOpenBrowser={() => setBrowsing(true)}
            onError={setBannerError}
          />
          <span className="np-bind">题材：{book.genre || '未设'}</span>
          {viaHint !== undefined ? <span className="np-via">{viaHint}</span> : null}
        </div>

        <div className="np-stat">
          绑定 <code>{book.chapterDir}</code> · {chapters.length} 章 · 约 {wanWords(story!.words)} 万字
        </div>

        <div className="np-sync">
          {story!.bootstrapping === true ? (
            <>
              <span className="np-dot is-busy" />
              <span>正在读大纲和设定……</span>
            </>
          ) : analysis.running ? (
            <>
              <span className="np-dot is-busy" />
              <span>
                正在分析第 {analysis.current ?? '?'} 章 · 还剩 {analysis.queue.length} 章
              </span>
              <button type="button" className="np-btn sm" disabled={actionBusy} onClick={handleCancelAnalyze}>
                <StopIcon size={11} /> 停止
              </button>
            </>
          ) : pendingCount > 0 ? (
            <>
              <span className="np-dot is-warn" />
              <span>有 {pendingCount} 章待分析</span>
              <button type="button" className="np-btn sm" disabled={actionBusy} onClick={handleAnalyzePending}>
                <RefreshIcon size={11} /> 分析
              </button>
            </>
          ) : (
            <>
              <span className="np-dot" />
              <span>已全部同步</span>
            </>
          )}

          <select
            className="np-model-pick"
            aria-label="分析模型"
            value={selectedRouteKey}
            onChange={(e) => handleRouteChange(e.target.value)}
          >
            <option value="">{`默认（${defaultRouteLabel}）`}</option>
            {selectedRoute !== undefined && !knownInCatalog ? (
              <option value={selectedRouteKey}>{routeLabel(catalog, selectedRoute)}</option>
            ) : null}
            {catalog?.groups.map((group) => (
              <optgroup key={group.id} label={group.name}>
                {group.models.map((m) => (
                  <option key={m.id} value={`${group.id}${SEP}${m.id}`}>
                    {m.name}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>
      </div>

      {activeError !== undefined && activeError !== '' ? (
        <div className="np-banner is-err">
          <span>{activeError}</span>
          {bannerError !== undefined ? (
            <button type="button" className="np-link" onClick={() => setBannerError(undefined)}>
              关闭
            </button>
          ) : null}
        </div>
      ) : null}

      {browsing ? (
        <FolderBrowser
          sessionId={sid}
          initialPath={parentDir(book.root)}
          onCancel={() => setBrowsing(false)}
          onSelected={() => setBrowsing(false)}
        />
      ) : (
        <>
          {chapters.length > 0 ? (
            <div className="np-slider">
              <div className="np-sl-top">
                <span>
                  截至 <b>第 {activeN} 章</b>{' '}
                  <span className="np-sl-ttl">{curChapter?.title ?? ''}</span>
                </span>
                <button
                  type="button"
                  className={`np-follow${activeN === lastN ? ' is-on' : ''}`}
                  onClick={followLatest}
                >
                  看最新
                </button>
              </div>
              <input
                type="range"
                min={firstN}
                max={lastN}
                value={activeN}
                aria-label="截至第几章"
                onChange={(e) => setN(Number(e.target.value))}
              />
            </div>
          ) : null}

          <nav className="np-tabs" role="tablist" aria-label="面板标签">
            {TABS.map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={tab === id}
                onClick={() => switchTab(id)}
              >
                {label}
                {id === 'issue' && issues.length > 0 ? <span className="np-cnt">{issues.length}</span> : null}
              </button>
            ))}
          </nav>

          <div className="np-bodywrap">
            <div className="np-body" ref={bodyRef} role="tabpanel">
              {tab === 'home' ? (
                <HomeTab story={story!} n={activeN} onPickChapter={setN} onSwitchTab={switchTab} onPutDraft={putDraft} />
              ) : null}
              {tab === 'people' ? (
                <PeopleTab story={story!} n={activeN} onEdit={runEdit} />
              ) : null}
              {tab === 'rel' ? (
                <RelationsTab story={story!} n={activeN} onPickChapter={setN} onEdit={runEdit} />
              ) : null}
              {tab === 'outline' ? (
                <OutlineTab story={story!} n={activeN} onPickChapter={setN} />
              ) : null}
              {tab === 'time' ? (
                <TimelineTab story={story!} n={activeN} onPickChapter={setN} />
              ) : null}
              {tab === 'mile' ? (
                <MilestonesTab story={story!} n={activeN} onEdit={runEdit} />
              ) : null}
              {tab === 'style' ? (
                <StyleTab story={story!} n={activeN} onPutDraft={putDraft} />
              ) : null}
              {tab === 'issue' ? (
                <IssuesTab story={story!} onPutDraft={putDraft} onEdit={runEdit} />
              ) : null}
            </div>
            {toast !== undefined ? <div className="np-toast">{toast}</div> : null}
          </div>

          <div className="np-foot">
            <button
              type="button"
              className="np-btn grow put"
              disabled={chapters.length === 0}
              onClick={() => {
                const title = curChapter?.title ?? ''
                putDraft(
                  `改第 ${activeN} 章${title !== '' ? `「${title}」` : ''}：\n（这里写你想怎么改）\n改之前先读第 ${activeN} 章资料包；时间线和锁定的设定不要动，有冲突先问我。`,
                )
              }}
            >
              {chapters.length > 0 ? `改第 ${activeN} 章…` : '改这一章…'}
            </button>
            <button
              type="button"
              className="np-btn grow put"
              onClick={() => {
                const nextN = lastN + 1
                const styleCue = book.styleFile !== undefined && book.styleFile !== '' ? `按《${book.styleFile}》写` : '按既定文风写'
                putDraft(
                  `写第 ${nextN} 章：\n（这里写这章要发生什么、到哪一天、谁在场）\n先读资料包，${styleCue}。写完把新出现的设定记进设定库。`,
                )
              }}
            >
              写新的一章…
            </button>
          </div>
        </>
      )}
    </div>
  )
}
