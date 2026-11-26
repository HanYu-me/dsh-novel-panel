/**
 * Folding a book's stored data into the one `StoryState` the panel draws:
 * the first reading (base), the chapter analyses in chapter order, then the
 * author's edits on top (they always win). Also the texts written out of a
 * state: the story so far for the analysis of the next chapter, the 「故事现状」
 * the writing model gets every turn, a chapter's brief, and the readable views.
 * @module dsh-novel-panel/derive
 */
import { createHash } from 'node:crypto'
import { realConflict } from './analyze'
import type { BookConfig, ChapterFile } from './book'
import type { AnalysisState, Attribute, AttributeType, ChapterInfo, ChapterStatus, Entry, Fact, Foreshadow, Issue, Milestone, OutlineRow, Person, PersonaItem, Relation, StoryState, TimePoint } from './shared/protocol'
import { valueAt } from './shared/protocol'
import type { BaseData, ChapterRecord, Edits } from './store'

export interface DeriveInput {
  root: string
  config: BookConfig
  files: ChapterFile[]
  records: Map<number, ChapterRecord>
  base?: BaseData
  edits: Edits
  analysis: AnalysisState
  bootstrapping: boolean
  errors: Map<number, string>
}

const PERSONA_ORDER = ['性格', '说话方式', '底线', '动机']

/** The stamp of the chapters before `n`: an analysis made under another stamp may be out of date. */
export function contextStamp(files: readonly ChapterFile[], n: number): string {
  const hash = createHash('sha1')
  for (const file of files) if (file.n < n) hash.update(`${file.n}:${file.hash};`)
  return hash.digest('hex')
}

function dedupe(entries: Entry[]): Entry[] {
  entries.sort((x, y) => x.c - y.c)
  const out: Entry[] = []
  for (const entry of entries) {
    const last = out[out.length - 1]
    if (last !== undefined && last.v === entry.v && entry.s !== '手写') continue
    out.push(entry)
  }
  return out
}

