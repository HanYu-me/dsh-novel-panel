/**
 * 「时间线」 tab: explanation box and story-time points per chapter.
 * @module dsh-novel-panel/client/tabs/Timeline
 */
import type { StoryState } from '../../shared/protocol'
import { SourceTag } from '../parts'

export function TimelineTab({
  story,
  n,
  onPickChapter,
}: {
  story: StoryState
  n: number
  onPickChapter(c: number): void
}) {
  const { timeline } = story

  return (
    <>
      <div className="np-explain">
        <span>
          <b>时间线</b>记故事里过到哪一天：从正文里的节气、月份、星期认出来，再和设定里定下的日期对照。前后矛盾或间隔对不上，会进「问题」。
        </span>
      </div>

      {timeline.length === 0 ? (
        <p className="np-muted">分析章节后，这里会列出故事内的时间线。</p>
      ) : (
        <ul className="np-tl">
          {timeline.map((pt) => {
            const isNow = pt.c === n
            const isLater = pt.c > n
            return (
              <li key={`${pt.c}-${pt.label}`} className={`${isNow ? 'now' : ''} ${isLater ? 'later' : ''}`.trim()}>
                <button
                  type="button"
                  className="np-cbtn"
                  title="跳到这一章"
                  onClick={() => onPickChapter(pt.c)}
                >
                  {pt.c === 0 ? '前史' : `第${pt.c}章`}
                </button>
                <span>
                  {pt.label}
                  {pt.anchors.length > 0 ? <span className="d"> {pt.anchors.join(' · ')}</span> : null}
                </span>
                <SourceTag source={pt.s} />
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}
