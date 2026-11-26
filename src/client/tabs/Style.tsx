/**
 * 「文风」 tab: per-chapter style rule checks, short-run bar chart across
 * chapters, and a button to put a style-check draft into the composer.
 * @module dsh-novel-panel/client/tabs/Style
 */
import type { StoryState } from '../../shared/protocol'
import { chapterAt } from '../parts'

export function StyleTab({
  story,
  n,
  onPutDraft,
}: {
  story: StoryState
  n: number
  onPutDraft(text: string): void
}) {
  const { chapters, book } = story
  const ch = chapterAt(chapters, n)

  if (ch === undefined) {
    return <p className="np-muted">还没有章节可检查。</p>
  }

  const st = ch.style
  const hasStyleFile = book.styleFile !== undefined && book.styleFile !== ''

  const rows: { name: string; value: string; kind: '规则' | '规则+AI' | 'AI'; cls: 'ok' | 'warn' | 'mute' }[] = [
    {
      name: '段落 80–160 字',
      value: `${st.long} / ${st.paras} 段超过 160 字`,
      kind: '规则',
      cls: st.long > 20 ? 'warn' : 'ok',
    },
    {
      name: '连续短句不超过 3 句',
      value: `${st.shortRuns} 处连续 4 句以上 10 字内`,
      kind: '规则',
      cls: st.shortRuns >= 8 ? 'warn' : 'ok',
    },
    {
      name: '顶真接龙，全章最多一次',
      value: `疑似 ${st.chained} 处`,
      kind: '规则',
      cls: st.chained > 1 ? 'warn' : 'ok',
    },
    {
      name: '叙述者解读动作',
      value: `「像是」${st.seemsLike} 处；其余要 AI 判断`,
      kind: '规则+AI',
      cls: 'ok',
    },
    { name: '英文直译腔', value: '按需检查', kind: 'AI', cls: 'mute' },
    { name: '因果链式感官描写', value: '按需检查', kind: 'AI', cls: 'mute' },
  ]

  const maxShort = Math.max(8, ...chapters.map((c) => c.style.shortRuns))
  const width = 348
  const count = chapters.length
  const gap = count > 1 ? Math.min(4, Math.max(1.5, (width * 0.25) / (count - 1))) : 0
  const bw = Math.max(3, (width - gap * Math.max(0, count - 1)) / Math.max(1, count))
  const labelIndexes = new Set<number>([0, Math.floor((count - 1) / 3), Math.floor(((count - 1) * 2) / 3), count - 1])

  const draft = hasStyleFile
    ? `按《文风规范》第二节的修稿清单，把第 ${n} 章「${ch.title}」过一遍。先列出要改的地方，我看过再改。`
    : `按通用文风检查，把第 ${n} 章「${ch.title}」过一遍。先列出要改的地方，我看过再改。`

  return (
    <>
      <div className="np-lab">
        第 {n} 章 · {hasStyleFile ? `按《${book.styleFile}》` : '通用文风规则'}
      </div>

      {rows.map((r) => (
        <div className="np-srow" key={r.name}>
          <span>{r.name}</span>
          <span className={`np-st ${r.cls}`}>{r.kind}</span>
          <span className="v">{r.value}</span>
        </div>
      ))}

      <div className="np-lab" style={{ marginTop: 6 }}>
        连续短句，逐章（处）
      </div>
      <div className="np-svgbox">
        <svg viewBox={`0 0 ${width} 98`} role="img" aria-label={`各章连续短句处数，当前第${n}章`}>
          {chapters.map((c, idx) => {
            const v = c.style.shortRuns
            const h = Math.max(2, (v / maxShort) * 64)
            const x = idx * (bw + gap)
            const y = 78 - h
            const isCur = c.n === n
            return (
              <g key={c.n}>
                <rect
                  x={x.toFixed(1)}
                  y={y.toFixed(1)}
                  width={bw.toFixed(1)}
                  height={h.toFixed(1)}
                  rx="2"
                  fill={isCur ? 'var(--np-accent)' : 'var(--np-line-2)'}
                />
                {isCur ? (
                  <text
                    x={(x + bw / 2).toFixed(1)}
                    y={(y - 4).toFixed(1)}
                    textAnchor="middle"
                    fontSize="11"
                    fill="var(--np-accent)"
                    fontWeight="600"
                  >
                    {v}
                  </text>
                ) : null}
                {labelIndexes.has(idx) ? (
                  <text x={(x + bw / 2).toFixed(1)} y="94" textAnchor="middle" fontSize="10.5" fill="var(--np-ink-3)">
                    {c.n}
                  </text>
                ) : null}
              </g>
            )
          })}
        </svg>
      </div>

      <p className="np-note">脚本按标点和字数粗算，对白里的短句也会算进去。</p>
      <button type="button" className="np-btn put" onClick={() => onPutDraft(draft)}>
        让 AI {hasStyleFile ? '按修稿清单' : '按通用文风'}过一遍第 {n} 章
      </button>
    </>
  )
}