export function deriveState(input: DeriveInput): StoryState {
  const { config, files, records, base, edits } = input
  const removed = new Set(edits.removed)
  const confirmed = new Set(edits.confirmed)
  const fileByN = new Map(files.map((file) => [file.n, file]))
  const usable = [...records.values()].filter((record) => fileByN.has(record.n)).sort((x, y) => x.n - y.n)
  const latestAnalyzed = usable.length > 0 ? Math.max(...usable.map((record) => record.n)) : 0
  const newest = usable.reduce<ChapterRecord | undefined>((best, record) => (best === undefined || record.analyzedAt > best.analyzedAt ? record : best), undefined)

  // An analysed item as the author left it: removed, overridden (then 手写 and locked) or as analysed.
  const entry = (id: string, c: number, v: string, s: Entry['s'], extra: Partial<Entry> = {}): Entry | undefined => {
    if (removed.has(id)) return undefined
    const override = edits.overrides[id]
    if (override !== undefined) return { id, c, v: override, s: '手写', lock: true, ...extra }
    const fresh = s === 'AI' && newest !== undefined && c === newest.n && !confirmed.has(id)
    return { id, c, v, s, ...extra, ...(fresh ? { fresh: true } : {}) }
  }

  // ---- chapters ----
  const chapters: ChapterInfo[] = files.map((file) => {
    const record = records.get(file.n)
    let status: ChapterStatus = record === undefined ? 'new' : record.hash !== file.hash ? 'changed' : record.context !== contextStamp(files, file.n) ? 'stale' : 'ok'
    const error = input.errors.get(file.n)
    if (input.analysis.current === file.n) status = 'analyzing'
    else if (input.analysis.queue.includes(file.n)) status = 'queued'
    else if (error !== undefined && status !== 'ok') status = 'error'
    return { n: file.n, title: file.title, file: file.file, chars: file.chars, status, ...(status === 'error' && error !== undefined ? { error } : {}), ...(record !== undefined ? { analyzedAt: record.analyzedAt } : {}), style: file.style }
  })

  // ---- people and names ----
  const people: Person[] = []
  const byName = new Map<string, Person>()
  const alias = new Map<string, string>()
  const addPerson = (name: string, init: Partial<Person>): Person => {
    const person: Person = { name, short: '', aliases: [], meta: '', from: 0, main: false, offstage: false, persona: [], attrs: [], events: [], ...init }
    people.push(person)
    byName.set(name, person)
    return person
  }
  const addAliases = (person: Person, names: readonly string[]): void => {
    for (const name of names) {
      if (name === person.name || name === '') continue
      if (!person.aliases.includes(name)) person.aliases.push(name)
      if (!alias.has(name) && !byName.has(name)) alias.set(name, person.name)
    }
  }
  const canon = (name: string): string => (byName.has(name) ? name : (alias.get(name) ?? name))

  for (const character of base?.characters ?? []) {
    const person = addPerson(character.name, { meta: character.meta, main: character.main, offstage: character.offstage, from: character.firstChapter })
    addAliases(person, character.aliases)
  }
  for (const record of usable) {
    for (const character of record.result.characters) {
      const name = canon(character.name)
      const person = byName.get(name) ?? addPerson(name, { meta: character.meta, offstage: character.offstage, from: record.n })
      addAliases(person, character.aliases)
      if (person.meta === '' && character.meta !== '') person.meta = character.meta
    }
  }
  for (const added of edits.people) {
    const person = byName.get(added.name) ?? addPerson(added.name, { meta: added.meta, from: added.from })
    addAliases(person, added.aliases)
    if (added.meta !== '') person.meta = added.meta
  }
  // First appearance: the earliest analysed chapter that mentions them, else what the outline said.
  const firstSeen = new Map<string, number>()
  for (const record of usable) for (const character of record.result.characters) if (!firstSeen.has(canon(character.name))) firstSeen.set(canon(character.name), record.n)
  for (const person of people) {
    const seen = firstSeen.get(person.name)
    person.from = seen ?? (person.from > 0 ? person.from : 1)
    if (config.mainCharacters.length > 0) person.main = config.mainCharacters.includes(person.name)
    const mainEdit = edits.main[person.name]
    if (mainEdit !== undefined) person.main = mainEdit
  }
  // People the chapters found once and never again (a shop assistant, a voice on the phone) stay out of the list.
  const seenIn = new Map<string, number>()
  for (const record of usable) for (const name of new Set(record.result.characters.map((character) => canon(character.name)))) seenIn.set(name, (seenIn.get(name) ?? 0) + 1)
  const fromBase = new Set([...(base?.characters.map((character) => character.name) ?? []), ...edits.people.map((person) => person.name)])
  const named = (name: string): boolean =>
    fromBase.has(name) ||
    (seenIn.get(name) ?? 0) >= 2 ||
    usable.some((record) => record.result.events.some((event) => canon(event.who) === name) || record.result.attributes.some((item) => canon(item.who) === name) || record.result.relations.some((item) => canon(item.a) === name || canon(item.b) === name)) ||
    edits.attrs.some((item) => item.who === name) ||
    edits.events.some((item) => item.who === name) ||
    edits.relations.some((item) => item.a === name || item.b === name)
  for (let i = people.length - 1; i >= 0; i--) {
    const person = people[i]
    if (person !== undefined && !named(person.name)) {
      people.splice(i, 1)
      byName.delete(person.name)
    }
  }
  people.sort((x, y) => Number(y.main) - Number(x.main) || (config.mainCharacters.indexOf(x.name) + 1 || 99) - (config.mainCharacters.indexOf(y.name) + 1 || 99))
  for (const person of people) {
    const others = people.filter((other) => other !== person && other.name[0] === person.name[0])
    person.short = others.length > 0 ? person.name.slice(0, 2) : person.name.slice(0, 1)
  }

  // ---- persona ----
  for (const person of people) {
    const saved = edits.persona[person.name]
    if (saved !== undefined) {
      person.persona = saved.map((item) => ({ ...item }))
      continue
    }
    const raw = base?.characters.find((character) => character.name === person.name)?.persona ?? {}
    const keys = [...PERSONA_ORDER.filter((key) => key in raw), ...Object.keys(raw).filter((key) => !PERSONA_ORDER.includes(key))]
    person.persona = keys.map((k): PersonaItem => ({ k, v: raw[k] ?? '', s: '大纲' })).filter((item) => item.v !== '')
  }

  // ---- attributes and events ----
  const typeOf = (key: string): AttributeType => config.attributes.find((item) => item.k === key)?.type ?? edits.attrs.find((item) => item.k === key && item.type !== undefined)?.type ?? '文字'
  const attrEntries = new Map<string, Map<string, Entry[]>>()
  const pushAttr = (who: string, key: string, value: Entry | undefined): void => {
    if (value === undefined || !byName.has(who)) return
    const keys = attrEntries.get(who) ?? new Map<string, Entry[]>()
    attrEntries.set(who, keys)
    const entries = keys.get(key) ?? []
    keys.set(key, entries)
    entries.push(value)
  }
  const eventEntries = new Map<string, Entry[]>()
  const pushEvent = (who: string, value: Entry | undefined): void => {
    if (value === undefined || !byName.has(who)) return
    const entries = eventEntries.get(who) ?? []
    eventEntries.set(who, entries)
    entries.push(value)
  }
  // The model sometimes shortens or lengthens a configured key (「项圈与锁链」 for 「项圈与锁链状态」): file it under the configured one.
  const keyOf = (key: string): string => {
    if (config.attributes.some((item) => item.k === key)) return key
    return config.attributes.find((item) => item.k.startsWith(key) || key.startsWith(item.k))?.k ?? key
  }
  for (const record of usable) {
    record.result.attributes.forEach((item, i) => pushAttr(canon(item.who), keyOf(item.key), entry(`c${record.n}:a${i}`, record.n, item.value, 'AI', item.note !== '' ? { why: item.note } : {})))
    record.result.events.forEach((item, i) => pushEvent(canon(item.who), entry(`c${record.n}:e${i}`, record.n, item.text, 'AI')))
  }
  for (const item of edits.attrs) pushAttr(item.who, item.k, removed.has(item.id) ? undefined : { id: item.id, c: item.c, v: item.v, s: '手写', lock: true, ...(item.note !== undefined && item.note !== '' ? { why: item.note } : {}) })
  for (const item of edits.events) pushEvent(item.who, removed.has(item.id) ? undefined : { id: item.id, c: item.c, v: item.t, s: '手写', lock: true })
  for (const person of people) {
    const keys = attrEntries.get(person.name)
    const order = [...config.attributes.map((item) => item.k), ...[...(keys?.keys() ?? [])].filter((key) => !config.attributes.some((item) => item.k === key))]
    person.attrs = order.flatMap((k): Attribute[] => {
      const h = keys?.get(k)
      return h !== undefined && h.length > 0 ? [{ k, type: typeOf(k), h: dedupe(h) }] : []
    })
    person.events = (eventEntries.get(person.name) ?? []).sort((x, y) => x.c - y.c)
  }

  // ---- relations ----
  const order = new Map(people.map((person, index) => [person.name, index]))
  const relations = new Map<string, Relation>()
  const relationOf = (x: string, y: string): Relation | undefined => {
    if (!byName.has(x) || !byName.has(y) || x === y) return undefined
    const [a, b] = (order.get(x) ?? 0) <= (order.get(y) ?? 0) ? [x, y] : [y, x]
    const id = `r:${a}|${b}`
    const found = relations.get(id)
    if (found !== undefined) return found
    const created: Relation = { id, a, b, social: [], ab: [], ba: [] }
    relations.set(id, created)
    return created
  }
  const pushRelation = (from: string, to: string, layer: 'social' | 'emotion', value: Entry | undefined): void => {
    const relation = relationOf(from, to)
    if (relation === undefined || value === undefined) return
    if (layer === 'social') relation.social.push(value)
    else if (relation.a === from) relation.ab.push(value)
    else relation.ba.push(value)
  }
  base?.relations.forEach((item, i) => {
    const a = canon(item.a)
    const b = canon(item.b)
    // Back story only between people who are there from the start; later meetings come from the chapters.
    if ((byName.get(a)?.from ?? 1) > 1 || (byName.get(b)?.from ?? 1) > 1) return
    const why = item.why !== '' ? { why: item.why } : {}
    if (item.social !== '') pushRelation(a, b, 'social', entry(`b:r${i}:s`, 0, item.social, '大纲', why))
    if (item.aToB !== '') pushRelation(a, b, 'emotion', entry(`b:r${i}:ab`, 0, item.aToB, '大纲', why))
    if (item.bToA !== '') pushRelation(b, a, 'emotion', entry(`b:r${i}:ba`, 0, item.bToA, '大纲', why))
  })
  for (const record of usable) record.result.relations.forEach((item, i) => pushRelation(canon(item.a), canon(item.b), item.layer, entry(`c${record.n}:r${i}`, record.n, item.to, 'AI', item.why !== '' ? { why: item.why } : {})))
  for (const item of edits.relations) pushRelation(item.a, item.b, item.layer, removed.has(item.id) ? undefined : { id: item.id, c: item.c, v: item.v, s: '手写', lock: true, ...(item.why !== '' ? { why: item.why } : {}) })
  const relationList = [...relations.values()]
    .map((relation) => ({ ...relation, social: dedupe(relation.social), ab: dedupe(relation.ab), ba: dedupe(relation.ba) }))
    .filter((relation) => relation.social.length + relation.ab.length + relation.ba.length > 0)

  // ---- timeline, milestones, foreshadowing, outline ----
  const timeline: TimePoint[] = usable.filter((record) => record.result.time.label !== '' || record.result.time.anchors.length > 0).map((record) => ({ c: record.n, label: record.result.time.label, anchors: record.result.time.anchors, s: 'AI' }))
  const milestones: Milestone[] = (base?.milestones ?? []).map((milestone) => {
    const reached = usable.find((record) => record.result.milestones.includes(milestone.id))?.n
    return { ...milestone, ...(reached !== undefined ? { reached } : {}) }
  })
  const foreshadow: Foreshadow[] = []
  for (const record of usable) {
    record.result.planted.forEach((item, i) => {
      const id = `c${record.n}:f${i}`
      if (removed.has(id)) return
      foreshadow.push({ id, title: edits.overrides[id] ?? item.title, detail: item.detail, planted: record.n, s: edits.overrides[id] !== undefined ? '手写' : 'AI' })
    })
  }
  for (const item of edits.foreshadow) if (!removed.has(item.id)) foreshadow.push({ id: item.id, title: item.title, detail: item.detail, planted: item.c, s: '手写' })
  for (const shadow of foreshadow) {
    const manual = edits.foreshadowResolved[shadow.id]
    if (manual !== undefined) {
      shadow.resolved = manual.c
      if (manual.note !== '') shadow.note = manual.note
      continue
    }
    const by = usable.find((record) => record.n > shadow.planted && record.result.resolved.some((item) => item.id === shadow.id))
    if (by !== undefined) {
      shadow.resolved = by.n
      const note = by.result.resolved.find((item) => item.id === shadow.id)?.note
      if (note !== undefined && note !== '') shadow.note = note
    }
  }
  foreshadow.sort((x, y) => x.planted - y.planted)
  const outline: OutlineRow[] = files.map((file) => {
    const record = records.get(file.n)
    const plan = base?.outline.find((item) => item.c === file.n)?.plan ?? ''
    return { c: file.n, plan, actual: record?.result.summary ?? '', ...(record !== undefined && record.result.deviation !== '' ? { deviation: record.result.deviation } : {}) }
  })

  // ---- issues ----
  const issues: Issue[] = []
  const titleOf = { rule: '可能违反锁定规则', fact: '和前文对不上', time: '时间对不上' } as const
  for (const record of usable) {
    record.result.conflicts.forEach((conflict, i) => {
      if (!realConflict(conflict.text)) return
      const quote = conflict.quote !== '' ? `（原文：「${conflict.quote}」）` : ''
      issues.push({
        id: `c${record.n}:x${i}`,
        kind: conflict.kind,
        title: `第 ${record.n} 章${titleOf[conflict.kind]}`,
        detail: `${conflict.text}${quote}`,
        c: record.n,
        from: `第 ${record.n} 章分析`,
        draft: `第 ${record.n} 章「${record.title}」有个地方要处理：${conflict.text}${quote}。先告诉我你打算怎么改，我确认后再动手。`,
      })
    })
    if (record.result.deviation !== '') {
      issues.push({
        id: `c${record.n}:o`,
        kind: 'outline',
        title: `第 ${record.n} 章和大纲不一致`,
        detail: record.result.deviation,
        c: record.n,
        from: `第 ${record.n} 章分析`,
        draft: `第 ${record.n} 章「${record.title}」和大纲不一致：${record.result.deviation}。是按正文改大纲，还是按大纲改正文？先说你的建议，我定了再改。`,
      })
    }
  }
  for (const shadow of foreshadow) {
    if (shadow.resolved !== undefined || latestAnalyzed - shadow.planted < 8) continue
    issues.push({
      id: `fs:${shadow.id}`,
      kind: 'foreshadow',
      title: `伏笔可能断了：${shadow.title}`,
      detail: `第 ${shadow.planted} 章埋下，到第 ${latestAnalyzed} 章还没交代。${shadow.detail}`,
      c: shadow.planted,
      from: '伏笔检查',
      draft: `伏笔「${shadow.title}」（第 ${shadow.planted} 章埋下：${shadow.detail}）一直没交代。在后面的章节里找一处交代它，或者告诉我它可以不收。先给我两个方案。`,
    })
  }
  const rank: Record<Issue['kind'], number> = { rule: 0, time: 1, fact: 2, outline: 3, foreshadow: 4, stale: 5 }
  const openIssues = issues.filter((issue) => edits.closedIssues[issue.id] === undefined).sort((x, y) => rank[x.kind] - rank[y.kind] || (y.c ?? 0) - (x.c ?? 0))

  // ---- facts to spot-check ----
  const facts: Fact[] = []
  if (newest !== undefined) {
    for (const person of people) {
      for (const event of person.events) if (event.fresh === true) facts.push({ id: event.id, kind: `人物 · ${person.name} · 第${event.c}章`, text: event.v })
      for (const attr of person.attrs) for (const value of attr.h) if (value.fresh === true) facts.push({ id: value.id, kind: `属性 · ${person.name} · ${attr.k} · 第${value.c}章`, text: value.v })
    }
    for (const relation of relationList) {
      const a = byName.get(relation.a)?.short ?? relation.a
      const b = byName.get(relation.b)?.short ?? relation.b
      for (const value of relation.social) if (value.fresh === true) facts.push({ id: value.id, kind: `关系 · ${a}—${b} · 人际 · 第${value.c}章`, text: value.v })
      for (const value of relation.ab) if (value.fresh === true) facts.push({ id: value.id, kind: `关系 · ${a} → ${b} · 第${value.c}章`, text: value.v })
      for (const value of relation.ba) if (value.fresh === true) facts.push({ id: value.id, kind: `关系 · ${b} → ${a} · 第${value.c}章`, text: value.v })
    }
  }

  const progress: Record<number, string> = {}
  for (const record of usable) if (record.result.progress !== '') progress[record.n] = record.result.progress

  return {
    book: {
      root: input.root,
      title: config.title,
      genre: config.genre,
      chapterDir: config.chapterDir,
      ...(config.outlineFile !== undefined ? { outlineFile: config.outlineFile } : {}),
      ...(config.styleFile !== undefined ? { styleFile: config.styleFile } : {}),
      rules: config.rules,
      attributeKeys: config.attributes,
      mainCharacters: people.filter((person) => person.main).map((person) => person.name),
    },
    chapters,
    words: files.reduce((sum, file) => sum + file.chars, 0),
    progress,
    people,
    relations: relationList,
    timeline,
    milestones,
    foreshadow,
    outline,
    issues: openIssues,
    resolved: Object.values(edits.closedIssues).reverse(),
    facts: facts.slice(0, 16),
    analysis: input.analysis,
    ...(input.bootstrapping ? { bootstrapping: true } : {}),
  }
}

