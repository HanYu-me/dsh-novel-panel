/**
 * 「里程碑」 tab: main plot milestones (plan vs reached) and foreshadowing
 * tracking with add and resolve actions.
 * @module dsh-novel-panel/client/tabs/Milestones
 */
import { useEffect, useState, type FormEvent } from 'react'
import type { EditRequest, Foreshadow, StoryState } from '../../shared/protocol'
import { SourceTag } from '../parts'

function foreshadowStatus(f: Foreshadow, n: number): { cls: 'ok' | 'warn' | 'bad'; text: string } {
  if (f.resolved !== undefined && f.resolved <= n) return { cls: 'ok', text: '已收' }
  if (n - f.planted >= 8) return { cls: 'bad', text: '断了' }
  return { cls: 'warn', text: '未收' }
}

export function MilestonesTab({
  story,
  n,
  onEdit,
}: {
  story: StoryState
  n: number
  onEdit(req: EditRequest, successToast?: string): Promise<boolean>
}) {
  const { milestones, foreshadow, book, chapters } = story
  const lastN = chapters[chapters.length - 1]?.n ?? Math.max(1, n)

  const [adding, setAdding] = useState(false)
  const [title, setTitle] = useState('')
  const [detail, setDetail] = useState('')
  const [plantedC, setPlantedC] = useState(String(n || 1))

  useEffect(() => {
    setPlantedC(String(n || 1))
  }, [n])

  const visibleForeshadow = foreshadow.filter((f) => f.planted <= n)

  const handleAdd = (e: FormEvent): void => {
    e.preventDefault()
    const t = title.trim()
    if (t === '') return
    const rawC = Number(plantedC)
    const c = Number.isFinite(rawC) ? Math.min(Math.max(lastN, 1), Math.max(1, Math.floor(rawC))) : Math.max(1, n)
    void onEdit(
      { op: 'foreshadow.add', root: book.root, title: t, detail: detail.trim(), c },
      '已记进里程碑，并上锁',
    ).then((ok) => {
      if (!ok) return
      setTitle('')
      setDetail('')
      setAdding(false)
    })
  }

  return (
    <>
      <div className="np-explain">
        <span>
          <b>主线节点</b>是大纲里计划好的关键转折，这里看它们在哪一章真正写到。
        </span>
        <span>
          <b>伏笔</b>是前面埋下、后面要交代的事。埋了一直没交代的会进「问题」提醒你。
        </span>
      </div>

      <div className="np-lab">主线节点 · 计划章 → 实际章</div>
      {milestones.length === 0 ? (
        <p className="np-muted">大纲里还没有主线节点。</p>
      ) : (
        milestones.map((m) => {
          const reached = m.reached !== undefined && m.reached <= n
          return (
            <div className="np-ms" key={m.id}>
              <span>{m.title}</span>
              <span className={`np-st ${reached ? 'ok' : 'mute'}`}>{reached ? '已写到' : '未到'}</span>
              <span className="v">
                <span>
                  {m.plan !== '' ? `计划第 ${m.plan} 章` : '计划未定'}
                  {reached ? `，实际第 ${m.reached} 章` : ''}
                </span>
              </span>
            </div>
          )
        })
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 8 }}>
        <span className="np-lab">伏笔 · 埋下 → 交代</span>
        <button type="button" className="np-btn sm" onClick={() => setAdding((v) => !v)}>
          {adding ? '收起' : '＋ 记一条伏笔'}
        </button>
      </div>

      {adding ? (
        <form className="np-form" onSubmit={handleAdd}>
          <label>
            埋在第几章
            <input type="number" min={1} max={Math.max(lastN, 1)} value={plantedC} onChange={(e) => setPlantedC(e.target.value)} />
          </label>
          <label>
            标题
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="比如：父亲的降压药" required />
          </label>
          <label className="full">
            说明
            <input value={detail} onChange={(e) => setDetail(e.target.value)} placeholder="埋下的是什么、打算后面怎么收" />
          </label>
          <div className="act">
            <button type="button" className="np-btn sm" onClick={() => setAdding(false)}>
              取消
            </button>
            <button type="submit" className="np-btn sm ok">
              添加
            </button>
          </div>
        </form>
      ) : null}

      {visibleForeshadow.length === 0 ? (
        <p className="np-muted">截至第 {n} 章还没有伏笔记录。</p>
      ) : (
        visibleForeshadow.map((f) => {
          const st = foreshadowStatus(f, n)
          const resolvedByN = f.resolved !== undefined && f.resolved <= n
          return (
            <div className="np-ms" key={f.id}>
              <span>{f.title}</span>
              <span className={`np-st ${st.cls}`}>{st.text}</span>
              <span className="v">
                <span>
                  第 {f.planted} 章埋下
                  {resolvedByN ? ` → 第 ${f.resolved} 章交代` : ''}
                  {f.detail !== '' ? ` · ${f.detail}` : ''}
                  {f.note !== undefined && f.note !== '' ? `（${f.note}）` : ''}
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <SourceTag source={f.s} />
                  {!resolvedByN ? (
                    <button
                      type="button"
                      className="np-btn sm ok"
                      onClick={() =>
                        void onEdit(
                          { op: 'foreshadow.resolve', root: book.root, id: f.id, c: n },
                          `已标为第 ${n} 章交代`,
                        )
                      }
                    >
                      已交代
                    </button>
                  ) : null}
                </span>
              </span>
            </div>
          )
        })
      )}

      <p className="np-note">也可以在对话框里说「第 N 章埋一条：……，打算第 M 章交代」。</p>
    </>
  )
}
