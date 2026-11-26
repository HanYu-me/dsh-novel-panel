/**
 * 「关系」 tab: interactive SVG relationship graph (two-line edge labels:
 * social + directional emotions) and merged per-layer history with inline edits.
 * @module dsh-novel-panel/client/tabs/Relations
 */
import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { valueAt, type EditRequest, type Entry, type Person, type Relation, type StoryState } from '../../shared/protocol'
import { SourceTag } from '../parts'

type Point = readonly [number, number]

/**
 * A star around the person with the most relations (usually the protagonist):
 * edges from the centre fan out, so their two-line labels do not meet.
 */
function layoutNodes(names: string[], relations: readonly Relation[]): { positions: Map<string, Point>; hub?: string } {
  const positions = new Map<string, Point>()
  const degree = new Map<string, number>()
  for (const r of relations) {
    degree.set(r.a, (degree.get(r.a) ?? 0) + 1)
    degree.set(r.b, (degree.get(r.b) ?? 0) + 1)
  }
  const hub = [...names].sort((x, y) => (degree.get(y) ?? 0) - (degree.get(x) ?? 0))[0]
  if (hub === undefined) return { positions }
  const cx = 174
  const cy = 138
  positions.set(hub, [cx, cy])
  const outer = names.filter((name) => name !== hub)
  const count = outer.length
  outer.forEach((name, idx) => {
    const angle = count === 1 ? -Math.PI / 2 : count === 2 ? (idx === 0 ? (-Math.PI * 5) / 6 : -Math.PI / 6) : -Math.PI / 2 + (2 * Math.PI * idx) / count
    positions.set(name, [Math.round(cx + 118 * Math.cos(angle)), Math.round(cy + 118 * Math.sin(angle))])
  })
  return { positions, hub }
}

/** Labels on the graph stay short; the full text is in the history below. */
function clip(text: string, max: number): string {
  return text.length > max ? `${text.slice(0, max)}…` : text
}

/** The feelings on an edge, one line per person (「周 放心」 is what 周 feels); one line when they match. */
function emoLine(shortA: string, shortB: string, ab?: Entry, ba?: Entry): string[] {
  const a = clip(ab?.v ?? '', 5)
  const b = clip(ba?.v ?? '', 5)
  if (a !== '' && b !== '' && a === b) return [`互相 ${a}`]
  return [b !== '' ? `${shortB} ${b}` : '', a !== '' ? `${shortA} ${a}` : ''].filter((line) => line !== '')
}

function distToSegment(px: number, py: number, x1: number, y1: number, x2: number, y2: number): { dist: number; t: number } {
  const dx = x2 - x1
  const dy = y2 - y1
  const lenSq = dx * dx + dy * dy
  if (lenSq === 0) return { dist: Math.hypot(px - x1, py - y1), t: 0 }
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq))
  return { dist: Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy)), t }
}

function edgeGeometry(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  otherNodes: Point[],
): { path: string; labelX: number; labelY: number } {
  let blocked = false
  for (const [nx, ny] of otherNodes) {
    const { dist, t } = distToSegment(nx, ny, x1, y1, x2, y2)
    if (t > 0.12 && t < 0.88 && dist < 30) {
      blocked = true
      break
    }
  }
  if (!blocked) {
    return {
      path: `M ${x1} ${y1} L ${x2} ${y2}`,
      labelX: (x1 + x2) / 2,
      labelY: (y1 + y2) / 2 - 4,
    }
  }
  const mx = (x1 + x2) / 2
  const my = (y1 + y2) / 2
  const dx = x2 - x1
  const dy = y2 - y1
  const len = Math.hypot(dx, dy) || 1
  const offset = 52
  const cx = mx - (dy / len) * offset
  const cy = my + (dx / len) * offset
  return {
    path: `M ${x1} ${y1} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2} ${y2}`,
    labelX: 0.25 * x1 + 0.5 * cx + 0.25 * x2,
    labelY: 0.25 * y1 + 0.5 * cy + 0.25 * y2 - 4,
  }
}

function personLookup(people: readonly Person[], name: string): Person {
  return (
    people.find((p) => p.name === name) ?? {
      name,
      short: name.slice(0, 1),
      aliases: [],
      meta: '',
      from: 0,
      main: false,
      offstage: false,
      persona: [],
      attrs: [],
      events: [],
    }
  )
}