// ---------- texts written out of a state ----------

function personLine(state: StoryState, person: Person, upTo: number): string {
  const attrs = person.attrs
    .map((attr) => {
      const value = valueAt(attr.h, upTo)
      return value !== undefined ? `${attr.k}=${value.v}` : undefined
    })
    .filter((item): item is string => item !== undefined)
  const aliases = person.aliases.length > 0 ? `（又叫 ${person.aliases.join('、')}）` : ''
  const later = person.from > upTo ? `（第 ${person.from} 章出场）` : ''
  const persona = person.persona.map((item) => `${item.k}：${item.v}${item.lock === true ? '【锁定】' : ''}`).join('；')
  return `- ${person.name}${aliases}${later}：${person.meta}${persona !== '' ? `。${persona}` : ''}${attrs.length > 0 ? `。当前：${attrs.join('，')}` : ''}`
}

function relationLine(state: StoryState, relation: Relation, upTo: number): string | undefined {
  const present = (name: string): boolean => (state.people.find((person) => person.name === name)?.from ?? 0) <= Math.max(upTo, 1)
  if (!present(relation.a) || !present(relation.b)) return undefined
  const social = valueAt(relation.social, upTo)
  const ab = valueAt(relation.ab, upTo)
  const ba = valueAt(relation.ba, upTo)
  if (social === undefined && ab === undefined && ba === undefined) return undefined
  const parts = [social !== undefined ? `人际：${social.v}` : '', ab !== undefined ? `${relation.a}→${relation.b}：${ab.v}` : '', ba !== undefined ? `${relation.b}→${relation.a}：${ba.v}` : ''].filter((item) => item !== '')
  return `- ${relation.a}—${relation.b}：${parts.join('；')}`
}

