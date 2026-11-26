/**
 * Book chooser dropdown/popover for the bound header and folder browser view
 * for picking any novel folder on disk.
 * @module dsh-novel-panel/client/BookChooser
 */
import { useEffect, useRef, useState } from 'react'
import type { BookSummary, FolderListing } from '../shared/protocol'
import { api, selectBook } from './api'
import { ChevronIcon, FolderIcon } from './icons'
import { wanWords } from './parts'

/** Return the parent directory of an absolute path, or undefined if at root. */
export function parentDir(path: string): string | undefined {
  const clean = path.replace(/[\\/]+$/, '')
  if (clean === '') return undefined
  const idx = Math.max(clean.lastIndexOf('/'), clean.lastIndexOf('\\'))
  if (idx < 0) return undefined
  if (idx === 0) return '/'
  if (idx === 2 && /^[A-Za-z]:$/.test(clean.slice(0, 2))) return clean.slice(0, 3)
  return clean.slice(0, idx)
}

interface PathSegment {
  label: string
  path: string
  sep: string
}

function splitSegments(fullPath: string): PathSegment[] {
  if (fullPath === '') return []
  const isWin = fullPath.includes('\\') || /^[A-Za-z]:/.test(fullPath)
  if (isWin) {
    const normalized = fullPath.replace(/\\+$/, '')
    const parts = normalized.split('\\').filter((p) => p !== '')
    const segs: PathSegment[] = []
    let acc = ''
    for (let i = 0; i < parts.length; i += 1) {
      const part = parts[i]!
      if (i === 0 && /^[A-Za-z]:$/.test(part)) {
        acc = `${part}\\`
        segs.push({ label: acc, path: acc, sep: '' })
      } else {
        acc = acc === '' ? part : acc.endsWith('\\') ? `${acc}${part}` : `${acc}\\${part}`
        segs.push({ label: part, path: acc, sep: i > 1 ? '\\' : '' })
      }
    }
    return segs
  }

  const trimmed = fullPath === '/' ? '/' : fullPath.replace(/\/+$/, '')
  if (trimmed === '/') return [{ label: '/', path: '/', sep: '' }]
  const parts = trimmed.split('/').filter((p) => p !== '')
  const segs: PathSegment[] = trimmed.startsWith('/') ? [{ label: '/', path: '/', sep: '' }] : []
  let acc = ''
  for (let i = 0; i < parts.length; i += 1) {
    const part = parts[i]!
    acc = acc === '' && trimmed.startsWith('/') ? `/${part}` : acc === '' ? part : `${acc}/${part}`
    const prevIsSlash = segs.length > 0 && segs[segs.length - 1]!.label === '/'
    segs.push({ label: part, path: acc, sep: segs.length > 0 && !prevIsSlash ? '/' : '' })
  }
  return segs
}

