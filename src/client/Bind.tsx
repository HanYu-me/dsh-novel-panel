/**
 * Unbound workspace view: lists already-bound books for quick switching,
 * detected novel candidates to bind, and an entry point to the folder browser.
 * @module dsh-novel-panel/client/Bind
 */
import { useState } from 'react'
import type { BindCandidate, BookSummary } from '../shared/protocol'
import { bindBook, selectBook } from './api'
import { wanWords } from './parts'

function lastSegment(path: string): string {
  const clean = path.replace(/[\\/]+$/, '')
  if (clean === '') return path
  const idx = Math.max(clean.lastIndexOf('/'), clean.lastIndexOf('\\'))
  return idx >= 0 ? clean.slice(idx + 1) || clean : clean
}

export function BindView({
  sessionId,
  cwd,
  folder,
  candidates,
  books,
  onOpenBrowser,
  onError,
}: {
  sessionId: string
  cwd?: string
  folder?: string
  candidates: BindCandidate[]
  books: BookSummary[]
  onOpenBrowser: () => void
  onError(message: string): void
}) {
  const [busyKey, setBusyKey] = useState<string | undefined>(undefined)

  const handleBind = (candidate: BindCandidate): void => {
    setBusyKey(candidate.root)
    void bindBook(sessionId, candidate)
      .catch((error: unknown) => onError(error instanceof Error ? error.message : String(error)))
      .finally(() => setBusyKey(undefined))
  }

  const handleOpenBook = (root: string): void => {
    setBusyKey(root)
    void selectBook(sessionId, root)
      .catch((error: unknown) => onError(error instanceof Error ? error.message : String(error)))
      .finally(() => setBusyKey(undefined))
  }

  const hasFolder = folder !== undefined && folder !== ''

  return (
    <div className="np-bind-wrap">
      <div className="np-bind-head">
        <h3>故事面板</h3>
        {hasFolder ? (
          <p className="np-note" style={{ marginTop: 4 }}>
            当前选择：<span className="np-code">{folder}</span>
          </p>
        ) : (
          <>
            <p className="np-muted">
              当前工作区还没有绑定小说。
              <br />
              {candidates.length > 0
                ? '选下面找到的文件夹绑定后，面板会读取大纲、设定和章节。'
                : '可以选择已绑定的小说，或打开小说所在的文件夹。'}
            </p>
            {cwd !== undefined && cwd !== '' ? (
              <p className="np-note" style={{ marginTop: 6 }}>
                当前路径：<span className="np-code">{cwd}</span>
              </p>
            ) : null}
          </>
        )}
      </div>

      {books.length > 0 ? (
        <div className="np-blk">
          <div className="np-lab">已绑定的小说</div>
          <div className="np-bound-list">
            {books.map((b) => (
              <button
                key={b.root}
                type="button"
                className="np-bound-card"
                disabled={busyKey !== undefined}
                onClick={() => handleOpenBook(b.root)}
              >
                <div className="np-bound-top">
                  <span className="np-bound-title">{b.title}</span>
                  <span className="np-pop-genre">{b.genre || '未设'}</span>
                  <span className="np-bound-go">{busyKey === b.root ? '正在打开…' : '打开'}</span>
                </div>
                <div className="np-bound-meta">
                  <span>
                    {b.chapters} 章 · {wanWords(b.words)} 万字
                  </span>
                  <span>
                    已分析 {b.analyzed}/{b.chapters}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <div className="np-blk">
        <div className="np-lab">
          {hasFolder ? `在「${lastSegment(folder)}」里找到的` : '在当前工作区里找到的'}
        </div>

        {candidates.length === 0 ? (
          hasFolder ? (
            <div className="np-explain">
              <span>这个文件夹里没找到章节文件（至少三个「第X章」这样命名的文件）。</span>
            </div>
          ) : (
            <div className="np-explain">
              <span>还没有发现包含章节的文件夹。</span>
              <span>你可以点击下方「打开其他文件夹…」选择小说目录，或直接在中间对话框对 AI 说「绑定这本书」。</span>
            </div>
          )
        ) : (
          candidates.map((cand) => {
            const busy = busyKey === cand.root
            return (
              <div className="np-cand" key={cand.root}>
                <div className="np-cand-top">
                  <h4>{cand.title}</h4>
                  <button
                    type="button"
                    className="np-btn primary sm"
                    disabled={busyKey !== undefined}
                    onClick={() => handleBind(cand)}
                  >
                    {busy ? '正在绑定…' : '绑定这本书'}
                  </button>
                </div>
                <div className="np-cand-meta">
                  <span>
                    章节目录：<span className="np-code">{cand.chapterDir}</span> · {cand.chapterCount} 章
                  </span>
                  {cand.sample.length > 0 ? (
                    <span className="np-cand-files">示例：{cand.sample.slice(0, 4).join('、')}</span>
                  ) : null}
                  {cand.outlineFile !== undefined ? (
                    <span>
                      大纲：<span className="np-code">{cand.outlineFile}</span>
                    </span>
                  ) : null}
                  {cand.styleFile !== undefined ? (
                    <span>
                      文风：<span className="np-code">{cand.styleFile}</span>
                    </span>
                  ) : null}
                  {cand.settingFiles.length > 0 ? (
                    <span>
                      设定：<span className="np-code">{cand.settingFiles.join('、')}</span>
                    </span>
                  ) : null}
                  {cand.ignore.length > 0 ? (
                    <span className="np-note">
                      忽略：<span className="np-code">{cand.ignore.join('、')}</span>
                    </span>
                  ) : null}
                </div>
              </div>
            )
          })
        )}
      </div>

      <div className="np-bind-foot">
        <button type="button" className="np-btn" disabled={busyKey !== undefined} onClick={onOpenBrowser}>
          打开其他文件夹…
        </button>
      </div>
    </div>
  )
}