/** The story as it stands before chapter `n`, for that chapter's analysis. */
export function stateBefore(state: StoryState, n: number): string {
  const upTo = n - 1
  const lines: string[] = []
  const known = state.people.filter((person) => person.main || person.from <= upTo || person.offstage)
  lines.push('人物（name 用这里的规范名）：')
  for (const person of known.slice(0, 30)) lines.push(personLine(state, person, upTo))
  const relations = state.relations.map((relation) => relationLine(state, relation, upTo)).filter((line): line is string => line !== undefined)
  if (relations.length > 0) lines.push('关系：', ...relations.slice(0, 30))
  const open = state.foreshadow.filter((item) => item.planted <= upTo && (item.resolved === undefined || item.resolved > upTo))
  if (open.length > 0) lines.push('没交代的伏笔（resolved 里用这里的 id）：', ...open.map((item) => `- ${item.id}：${item.title}（第 ${item.planted} 章埋下：${item.detail}）`))
  if (state.milestones.length > 0) lines.push('主线节点（milestones 里用这里的 id）：', ...state.milestones.map((item) => `- ${item.id}：${item.title}${item.plan !== '' ? `（计划第 ${item.plan} 章）` : ''}${item.reached !== undefined && item.reached <= upTo ? '【已写到】' : ''}`))
  const time = [...state.timeline].reverse().find((point) => point.c <= upTo)
  if (time !== undefined) lines.push(`上一处故事内时间：第 ${time.c} 章，${time.label}`)
  return lines.join('\n')
}