export function RelationsTab({
  story,
  n,
  onPickChapter,
  onEdit,
}: {
  story: StoryState
  n: number
  onPickChapter(c: number): void
  onEdit(req: EditRequest, successToast?: string): Promise<boolean>
}) {
  const { people, relations, chapters, book } = story
  const firstN = chapters[0]?.n ?? 1
  const lastN = chapters[chapters.length - 1]?.n ?? Math.max(1, n)

  const [selectedId, setSelectedId] = useState<string>(() => relations[0]?.id ?? '')
  const [addingChange, setAddingChange] = useState(false)
  const [editingEntryId, setEditingEntryId] = useState<string | undefined>(undefined)
  const [editValue, setEditValue] = useState('')

  // Add change form
  const [formChapter, setFormChapter] = useState(String(n || 1))
  const [formLayer, setFormLayer] = useState<'social' | 'ba' | 'ab'>('social')
  const [formValue, setFormValue] = useState('')
  const [formWhy, setFormWhy] = useState('')

  useEffect(() => {
    setFormChapter(String(n || 1))
  }, [n])

  const graphNodes = useMemo(() => {
    const names = new Set<string>()
    for (const r of relations) {
      names.add(r.a)
      names.add(r.b)
    }
    return [...names]
      .map((name) => personLookup(people, name))
      .sort((a, b) => Number(b.main) - Number(a.main) || a.from - b.from)
  }, [people, relations])

  const { positions: posMap, hub } = useMemo(() => layoutNodes(graphNodes.map((p) => p.name), relations), [graphNodes, relations])

  const isVisible = (r: Relation): boolean => {
    const pa = personLookup(people, r.a)
    const pb = personLookup(people, r.b)
    return n >= Math.max(pa.from, pb.from)
  }

  const selectedRel = relations.find((r) => r.id === selectedId) ?? relations.find(isVisible) ?? relations[0]

  useEffect(() => {
    if (selectedRel !== undefined && selectedRel.id !== selectedId) setSelectedId(selectedRel.id)
  }, [selectedRel, selectedId])

  if (relations.length === 0) {
    return <p className="np-muted">还没有人物关系记录。</p>
  }

  const handleSaveEntry = (entryId: string): void => {
    const v = editValue.trim()
    if (v === '') return
    void onEdit({ op: 'item.edit', root: book.root, id: entryId, v }, '已改，并上锁').then((ok) => {
      if (ok) setEditingEntryId(undefined)
    })
  }

  const handleAddChange = (e: FormEvent): void => {
    e.preventDefault()
    if (selectedRel === undefined) return
    const v = formValue.trim()
    if (v === '') return
    const rawC = Number(formChapter)
    const c = Number.isFinite(rawC) ? Math.min(Math.max(lastN, 1), Math.max(0, Math.floor(rawC))) : n
    void onEdit(
      {
        op: 'relation.add',
        root: book.root,
        a: selectedRel.a,
        b: selectedRel.b,
        layer: formLayer,
        c,
        v,
        why: formWhy.trim(),
      },
      '已记进 _设定/关系.md，带锁',
    ).then((ok) => {
      if (!ok) return
      setFormValue('')
      setFormWhy('')
      setAddingChange(false)
    })
  }

  const selA = selectedRel !== undefined ? personLookup(people, selectedRel.a) : undefined
  const selB = selectedRel !== undefined ? personLookup(people, selectedRel.b) : undefined
  const selVisible = selectedRel !== undefined && isVisible(selectedRel)

  const layers: { key: 'social' | 'ba' | 'ab'; label: string; cls: 'soc' | 'emo'; list: readonly Entry[] }[] =
    selectedRel !== undefined && selA !== undefined && selB !== undefined
      ? [
          { key: 'social', label: '人际', cls: 'soc', list: selectedRel.social },
          { key: 'ba', label: `${selB.short} → ${selA.short}`, cls: 'emo', list: selectedRel.ba },
          { key: 'ab', label: `${selA.short} → ${selB.short}`, cls: 'emo', list: selectedRel.ab },
        ]
      : []

  const historyRows: { e: Entry; label: string; cls: 'soc' | 'emo'; li: number; prev: string }[] = []
  layers.forEach((layer, li) => {
    let prev = ''
    for (const e of layer.list) {
      if (e.c <= n) historyRows.push({ e, label: layer.label, cls: layer.cls, li, prev })
      prev = e.v
    }
  })
  historyRows.sort((x, y) => x.e.c - y.e.c || x.li - y.li)

  return (
    <>
      <div className="np-svgbox">
        <svg className="np-rg" viewBox="0 0 348 300" role="img" aria-label={`截至第${n}章的人物关系图`}>
          {relations.map((r) => {
            if (!isVisible(r)) return null
            const p1 = posMap.get(r.a)
            const p2 = posMap.get(r.b)
            if (p1 === undefined || p2 === undefined) return null
            const otherPts = [...posMap.entries()]
              .filter(([name]) => name !== r.a && name !== r.b)
              .map(([, pt]) => pt)
            const geom = edgeGeometry(p1[0], p1[1], p2[0], p2[1], otherPts)
            // An edge from the centre carries its label nearer the outer person, away from the crowd at the centre.
            if (hub !== undefined && (r.a === hub || r.b === hub) && geom.path.includes(' L ')) {
              const [hx, hy] = r.a === hub ? p1 : p2
              const [ox, oy] = r.a === hub ? p2 : p1
              geom.labelX = hx + 0.5 * (ox - hx)
              geom.labelY = hy + 0.5 * (oy - hy)
            } else if (hub !== undefined) {
              // An edge between two outer people bows outward, its label at the top of the bow, clear of the centre.
              const centre = posMap.get(hub)
              if (centre !== undefined) {
                const mx = (p1[0] + p2[0]) / 2
                const my = (p1[1] + p2[1]) / 2
                const dx = mx - centre[0]
                const dy = my - centre[1]
                const len = Math.hypot(dx, dy) || 1
                const cx = mx + (dx / len) * 70
                const cy = my + (dy / len) * 70
                geom.path = `M ${p1[0]} ${p1[1]} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${p2[0]} ${p2[1]}`
                geom.labelX = 0.25 * p1[0] + 0.5 * cx + 0.25 * p2[0]
                geom.labelY = 0.25 * p1[1] + 0.5 * cy + 0.25 * p2[1] - 10
              }
            }
            geom.labelX = Math.min(Math.max(geom.labelX, 62), 286)
            geom.labelY = Math.min(Math.max(geom.labelY, 14), 276)
            const personA = personLookup(people, r.a)
            const personB = personLookup(people, r.b)
            const isPast = personA.offstage || personB.offstage
            const isSel = r.id === selectedRel?.id
            const so = valueAt(r.social, n)
            const ab = valueAt(r.ab, n)
            const ba = valueAt(r.ba, n)
            const emo = emoLine(personA.short, personB.short, ab, ba)
            // Centre the label block (one social line, one line per feeling) on its point.
            geom.labelY -= (emo.length * 13) / 2 - 4
            const selectEdge = (): void => {
              setSelectedId(r.id)
              setEditingEntryId(undefined)
              setAddingChange(false)
            }
            return (
              <g key={r.id}>
                <path className={`edge${isSel ? ' sel' : ''}${isPast ? ' past' : ''}`} d={geom.path} />
                <path className="hit" d={geom.path} onClick={selectEdge} />
                <g className={`elab${isSel ? ' sel' : ''}`} onClick={selectEdge}>
                  <text className="el1" x={geom.labelX} y={geom.labelY}>
                    {clip(so?.v ?? '', 8)}
                  </text>
                  {emo.map((line, i) => (
                    <text key={i} className="el2" x={geom.labelX} y={geom.labelY + 14 + i * 13}>
                      {line}
                    </text>
                  ))}
                </g>
              </g>
            )
          })}

          {graphNodes.map((p) => {
            const pt = posMap.get(p.name)
            if (pt === undefined) return null
            const isGhost = p.offstage || n < p.from
            const cls = isGhost ? 'ghost' : p.main ? 'main' : ''
            return (
              <g key={p.name} className={`node ${cls}`}>
                <rect x={pt[0] - 34} y={pt[1] - 14} width="68" height="28" rx="14" />
                <text x={pt[0]} y={pt[1] + 4.5}>
                  {p.name}
                </text>
              </g>
            )
          })}
        </svg>
      </div>

      <p className="np-note">
        每条线上：第一行是人际关系，下面每人一行是各自的情绪（「周 放心」是周对许的情绪）。点一条线，下面看它的变化历史。
      </p>

      {selectedRel !== undefined && selA !== undefined && selB !== undefined ? (
        <div className="np-rdet">
          <h4>
            {selA.name} — {selB.name}
          </h4>
          {!selVisible ? (
            <p className="np-muted">这条关系第 {Math.max(selA.from, selB.from)} 章才开始。</p>
          ) : (
            <>
              <div>
                <div className="np-lab">截至第 {n} 章</div>
                {layers.map((layer) => {
                  const list = layer.list.filter((e) => e.c <= n)
                  const cur = list[list.length - 1]
                  return (
                    <div className="np-lnow" key={layer.key}>
                      <span className={`np-ll ${layer.cls}`}>{layer.label}</span>
                      <span>{cur !== undefined ? cur.v : '—'}</span>
                      <span className="ac">{list.length > 1 ? `变过 ${list.length} 次` : ''}</span>
                    </div>
                  )
                })}
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
                <span className="np-lab">变化历史 · 点章节号跳到那一章</span>
                <button type="button" className="np-btn sm" onClick={() => setAddingChange((v) => !v)}>
                  {addingChange ? '收起' : '＋ 记一次变化'}
                </button>
              </div>

              {addingChange ? (
                <form className="np-form" onSubmit={handleAddChange}>
                  <label>
                    第几章
                    <input
                      type="number"
                      min={0}
                      max={Math.max(lastN, 1)}
                      value={formChapter}
                      onChange={(e) => setFormChapter(e.target.value)}
                    />
                  </label>
                  <label>
                    哪一层
                    <select value={formLayer} onChange={(e) => setFormLayer(e.target.value as 'social' | 'ba' | 'ab')}>
                      <option value="social">人际</option>
                      <option value="ba">{selB.short} → {selA.short}（情绪）</option>
                      <option value="ab">{selA.short} → {selB.short}（情绪）</option>
                    </select>
                  </label>
                  <label className="full">
                    变成
                    <input value={formValue} onChange={(e) => setFormValue(e.target.value)} placeholder="比如：开始信任" />
                  </label>
                  <label className="full">
                    原因
                    <input value={formWhy} onChange={(e) => setFormWhy(e.target.value)} placeholder="为什么变" />
                  </label>
                  <div className="act">
                    <button type="button" className="np-btn sm" onClick={() => setAddingChange(false)}>
                      取消
                    </button>
                    <button type="submit" className="np-btn sm ok">
                      保存，上锁
                    </button>
                  </div>
                </form>
              ) : null}

              {historyRows.length === 0 ? (
                <p className="np-muted">截至第 {n} 章还没有变化记录。</p>
              ) : (
                <ul className="np-hist">
                  {historyRows.map(({ e, label, cls, prev }) => {
                    const isEd = editingEntryId === e.id
                    return (
                      <li key={e.id}>
                        <button
                          type="button"
                          className="np-cbtn"
                          title="跳到这一章"
                          onClick={() => onPickChapter(e.c === 0 ? firstN : e.c)}
                        >
                          {e.c === 0 ? '前史' : `第${e.c}章`}
                        </button>
                        <span className={`np-ll ${cls}`}>{label}</span>
                        <span className="np-chg">
                          {isEd ? (
                            <input
                              value={editValue}
                              aria-label="改成"
                              onChange={(ev) => setEditValue(ev.target.value)}
                              onKeyDown={(ev) => {
                                if (ev.key === 'Enter') handleSaveEntry(e.id)
                                if (ev.key === 'Escape') setEditingEntryId(undefined)
                              }}
                              autoFocus
                            />
                          ) : (
                            <>
                              {prev !== '' ? <s>{prev} → </s> : null}
                              <b>{e.v}</b>
                            </>
                          )}
                        </span>
                        <SourceTag source={e.s} lock={e.lock} fresh={e.fresh} />
                        <span className="why">
                          {e.why ?? ''}
                          {isEd ? (
                            <>
                              <button type="button" className="np-btn sm ok" onClick={() => handleSaveEntry(e.id)}>
                                保存
                              </button>
                              <button type="button" className="np-btn sm" onClick={() => setEditingEntryId(undefined)}>
                                取消
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              className="np-link"
                              onClick={() => {
                                setEditingEntryId(e.id)
                                setEditValue(e.v)
                              }}
                            >
                              改
                            </button>
                          )}
                        </span>
                      </li>
                    )
                  })}
                </ul>
              )}
            </>
          )}
        </div>
      ) : null}
    </>
  )
}
