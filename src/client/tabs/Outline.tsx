/**
 * 「大纲」 tab: chapter list with status/deviation chips; the selected chapter
 * expands side-by-side plan vs actual summary.
 * @module dsh-novel-panel/client/tabs/Outline
 */
import type { ChapterInfo, OutlineRow, StoryState } from '../../shared/protocol'
import { wanWords } from '../parts'

function statusChip(ch: ChapterInfo, row: OutlineRow | undefined): { cls: string; text: string } | undefined {
  if (row?.deviation !== undefined && row.deviation !== '') return { cls: 'warn', text: '有出入' }
  if (ch.status === 'error') return { cls: 'bad', text: '出错' }
  if (ch.status === 'analyzing') return { cls: 'mute', text: '分析中' }
  if (ch.status === 'new' || ch.status === 'changed' || ch.status === 'stale' || ch.status === 'queued') {
    return { cls: 'warn', text: '待分析' }
  }
  if (row !== undefined) return { cls: 'ok', text: '已对' }
  return undefined
}

export function OutlineTab({
  story,
  n,
  onPickChapter,
}: {
  story: StoryState
  n: number
  onPickChapter(c: number): void
}) {
  const { chapters, outline } = story

  if (chapters.length === 0) {
    return <p className="np-muted">还没有章节。</p>
  }

  return (
    <>
      <p className="np-note">点一章看「计划」和「实际」。</p>
      <ul className="np-olist">
        {chapters.map((ch) => {
          const row = outline.find((o) => o.c === ch.n)
          const sel = ch.n === n
          const chip = statusChip(ch, row)
          return (
            <li key={ch.n} className={sel ? 'sel' : ''}>
              <button type="button" className="orow" onClick={() => onPickChapter(ch.n)}>
                <span className="np-cn">{ch.n}</span>
                <span>{ch.title}</span>
                {chip !== undefined ? <span className={`np-st ${chip.cls}`}>{chip.text}</span> : <span />}
                <span className="wc">{wanWords(ch.chars)}万</span>
              </button>
              {sel ? (
                row !== undefined ? (
                  <>
                    <div className="np-pv">
                      <div>
                        <div className="np-lab">计划（大纲）</div>
                        {row.plan !== '' ? row.plan : <span className="np-muted">大纲没有这一章的计划。</span>}
                      </div>
                      <div>
                        <div className="np-lab">实际（AI 摘要）</div>
                        {row.actual !== '' ? row.actual : <span className="np-muted">还没有分析摘要。</span>}
                      </div>
                    </div>
                    {row.deviation !== undefined && row.deviation !== '' ? (
                      <div className="np-pv-dev">出入：{row.deviation}</div>
                    ) : null}
                  </>
                ) : (
                  <p className="np-note" style={{ padding: '4px 2px 10px' }}>
                    分析后这里会并排显示这一章的大纲和正文摘要。
                  </p>
                )
              ) : null}
            </li>
          )
        })}
      </ul>
    </>
  )
}