function latestProgress(state: StoryState): { n: number; text: string } | undefined {
  const keys = Object.keys(state.progress).map(Number).sort((x, y) => y - x)
  const n = keys[0]
  return n !== undefined ? { n, text: state.progress[n] ?? '' } : undefined
}

/** 「故事现状」: what the writing model gets every turn in this book's workspace. */
export function statusText(state: StoryState): string {
  const last = state.chapters[state.chapters.length - 1]
  const lines: string[] = []
  lines.push(`【故事面板 ·《${state.book.title}》】插件自动附上的故事现状。写或改某一章前，先调用 novel_context 取那一章的资料包。`)
  const folder = state.book.chapterDir === '' ? state.book.root : `${state.book.root}/${state.book.chapterDir}`
  if (last !== undefined) lines.push(`写到第 ${last.n} 章「${last.title}」，共 ${state.chapters.length} 章，约 ${(state.words / 10000).toFixed(1)} 万字。章节文件放在 ${folder}/，文件名沿用「${last.file.split('/').pop() ?? ''}」的格式。`)
  const time = state.timeline[state.timeline.length - 1]
  if (time !== undefined) lines.push(`故事内时间：${time.label}（第 ${time.c} 章）。`)
  const progress = latestProgress(state)
  if (progress !== undefined) lines.push(`故事到哪了：${progress.text}`)
  const upTo = last?.n ?? 0
  const main = state.people.filter((person) => person.main)
  if (main.length > 0) {
    lines.push('主要人物此刻：')
    for (const person of main.slice(0, 8)) {
      if (person.from > upTo) {
        lines.push(`- ${person.name}（${person.meta}）：第 ${person.from} 章出场`)
        continue
      }
      const event = person.events[person.events.length - 1]
      const attrs = person.attrs.map((attr) => `${attr.k}=${valueAt(attr.h, upTo)?.v ?? '—'}`).join('，')
      lines.push(`- ${person.name}（${person.meta}）${event !== undefined ? `：第 ${event.c} 章，${event.v}` : ''}${attrs !== '' ? `；${attrs}` : ''}`)
    }
  }
  const relations = state.relations.filter((relation) => main.some((person) => person.name === relation.a) && main.some((person) => person.name === relation.b)).map((relation) => relationLine(state, relation, upTo)).filter((line): line is string => line !== undefined)
  if (relations.length > 0) lines.push('主要关系：', ...relations.slice(0, 10))
  if (state.book.rules.length > 0) lines.push('锁定规则（绝不能违反）：', ...state.book.rules.map((rule) => `- ${rule}`))
  const open = state.foreshadow.filter((item) => item.resolved === undefined)
  if (open.length > 0) lines.push(`没交代的伏笔：${open.slice(-8).map((item) => `${item.title}（第 ${item.planted} 章）`).join('；')}`)
  if (state.issues.length > 0) lines.push(`等作者拍板的问题：${state.issues.length} 条（novel_issues 可查看）。`)
  lines.push('约定：作者的要求和大纲不一致时，先问作者要不要同步改大纲。作者在对话里定下的设定（人物、关系、规矩、钱、时间），用 novel_record 记下。按大纲继续写时，一次写一章。')
  return lines.join('\n')
}

