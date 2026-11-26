/**
 * 「人物」 tab: character chips, persona editor with locking, expandable
 * attribute histories, and chapter-filtered event logs.
 * @module dsh-novel-panel/client/tabs/People
 */
import { useEffect, useMemo, useState, type FormEvent } from 'react'
import type { AttributeType, EditRequest, PersonaItem, StoryState } from '../../shared/protocol'
import { EditIcon, PlusIcon } from '../icons'
import { SourceTag } from '../parts'

const ATTR_TYPES: readonly AttributeType[] = ['文字', '数字', '等级', '清单']

export function PeopleTab({
  story,
  n,
  onEdit,
}: {
  story: StoryState
  n: number
  onEdit(req: EditRequest, successToast?: string): Promise<boolean>
}) {
  const sortedPeople = useMemo(
    () => [...story.people].sort((a, b) => Number(b.main) - Number(a.main)),
    [story.people],
  )

  const [selectedName, setSelectedName] = useState<string>(() => sortedPeople[0]?.name ?? '')
  const [addingPerson, setAddingPerson] = useState(false)
  const [editing, setEditing] = useState(false)
  const [openAttrs, setOpenAttrs] = useState<Set<string>>(() => new Set())

  // Add person form
  const [newName, setNewName] = useState('')
  const [newMeta, setNewMeta] = useState('')
  const [newFrom, setNewFrom] = useState(String(n || 1))

  // Persona draft
  const [personaDraft, setPersonaDraft] = useState<{ k: string; v: string; lock: boolean }[]>([])

  // Attribute add form
  const [attrKeySel, setAttrKeySel] = useState('')
  const [attrNewKey, setAttrNewKey] = useState('')
  const [attrNewType, setAttrNewType] = useState<AttributeType>('文字')
  const [attrChapter, setAttrChapter] = useState(String(n || 1))
  const [attrVal, setAttrVal] = useState('')
  const [attrNote, setAttrNote] = useState('')

  // Event add form
  const [evChapter, setEvChapter] = useState(String(n || 1))
  const [evText, setEvText] = useState('')

  const person = sortedPeople.find((p) => p.name === selectedName) ?? sortedPeople[0]

  useEffect(() => {
    if (person !== undefined && person.name !== selectedName) setSelectedName(person.name)
  }, [person, selectedName])

  useEffect(() => {
    setAttrChapter(String(n || 1))
    setEvChapter(String(n || 1))
    setNewFrom(String(n || 1))
  }, [n])

  const lastN = story.chapters[story.chapters.length - 1]?.n ?? Math.max(1, n)
  const clampChapter = (raw: string): number => {
    const parsed = Number(raw)
    if (!Number.isFinite(parsed)) return Math.max(0, n)
    return Math.min(Math.max(lastN, 1), Math.max(0, Math.floor(parsed)))
  }

  const startEdit = (): void => {
    if (person === undefined) return
    const items: PersonaItem[] =
      person.persona.length > 0
        ? person.persona
        : [{ k: '性格', v: '', s: '手写', lock: false }]
    setPersonaDraft(items.map((x) => ({ k: x.k, v: x.v, lock: x.lock === true })))
    const existingKeys = attrKeyChoices(person.attrs.map((a) => a.k), story.book.attributeKeys.map((a) => a.k))
    setAttrKeySel(existingKeys[0] ?? '__new__')
    setEditing(true)
  }

  const savePersona = (): void => {
    if (person === undefined) return
    const items = personaDraft.map((item) => ({ k: item.k.trim(), v: item.v.trim(), lock: item.lock })).filter((x) => x.k !== '' && x.v !== '')
    void onEdit(
      { op: 'persona', root: story.book.root, person: person.name, items },
      '已写入设定库',
    ).then((ok) => {
      if (ok) setEditing(false)
    })
  }

  const handleAddPerson = (e: FormEvent): void => {
    e.preventDefault()
    const name = newName.trim()
    if (name === '') return
    const from = clampChapter(newFrom)
    void onEdit(
      { op: 'person.add', root: story.book.root, name, meta: newMeta.trim() || '次要人物', from },
      '已添加，先写几句人格设定',
    ).then((ok) => {
      if (!ok) return
      setSelectedName(name)
      setNewName('')
      setNewMeta('')
      setAddingPerson(false)
      setPersonaDraft([{ k: '性格', v: '', lock: false }])
      setEditing(true)
    })
  }

  const handleAddAttr = (e: FormEvent): void => {
    e.preventDefault()
    if (person === undefined) return
    const v = attrVal.trim()
    if (v === '') return
    const isNew = attrKeySel === '__new__'
    const key = isNew ? attrNewKey.trim() : attrKeySel
    if (key === '') return
    const knownBookAttr = story.book.attributeKeys.find((a) => a.k === key)
    const knownPersonAttr = person.attrs.find((a) => a.k === key)
    const type = isNew ? attrNewType : (knownPersonAttr?.type ?? knownBookAttr?.type ?? '文字')
    void onEdit(
      {
        op: 'attr.add',
        root: story.book.root,
        person: person.name,
        key,
        type,
        c: clampChapter(attrChapter),
        v,
        ...(attrNote.trim() !== '' ? { note: attrNote.trim() } : {}),
      },
      '已记进设定库，并上锁',
    ).then((ok) => {
      if (!ok) return
      setAttrVal('')
      setAttrNote('')
      setAttrNewKey('')
    })
  }

  const handleAddEvent = (e: FormEvent): void => {
    e.preventDefault()
    if (person === undefined) return
    const t = evText.trim()
    if (t === '') return
    void onEdit(
      { op: 'event.add', root: story.book.root, person: person.name, c: clampChapter(evChapter), t },
      '已记进设定库，并上锁',
    ).then((ok) => {
      if (ok) setEvText('')
    })
  }

  const toggleAttr = (key: string): void => {
    setOpenAttrs((prev) => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  const allAttrKeys = person !== undefined ? attrKeyChoices(person.attrs.map((a) => a.k), story.book.attributeKeys.map((a) => a.k)) : []
  const offstageAtN = person !== undefined && n < person.from
  const eventsUpToN = person !== undefined ? person.events.filter((e) => e.c <= n).slice().reverse() : []

  return (
    <>
      <div className="np-pchips">
        {sortedPeople.map((p) => (
          <button
            key={p.name}
            type="button"
            className={`np-pchip${p.name === person?.name ? ' on' : ''}`}
            onClick={() => {
              setSelectedName(p.name)
              setEditing(false)
            }}
          >
            {p.name}
          </button>
        ))}
        <button
          type="button"
          className="np-pchip add"
          onClick={() => setAddingPerson((v) => !v)}
        >
          <PlusIcon size={11} /> 新人物
        </button>
      </div>

      {addingPerson ? (
        <form className="np-form" onSubmit={handleAddPerson}>
          <label>
            名字
            <input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="比如：刘姐" required />
          </label>
          <label>
            身份
            <input value={newMeta} onChange={(e) => setNewMeta(e.target.value)} placeholder="比如：合租室友" />
          </label>
          <label>
            第几章出场
            <input type="number" min={0} max={Math.max(lastN, 1)} value={newFrom} onChange={(e) => setNewFrom(e.target.value)} />
          </label>
          <div className="act">
            <button type="button" className="np-btn sm" onClick={() => setAddingPerson(false)}>
              取消
            </button>
            <button type="submit" className="np-btn sm ok">
              添加
            </button>
          </div>
        </form>
      ) : null}

      {person === undefined ? (
        <p className="np-muted">还没有人物记录。</p>
      ) : (
        <>
          <div className="np-phead">
            <h4>{person.name}</h4>
            <span className="np-phead meta">{person.meta}</span>
            <span className="grow" />
            {editing ? (
              <>
                <button
                  type="button"
                  className="np-btn sm"
                  onClick={() =>
                    void onEdit(
                      { op: 'person.main', root: story.book.root, person: person.name, main: !person.main },
                      person.main ? '已设为次要人物' : '已设为主要人物',
                    )
                  }
                >
                  {person.main ? '主要人物 ✓' : '设为主要'}
                </button>
                <button type="button" className="np-btn sm" onClick={() => setEditing(false)}>
                  取消
                </button>
                <button type="button" className="np-btn sm ok" onClick={savePersona}>
                  保存
                </button>
              </>
            ) : (
              <button type="button" className="np-btn sm" onClick={startEdit}>
                <EditIcon size={12} /> 编辑
              </button>
            )}
          </div>

          {offstageAtN ? (
            <p className="np-note">第 {person.from} 章进场；截至第 {n} 章只有人格设定。</p>
          ) : null}

          <div className="np-sect">
            <div className="np-sect-h">
              <span className="np-lab">人格设定 · 不随章节变</span>
            </div>
            {editing ? (
              <>
                {personaDraft.map((item, idx) => (
                  <label className="np-pf" key={`${item.k}-${idx}`}>
                    <span>{item.k}</span>
                    <textarea
                      rows={2}
                      value={item.v}
                      onChange={(e) =>
                        setPersonaDraft((prev) => prev.map((row, i) => (i === idx ? { ...row, v: e.target.value } : row)))
                      }
                    />
                    <span className="lk">
                      <input
                        type="checkbox"
                        checked={item.lock}
                        onChange={(e) =>
                          setPersonaDraft((prev) => prev.map((row, i) => (i === idx ? { ...row, lock: e.target.checked } : row)))
                        }
                      />
                      锁定，AI 不能改
                    </span>
                  </label>
                ))}
              </>
            ) : person.persona.length === 0 ? (
              <p className="np-muted">还没有人格设定。</p>
            ) : (
              person.persona.map((x) => (
                <div className="np-kv" key={x.k}>
                  <span className="k">{x.k}</span>
                  <span>{x.v}</span>
                  <SourceTag source={x.s} lock={x.lock} />
                </div>
              ))
            )}
          </div>

          {!offstageAtN ? (
            <>
              <div className="np-sect">
                <div className="np-sect-h">
                  <span className="np-lab">属性 · 截至第 {n} 章，点一行看历史</span>
                </div>
                {person.attrs.length === 0 ? (
                  <p className="np-muted">还没有属性。</p>
                ) : (
                  person.attrs.map((attr) => {
                    const hist = attr.h.filter((e) => e.c <= n)
                    const cur = hist[hist.length - 1]
                    const key = `${person.name}:${attr.k}`
                    const isOpen = openAttrs.has(key)
                    return (
                      <div className="np-attr" key={attr.k}>
                        <button
                          type="button"
                          className="np-arow"
                          aria-expanded={isOpen}
                          onClick={() => toggleAttr(key)}
                        >
                          <span className="k">{attr.k}</span>
                          <span>{cur !== undefined ? cur.v : '—'}</span>
                          <span className="ac">
                            {cur !== undefined ? (cur.c === 0 ? '前史' : `第 ${cur.c} 章`) : ''}
                            {hist.length > 1 ? ` · 变过 ${hist.length} 次 ${isOpen ? '▴' : '▾'}` : ''}
                          </span>
                        </button>
                        {isOpen && hist.length > 0 ? (
                          <ul className="np-ahist">
                            {hist.map((e) => (
                              <li key={e.id}>
                                <span className="np-cn">{e.c === 0 ? '前史' : e.c}</span>
                                <span>
                                  {e.v}
                                  {e.why !== undefined && e.why !== '' ? <small> {e.why}</small> : null}
                                </span>
                                <SourceTag source={e.s} lock={e.lock} fresh={e.fresh} />
                              </li>
                            ))}
                          </ul>
                        ) : null}
                      </div>
                    )
                  })
                )}

                {editing ? (
                  <form className="np-form" onSubmit={handleAddAttr}>
                    <label>
                      属性
                      <select value={attrKeySel} onChange={(e) => setAttrKeySel(e.target.value)}>
                        {allAttrKeys.map((k) => (
                          <option key={k} value={k}>
                            {k}
                          </option>
                        ))}
                        <option value="__new__">新属性……</option>
                      </select>
                    </label>
                    <label>
                      从第几章起
                      <input type="number" min={0} max={Math.max(lastN, 1)} value={attrChapter} onChange={(e) => setAttrChapter(e.target.value)} />
                    </label>
                    {attrKeySel === '__new__' ? (
                      <>
                        <label>
                          新属性名
                          <input value={attrNewKey} onChange={(e) => setAttrNewKey(e.target.value)} placeholder="比如：住处" />
                        </label>
                        <label>
                          类型
                          <select value={attrNewType} onChange={(e) => setAttrNewType(e.target.value as AttributeType)}>
                            {ATTR_TYPES.map((t) => (
                              <option key={t} value={t}>
                                {t}
                              </option>
                            ))}
                          </select>
                        </label>
                      </>
                    ) : null}
                    <label className="full">
                      值
                      <input value={attrVal} onChange={(e) => setAttrVal(e.target.value)} placeholder="比如：搬回宿舍" />
                    </label>
                    <label className="full">
                      备注（可选）
                      <input value={attrNote} onChange={(e) => setAttrNote(e.target.value)} placeholder="来源或说明" />
                    </label>
                    <div className="act">
                      <button type="submit" className="np-btn sm ok">
                        记一笔
                      </button>
                    </div>
                  </form>
                ) : null}
              </div>

              <div className="np-sect">
                <div className="np-sect-h">
                  <span className="np-lab">事件记录 · {eventsUpToN.length} 件</span>
                </div>
                {eventsUpToN.length === 0 ? (
                  <p className="np-muted">截至第 {n} 章还没有事件。</p>
                ) : (
                  <ul className="np-evs">
                    {eventsUpToN.map((e) => (
                      <li key={e.id}>
                        <span className="np-cn">{e.c === 0 ? '前史' : e.c}</span>
                        <span>{e.v}</span>
                        <SourceTag source={e.s} lock={e.lock} fresh={e.fresh} />
                        {editing ? (
                          <button
                            type="button"
                            className="np-link del"
                            onClick={() => void onEdit({ op: 'item.remove', root: story.book.root, id: e.id }, '已删掉')}
                          >
                            删
                          </button>
                        ) : (
                          <span />
                        )}
                      </li>
                    ))}
                  </ul>
                )}

                {editing ? (
                  <form className="np-form" onSubmit={handleAddEvent}>
                    <label>
                      第几章
                      <input type="number" min={0} max={Math.max(lastN, 1)} value={evChapter} onChange={(e) => setEvChapter(e.target.value)} />
                    </label>
                    <label className="full">
                      发生了什么
                      <input value={evText} onChange={(e) => setEvText(e.target.value)} placeholder="比如：第一次一个人去档案馆" />
                    </label>
                    <div className="act">
                      <button type="submit" className="np-btn sm ok">
                        添加事件
                      </button>
                    </div>
                  </form>
                ) : null}
              </div>
            </>
          ) : null}

          <p className="np-note">
            {editing
              ? '你改过的条目自动标「手写」并上锁，AI 分析新章节时不会覆盖。'
              : '也可以在对话框里说「某人的某属性第 N 章改成……」，AI 会记进来。'}
          </p>
        </>
      )}
    </>
  )
}

function attrKeyChoices(personKeys: string[], bookKeys: string[]): string[] {
  const seen = new Set<string>()
  const out: string[] = []
  for (const k of [...personKeys, ...bookKeys]) {
    if (!seen.has(k)) {
      seen.add(k)
      out.push(k)
    }
  }
  return out
}
