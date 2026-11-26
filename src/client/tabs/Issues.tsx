/**
 * 「问题」 tab: issues to decide (put draft into composer or close),
 * new AI-recorded facts to spot-check (confirm, edit, or remove), and resolved log.
 * @module dsh-novel-panel/client/tabs/Issues
 */
import { useState } from 'react'
import type { EditRequest, StoryState } from '../../shared/protocol'

export function IssuesTab({
  story,
  onPutDraft,
  onEdit,
}: {
  story: StoryState
  onPutDraft(text: string): void
  onEdit(req: EditRequest, successToast?: string): Promise<boolean>
}) {
  const { issues, facts, resolved, book } = story
  const [editingFactId, setEditingFactId] = useState<string | undefined>(undefined)
  const [factValue, setFactValue] = useState('')

  const saveFact = (id: string): void => {
    const v = factValue.trim()
    if (v === '') return
    void onEdit({ op: 'item.edit', root: book.root, id, v }, '已修改并上锁').then((ok) => {
      if (ok) setEditingFactId(undefined)
    })
  }

  return (
    <>
      <div className="np-lab">要你拍板 · {issues.length}</div>
      <div className="np-decide">
        {issues.length === 0 ? (
          <p className="np-muted">没有要拍板的事。</p>
        ) : (
          issues.map((iss) => (
            <div className="np-dec" key={iss.id}>
              <div className="h">{iss.title}</div>
              <div className="d">{iss.detail}</div>
              <div className="a">
                <button type="button" className="np-btn sm put" onClick={() => onPutDraft(iss.draft)}>
                  放进对话框
                </button>
                <button
                  type="button"
                  className="np-btn sm"
                  onClick={() =>
                    void onEdit(
                      { op: 'issue.close', root: book.root, id: iss.id },
                      '已标记解决，写作 AI 下一轮不会再带上这条',
                    )
                  }
                >
                  已解决
                </button>
                <span className="src2">{iss.from}</span>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="np-lab" style={{ marginTop: 4 }}>
        AI 刚记下的事实 · 可抽查
      </div>
      {facts.length === 0 ? (
        <p className="np-muted">都看过了。</p>
      ) : (
        facts.map((f) => {
          const isEd = editingFactId === f.id
          return (
            <div className="np-q" key={f.id}>
              <div className="k">{f.kind}</div>
              {isEd ? (
                <input
                  value={factValue}
                  aria-label="修改这条事实"
                  onChange={(e) => setFactValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') saveFact(f.id)
                    if (e.key === 'Escape') setEditingFactId(undefined)
                  }}
                  autoFocus
                />
              ) : (
                <div className="t">{f.text}</div>
              )}
              <div className="a">
                {isEd ? (
                  <>
                    <button type="button" className="np-btn sm ok" onClick={() => saveFact(f.id)}>
                      保存
                    </button>
                    <button type="button" className="np-btn sm" onClick={() => setEditingFactId(undefined)}>
                      取消
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      className="np-btn sm ok"
                      onClick={() => void onEdit({ op: 'fact.confirm', root: book.root, id: f.id }, '已确认')}
                    >
                      对
                    </button>
                    <button
                      type="button"
                      className="np-btn sm"
                      onClick={() => {
                        setEditingFactId(f.id)
                        setFactValue(f.text)
                      }}
                    >
                      改
                    </button>
                    <button
                      type="button"
                      className="np-btn sm"
                      onClick={() =>
                        void onEdit(
                          { op: 'item.remove', root: book.root, id: f.id },
                          '已从设定库删掉，这一章重新分析时不会再记',
                        )
                      }
                    >
                      不对
                    </button>
                  </>
                )}
              </div>
            </div>
          )
        })
      )}

      <div className="np-lab" style={{ marginTop: 4 }}>
        已解决 · {resolved.length}
      </div>
      {resolved.length === 0 ? (
        <p className="np-muted">还没有已解决的记录。</p>
      ) : (
        <ul className="np-done">
          {resolved.map((item, idx) => (
            <li key={`${idx}-${item}`}>{item}</li>
          ))}
        </ul>
      )}
    </>
  )
}