/** A chapter's brief for writing or revising it (the novel_context tool). */
export function briefText(state: StoryState, n: number, extras: { plan?: string; style?: string }): string {
  const upTo = n - 1
  const lines: string[] = []
  const exists = state.chapters.find((chapter) => chapter.n === n)
  lines.push(`#《${state.book.title}》第 ${n} 章资料包${exists !== undefined ? `（改稿：现有文件 ${exists.file}）` : '（新章）'}`)
  lines.push(`## 本章大纲\n${extras.plan !== undefined && extras.plan !== '' ? extras.plan : '大纲里没有这一章。照作者在对话里说的写；作者没说就先问。'}`)
  const previous = state.outline.filter((row) => row.c < n && row.actual !== '').slice(-3)
  if (previous.length > 0) lines.push(`## 前情（最近 ${previous.length} 章）\n${previous.map((row) => `- 第 ${row.c} 章：${row.actual}`).join('\n')}`)
  const progress = [...Object.keys(state.progress).map(Number)].filter((c) => c <= upTo).sort((x, y) => y - x)[0]
  if (progress !== undefined) lines.push(`## 故事到哪了（截至第 ${progress} 章）\n${state.progress[progress] ?? ''}`)
  const time = [...state.timeline].reverse().find((point) => point.c <= upTo)
  if (time !== undefined) lines.push(`## 故事内时间\n上一章（第 ${time.c} 章）：${time.label}${time.anchors.length > 0 ? `（${time.anchors.join('、')}）` : ''}`)
  lines.push(`## 人物（截至第 ${upTo} 章）\n${state.people.filter((person) => person.main || person.from <= Math.max(upTo, 1) + 1).slice(0, 20).map((person) => personLine(state, person, upTo)).join('\n')}`)
  const relations = state.relations.map((relation) => relationLine(state, relation, upTo)).filter((line): line is string => line !== undefined)
  if (relations.length > 0) lines.push(`## 关系\n${relations.join('\n')}`)
  if (state.book.rules.length > 0) lines.push(`## 锁定规则（绝不能违反）\n${state.book.rules.map((rule) => `- ${rule}`).join('\n')}`)
  const open = state.foreshadow.filter((item) => item.planted <= upTo && (item.resolved === undefined || item.resolved >= n))
  if (open.length > 0) lines.push(`## 没交代的伏笔\n${open.map((item) => `- ${item.title}（第 ${item.planted} 章）：${item.detail}`).join('\n')}`)
  const next = state.milestones.filter((item) => item.reached === undefined || item.reached >= n).slice(0, 3)
  if (next.length > 0) lines.push(`## 接下来的主线节点\n${next.map((item) => `- ${item.title}${item.plan !== '' ? `（计划第 ${item.plan} 章）` : ''}`).join('\n')}`)
  if (extras.style !== undefined && extras.style.trim() !== '') lines.push(`## 文风规范（${state.book.styleFile ?? ''}）\n${extras.style.length > 6000 ? `${extras.style.slice(0, 6000)}\n……（后面省略）` : extras.style}`)
  return lines.join('\n\n')
}

