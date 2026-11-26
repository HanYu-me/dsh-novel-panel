/**
 * 「总览」 tab: chapter status strip, story progress, main characters,
 * milestone track, two mini cards, and top issues to decide.
 * @module dsh-novel-panel/client/tabs/Home
 */
import { valueAt, type ChapterStatus, type StoryState } from '../../shared/protocol'
import { chapterAt, wanWords, type TabId } from '../parts'

function stripClass(status: ChapterStatus, c: number, n: number): string {
  if (c > n) return 'later'
  if (status === 'analyzing') return 'analyzing'
  if (status === 'error') return 'bad'
  if (status === 'new' || status === 'changed' || status === 'stale' || status === 'queued') return 'warn'
  return ''
}

function progressAt(progress: Record<number, string>, n: number): string {
  if (progress[n] !== undefined) return progress[n]!
  let bestKey = -1
  for (const keyStr of Object.keys(progress)) {
    const k = Number(keyStr)
    if (Number.isFinite(k) && k <= n && k > bestKey) bestKey = k
  }
  return bestKey >= 0 ? (progress[bestKey] ?? '') : ''
}

export function HomeTab({
  story,
  n,
  onPickChapter,
  onSwitchTab,
  onPutDraft,
}: {
  story: StoryState
  n: number
  onPickChapter(c: number): void
  onSwitchTab(tab: TabId): void
  onPutDraft(text: string): void
}) {
  const { chapters, people, milestones, foreshadow, issues, progress } = story
  const upToN = chapters.filter((c) => c.n <= n)
  const wordsUpToN = upToN.reduce((sum, c) => sum + c.chars, 0)
  const nextChapter = chapters.find((c) => c.n > n)
  const lastN = chapters[chapters.length - 1]?.n ?? 0

  const mainPeople = people.filter((p) => p.main)
  const firstMain = mainPeople[0]
  const numAttr = firstMain?.attrs.find((a) => a.type === '数字')
  const numVal = numAttr !== undefined ? valueAt(numAttr.h, n) : undefined
  const eventsInN = people.reduce((count, p) => count + p.events.filter((e) => e.c === n).length, 0)

  const openForeshadow = foreshadow.filter((f) => f.planted <= n && (f.resolved === undefined || f.resolved > n))
  const storySummary = progressAt(progress, n)


  return (
    <>
      {chapters.length > 0 ? (
        <div className="np-blk">
          <div className="np-prog">
            <span>
              <b>
                {upToN.length} / {chapters.length} 章
              </b>{' '}
              · {wanWords(wordsUpToN)} 万字
            </span>
            <span>
              {n === lastN || nextChapter === undefined
                ? `已到最新第 ${lastN} 章`
                : `下一章：第 ${nextChapter.n} 章「${nextChapter.title}」`}
            </span>
          </div>
          <div className="np-strip">
            {chapters.map((ch) => {
              const cls = stripClass(ch.status, ch.n, n)
              const cur = ch.n === n ? ' cur' : ''
              return (
                <button
                  key={ch.n}
                  type="button"
                  className={`${cls}${cur}`.trim()}
                  title={`第${ch.n}章 ${ch.title}`}
                  onClick={() => onPickChapter(ch.n)}
                >
                  {ch.n}
                </button>
              )
            })}
          </div>
        </div>
      ) : (
        <p className="np-muted">还没有识别到章节。</p>
      )}

      <div className="np-blk">
        <div className="np-lab">故事到哪了</div>
        {storySummary !== '' ? (
          <p className="np-story">{storySummary}</p>
        ) : (
          <p className="np-muted">
            {chapters.length > 0
              ? `第 ${n} 章「${chapterAt(chapters, n)?.title ?? ''}」还没有分析摘要。`
              : '分析章节后，这里会显示故事进展。'}
          </p>
        )}
      </div>

      <div className="np-blk">
        <div className="np-lab">主要人物此刻</div>
        {mainPeople.length === 0 ? (
          <p className="np-muted">还没有设置主要人物。</p>
        ) : (
          <div className="np-who3">
            {mainPeople.map((p) => {
              if (n < p.from) {
                return (
                  <div key={p.name}>
                    <b>{p.name}</b>
                    <span>未出场</span>
                  </div>
                )
              }
              const latest = valueAt(p.events, n)
              return (
                <div key={p.name}>
                  <b>{p.name}</b>
                  <span>{latest !== undefined ? latest.v : '—'}</span>
                </div>
              )
            })}
          </div>
        )}
      </div>

      <div className="np-blk">
        <div className="np-lab">主线</div>
        {milestones.length === 0 ? (
          <p className="np-muted">大纲里还没有主线节点。</p>
        ) : (
          <>
            <div className="np-track">
              <svg viewBox="0 0 348 24" role="img" aria-label="主线节点进度">
                <line x1="14" y1="12" x2="334" y2="12" stroke="var(--np-line-2)" strokeWidth="2" />
                {milestones.map((m, i) => {
                  const x = milestones.length <= 1 ? 174 : 14 + (i * 320) / (milestones.length - 1)
                  const done = m.reached !== undefined && m.reached <= n
                  return (
                    <circle key={m.id} cx={x} cy="12" r="6" fill={done ? 'var(--np-accent)' : 'var(--np-surface)'} stroke={done ? 'var(--np-accent)' : 'var(--np-line-2)'} strokeWidth="2">
                      <title>{`${m.title} · ${done ? `第${m.reached}章写到` : m.plan !== '' ? `计划第${m.plan}章` : '未定'}`}</title>
                    </circle>
                  )
                })}
              </svg>
            </div>
            {(() => {
              const reached = milestones.filter((m) => m.reached !== undefined && m.reached <= n)
              const last = reached[reached.length - 1]
              const next = milestones.find((m) => m.reached === undefined || m.reached > n)
              return (
                <p className="np-muted">
                  {last !== undefined ? `已写到「${last.title}」（第 ${last.reached} 章）` : '还没写到任何主线节点'}
                  {next !== undefined ? ` · 下一个「${next.title}」${next.plan !== '' ? `（计划第 ${next.plan} 章）` : ''}` : ' · 主线节点都写到了'}
                </p>
              )
            })()}
          </>
        )}
      </div>

      <div className="np-mini">
        {firstMain !== undefined && numAttr !== undefined ? (
          <div>
            <span className="np-lab">
              {firstMain.name} · {numAttr.k}
            </span>
            {numVal !== undefined ? (
              <>
                <span className="big">{numVal.v}</span>
                <span>{numVal.c === 0 ? '前史' : `第 ${numVal.c} 章`}</span>
              </>
            ) : (
              <span>还没有记录</span>
            )}
          </div>
        ) : (
          <div>
            <span className="np-lab">第 {n} 章事件</span>
            <span className="big">{eventsInN}</span>
            <span>本章记下的人物事件</span>
          </div>
        )}

        <div>
          <span className="np-lab">没收的伏笔</span>
          <span className="big">{openForeshadow.length}</span>
          <span>
            {openForeshadow.length > 0
              ? openForeshadow.map((f) => f.title.replace(/（.*）/, '')).join('、')
              : '无'}
          </span>
        </div>
      </div>

      <div className="np-blk">
        <div className="np-lab">要你拍板 · {issues.length}</div>
        <div className="np-decide">
          {issues.length === 0 ? (
            <p className="np-muted">没有要拍板的事。</p>
          ) : (
            <>
              {issues.slice(0, 3).map((iss) => (
                <div className="np-dec" key={iss.id}>
                  <div className="h">{iss.title}</div>
                  <div className="d">{iss.detail}</div>
                  <div className="a">
                    <button type="button" className="np-btn sm put" onClick={() => onPutDraft(iss.draft)}>
                      放进对话框
                    </button>
                    <span className="src2">{iss.from}</span>
                  </div>
                </div>
              ))}
              {issues.length > 3 ? (
                <button type="button" className="np-btn sm" onClick={() => onSwitchTab('issue')}>
                  还有 {issues.length - 3} 条，去「问题」
                </button>
              ) : null}
            </>
          )}
        </div>
      </div>
    </>
  )
}