export function BookChooser({
  sessionId,
  currentRoot,
  currentTitle,
  books,
  onOpenBrowser,
  onError,
}: {
  sessionId: string
  currentRoot: string
  currentTitle: string
  books: BookSummary[]
  onOpenBrowser: () => void
  onError: (msg: string) => void
}) {
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const wrapRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return undefined
    const onPointerDown = (e: MouseEvent): void => {
      if (wrapRef.current !== null && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    const onKeyDown = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const handleSelect = async (root: string | null): Promise<void> => {
    setBusy(true)
    setOpen(false)
    try {
      await selectBook(sessionId, root)
    } catch (err) {
      onError(err instanceof Error ? err.message : String(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="np-chooser" ref={wrapRef}>
      <button
        type="button"
        className="np-book-btn"
        aria-expanded={open}
        aria-haspopup="menu"
        disabled={busy}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="np-book-name">{currentTitle}</span>
        <ChevronIcon size={13} up={open} />
      </button>

      {open ? (
        <div className="np-popover" role="menu" aria-label="选择小说">
          <div className="np-pop-list">
            {books.map((b) => {
              const cur = b.root === currentRoot
              return (
                <button
                  key={b.root}
                  type="button"
                  role="menuitemradio"
                  aria-checked={cur}
                  className={`np-pop-item${cur ? ' is-cur' : ''}`}
                  onClick={() => void handleSelect(b.root)}
                >
                  <div className="np-pop-top">
                    <span className="np-pop-check" aria-hidden="true">
                      {cur ? '✓' : ''}
                    </span>
                    <span className="np-pop-title">{b.title}</span>
                    <span className="np-pop-genre">{b.genre || '未设'}</span>
                  </div>
                  <div className="np-pop-meta">
                    <span>
                      {b.chapters} 章 · {wanWords(b.words)} 万字
                    </span>
                    <span>
                      已分析 {b.analyzed}/{b.chapters}
                    </span>
                  </div>
                </button>
              )
            })}
          </div>
          {books.length > 0 ? <div className="np-pop-sep" /> : null}
          <button
            type="button"
            role="menuitem"
            className="np-pop-act"
            onClick={() => {
              setOpen(false)
              onOpenBrowser()
            }}
          >
            打开其他文件夹…
          </button>
          <button type="button" role="menuitem" className="np-pop-act" onClick={() => void handleSelect(null)}>
            跟随工作目录
          </button>
        </div>
      ) : null}
    </div>
  )
}

export function FolderBrowser({
  sessionId,
  initialPath,
  onCancel,
  onSelected,
}: {
  sessionId: string
  initialPath?: string
  onCancel: () => void
  onSelected: () => void
}) {
  const [listing, setListing] = useState<FolderListing | undefined>(undefined)
  const [loading, setLoading] = useState(true)
  const [selecting, setSelecting] = useState(false)
  const [localError, setLocalError] = useState<string | undefined>(undefined)
  const reqId = useRef(0)
  const initialRef = useRef(initialPath)

  const load = async (path?: string): Promise<void> => {
    const id = ++reqId.current
    setLoading(true)
    setLocalError(undefined)
    try {
      const res = await api.browse(path)
      if (reqId.current === id) setListing(res)
    } catch (err) {
      if (reqId.current === id) {
        setLocalError(err instanceof Error ? err.message : String(err))
      }
    } finally {
      if (reqId.current === id) setLoading(false)
    }
  }

  useEffect(() => {
    void load(initialRef.current)
  }, [])

  const handleSelectCurrent = async (): Promise<void> => {
    if (listing === undefined) return
    setSelecting(true)
    setLocalError(undefined)
    try {
      await selectBook(sessionId, listing.path)
      onSelected()
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : String(err))
    } finally {
      setSelecting(false)
    }
  }

  const segments = listing !== undefined ? splitSegments(listing.path) : []

  return (
    <div className="np-fb">
      <div className="np-fb-top">
        <p className="np-fb-hint">
          选小说所在的文件夹（放章节的文件夹或它的上一级都行）。已绑定的书直接打开；没绑定的会先识别章节，再让你确认绑定。
        </p>

        <div className="np-fb-bar">
          <button
            type="button"
            className="np-btn sm"
            disabled={loading || selecting || listing?.parent === undefined}
            onClick={() => {
              if (listing?.parent !== undefined) void load(listing.parent)
            }}
          >
            上一级
          </button>
          {listing !== undefined && listing.chapterCount >= 1 ? (
            <span className="np-fb-badge chap">{listing.chapterCount} 章</span>
          ) : null}
          {listing !== undefined && listing.isBook ? <span className="np-fb-badge book">已绑定</span> : null}
        </div>

        {segments.length > 0 ? (
          <nav className="np-fb-crumb" aria-label="当前路径">
            {segments.map((seg, i) => (
              <span key={seg.path} className="np-fb-seg-wrap">
                {seg.sep !== '' ? <span className="np-fb-sep">{seg.sep}</span> : null}
                <button
                  type="button"
                  className={`np-fb-seg${i === segments.length - 1 ? ' is-cur' : ''}`}
                  disabled={loading || selecting || i === segments.length - 1}
                  onClick={() => void load(seg.path)}
                >
                  {seg.label}
                </button>
              </span>
            ))}
          </nav>
        ) : null}
      </div>

      {localError !== undefined ? (
        <div className="np-banner is-err">
          <span>{localError}</span>
          <button type="button" className="np-btn sm" onClick={() => void load(listing?.path ?? initialPath)}>
            重试
          </button>
        </div>
      ) : null}

      <div className="np-fb-list">
        {loading && listing === undefined ? (
          <p className="np-muted">正在读取文件夹…</p>
        ) : listing !== undefined && listing.folders.length === 0 ? (
          <p className="np-muted">这个文件夹里没有子文件夹。</p>
        ) : (
          listing?.folders.map((folder) => {
            const emph = folder.isBook || folder.chapterCount >= 3
            return (
              <button
                key={folder.path}
                type="button"
                className={`np-fb-row${emph ? ' is-emph' : ''}`}
                disabled={loading || selecting}
                onClick={() => void load(folder.path)}
              >
                <FolderIcon size={14} />
                <span className="np-fb-name">{folder.name}</span>
                <span className="np-fb-badges">
                  {folder.chapterCount >= 1 ? <span className="np-fb-badge chap">{folder.chapterCount} 章</span> : null}
                  {folder.isBook ? <span className="np-fb-badge book">已绑定</span> : null}
                </span>
              </button>
            )
          })
        )}
      </div>

      <div className="np-fb-foot">
        <button type="button" className="np-btn" disabled={selecting} onClick={onCancel}>
          取消
        </button>
        <button
          type="button"
          className="np-btn primary grow"
          disabled={loading || selecting || listing === undefined}
          onClick={() => void handleSelectCurrent()}
        >
          {selecting ? '正在打开…' : '选这个文件夹'}
        </button>
      </div>
    </div>
  )
}