/** The readable views written next to the data: 现状.md, 人物.md, 关系.md, 问题.md. */
export function views(state: StoryState): Record<string, string> {
  const last = state.chapters[state.chapters.length - 1]?.n ?? 0
  const people = state.people
    .map((person) => {
      const persona = person.persona.map((item) => `- ${item.k}：${item.v}${item.lock === true ? '（锁定）' : ''}`).join('\n')
      const attrs = person.attrs.map((attr) => `- ${attr.k}：${attr.h.map((value) => `[第${value.c}章] ${value.v}`).join(' → ')}`).join('\n')
      const events = person.events.map((event) => `- [第${event.c}章] ${event.v}${event.s === '手写' ? '（手写）' : ''}`).join('\n')
      return `## ${person.name}${person.aliases.length > 0 ? `（${person.aliases.join('、')}）` : ''}\n${person.meta}${person.main ? ' · 主要人物' : ''} · 第 ${person.from} 章起\n\n### 人格设定\n${persona || '（无）'}\n\n### 属性\n${attrs || '（无）'}\n\n### 事件\n${events || '（无）'}`
    })
    .join('\n\n')
  const layer = (label: string, entries: readonly Entry[]): string => (entries.length === 0 ? '' : `${label}:\n${entries.map((value) => `  - [${value.c === 0 ? '前史' : `第${value.c}章`}] ${value.v}${value.why !== undefined ? `（${value.why}）` : ''} · ${value.s}`).join('\n')}`)
  const relations = state.relations.map((relation) => [`## ${relation.a} — ${relation.b}`, layer('人际', relation.social), layer(`${relation.a} → ${relation.b}`, relation.ab), layer(`${relation.b} → ${relation.a}`, relation.ba)].filter((item) => item !== '').join('\n')).join('\n\n')
  const issues = state.issues.map((issue) => `- ${issue.title}：${issue.detail}（${issue.from}）`).join('\n')
  return {
    '现状.md': `${statusText(state)}\n`,
    '人物.md': `#《${state.book.title}》人物（截至第 ${last} 章，插件生成，改动请在面板或对话里做）\n\n${people}\n`,
    '关系.md': `#《${state.book.title}》关系（插件生成）\n\n${relations}\n`,
    '问题.md': `#《${state.book.title}》等作者拍板的问题（插件生成）\n\n${issues || '（没有）'}\n`,
  }
}
