/**
 * What the host half and the browser half of the novel panel say to each other.
 * Everything here is plain data: the host derives one `StoryState` per book
 * from the chapter analyses plus the author's own edits, and the browser half
 * draws it. Item ids are stable across reloads, so an edit, a confirmation or
 * a removal can name the item it is about.
 * @module dsh-novel-panel/shared/protocol
 */

/**
 * Every route lives under this prefix on the dsh web server:
 *
 *   GET  /state?session=ID              PanelState for the conversation: the book chosen in this conversation's panel,
 *                                       else the book its working directory belongs to, else the last book opened anywhere
 *   GET  /probe?session=ID              {book, novel}: cheap check whether the conversation has a book or sits in a novel folder
 *   GET  /books                         BookSummary[]: every bound book
 *   GET  /browse[?path=ABS]             FolderListing: the subfolders of a folder (default: the home folder), for choosing a novel folder
 *   POST /select   {session, root: string | null}                 → PanelState (a bound book: show it in this conversation and give it to
 *                                                                    the writing model here; another folder: unbound with what can be bound
 *                                                                    in it; null: back to the working directory's book)
 *   GET  /models                        ModelCatalog
 *   POST /bind     {session, candidate: BindCandidate}            → PanelState (writes _设定/配置.yml, selects the book for the conversation,
 *                                                                    then reads the outline and analyses every chapter in the background)
 *   POST /edit     EditRequest                                    → StoryState
 *   POST /analyze  {root, chapters: number[] | 'all' | 'pending'} → AnalysisState ('pending': new, changed and stale chapters)
 *   POST /cancel   {root}                                         → AnalysisState
 *   POST /route    {root, route: ModelRoute | null}               → AnalysisState (null: the plugin default, Gemini 4 Hydrogen)
 */
export const PANEL_PREFIX = '/novel-panel'

/** The JSON envelope of every route. */
export type ApiResult<T> = { ok: true; value: T } | { ok: false; error: string }

export interface ModelRoute {
  provider: string
  model: string
  /** Reasoning effort id, when the model offers one (e.g. high). */
  effort?: string
}

/** Where an item came from. `手写` items were written by the author (in the panel or through the writing model's tool) and are locked. */
export type Source = '大纲' | '设定' | 'AI' | '手写'

/** One dated value: an attribute value, a relation layer value, an event. Chapter 0 is the back story (前史). */
export interface Entry {
  id: string
  /** The chapter it holds from; 0 is the back story. */
  c: number
  /** The value (an event's text, an attribute's value, a relation's label). */
  v: string
  /** Why it changed (relations) or a remark (attributes). */
  why?: string
  s: Source
  /** Written by the author or locked by them: the analysis never overwrites it. */
  lock?: boolean
  /** Added by the latest analysis and not yet looked at. */
  fresh?: boolean
}

export interface PersonaItem {
  /** 性格, 说话方式, 底线, 动机 or any key the author adds. */
  k: string
  v: string
  s: Source
  lock?: boolean
}

export type AttributeType = '文字' | '数字' | '等级' | '清单'

export interface Attribute {
  k: string
  type: AttributeType
  /** Oldest first. */
  h: Entry[]
}

export interface Person {
  /** The canonical name; also the id. */
  name: string
  short: string
  aliases: string[]
  /** One line: age, identity. */
  meta: string
  /** First chapter the person appears in (0: back story only). */
  from: number
  main: boolean
  /** Appears only by mention (a parent on the phone, a dead lover). */
  offstage: boolean
  persona: PersonaItem[]
  attrs: Attribute[]
  /** Oldest first. */
  events: Entry[]
}

/**
 * The relation between two people. `social` is the shared label (主仆, 母女);
 * `ab` is what a feels toward b, `ba` what b feels toward a. Each list is oldest first.
 */
export interface Relation {
  id: string
  a: string
  b: string
  social: Entry[]
  ab: Entry[]
  ba: Entry[]
}

export interface TimePoint {
  c: number
  /** The story's own date or season for the chapter, e.g. 「十月底」. */
  label: string
  /** The time words found in the chapter. */
  anchors: string[]
  s: Source
}

export interface Milestone {
  id: string
  title: string
  /** The chapter the outline plans it for, as written (「13」 or 「1–2」); empty when the outline does not say. */
  plan: string
  /** The chapter where it was actually written, when it has been. */
  reached?: number
}

export interface Foreshadow {
  id: string
  title: string
  detail: string
  planted: number
  /** The chapter that paid it off. */
  resolved?: number
  note?: string
  s: Source
}

export interface OutlineRow {
  c: number
  /** The outline's plan for the chapter (may be empty). */
  plan: string
  /** The analysis's summary of what the chapter actually does. */
  actual: string
  /** What differs, when it does. */
  deviation?: string
}

export type IssueKind = 'rule' | 'fact' | 'time' | 'outline' | 'foreshadow' | 'stale'

export interface Issue {
  id: string
  kind: IssueKind
  title: string
  detail: string
  /** The chapter it is about, when one. */
  c?: number
  /** Where it was found, in words: 「第 5 章分析」「伏笔检查」. */
  from: string
  /** A starting instruction for the writing model, for 「放进对话框」. */
  draft: string
}

/** A fact the latest analyses added, for the author to spot-check. */
export interface Fact {
  /** The id of the item it is about (an Entry id). */
  id: string
  /** 「人物 · 周明远 · 第21章」 */
  kind: string
  text: string
}

export interface StyleStats {
  paras: number
  /** Paragraphs over 160 characters. */
  long: number
  /** Runs of four or more sentences of at most ten characters. */
  shortRuns: number
  /** Next clause starting with the last two characters of the one before. */
  chained: number
  /** 「像是」. */
  seemsLike: number
}

export type ChapterStatus = 'ok' | 'new' | 'changed' | 'stale' | 'queued' | 'analyzing' | 'error'

export interface ChapterInfo {
  n: number
  title: string
  /** Path relative to the book root. */
  file: string
  /** Chinese characters in the text. */
  chars: number
  status: ChapterStatus
  /** Set when status is error. */
  error?: string
  analyzedAt?: string
  style: StyleStats
}

export interface AnalysisState {
  running: boolean
  /** Chapter numbers waiting, in order. */
  queue: number[]
  /** The chapter being analysed now. */
  current?: number
  /** What is happening, in words. */
  phase?: string
  lastError?: string
  /** The route analyses use, and where it came from: the book's own choice, the plugin default, or the harness default when the plugin default is not installed. */
  route?: ModelRoute
  routeFrom: 'book' | 'default' | 'harness' | 'none'
  /** The plugin default (shown for the 「默认」 choice). */
  defaultRoute: ModelRoute
}

export interface BookInfo {
  /** Absolute path of the book folder (the one holding _设定/). */
  root: string
  title: string
  genre: string
  chapterDir: string
  outlineFile?: string
  styleFile?: string
  rules: string[]
  attributeKeys: { k: string; type: AttributeType }[]
  mainCharacters: string[]
}

export interface StoryState {
  book: BookInfo
  chapters: ChapterInfo[]
  /** Total Chinese characters. */
  words: number
  /** The latest analysed chapter's 「故事到哪了」, keyed by chapter for the slider. */
  progress: Record<number, string>
  people: Person[]
  relations: Relation[]
  timeline: TimePoint[]
  milestones: Milestone[]
  foreshadow: Foreshadow[]
  outline: OutlineRow[]
  issues: Issue[]
  /** Issues the author closed, newest first (titles only). */
  resolved: string[]
  facts: Fact[]
  analysis: AnalysisState
  /** Set while the book is being set up (the first reading of the outline). */
  bootstrapping?: boolean
}

/** A bound book, for the book chooser. */
export interface BookSummary {
  root: string
  title: string
  genre: string
  chapters: number
  /** Total Chinese characters. */
  words: number
  /** Chapters with an up-to-date analysis. */
  analyzed: number
}

/** What /state and /select return for a conversation. */
export type PanelState =
  | {
      kind: 'book'
      state: StoryState
      books: BookSummary[]
      /** How the book was picked: chosen in this conversation's panel, the working directory, or the last book opened. */
      via: 'selected' | 'workspace' | 'recent'
    }
  | {
      kind: 'unbound'
      cwd?: string
      /** The folder chosen in the panel, when the author picked one that is not bound yet. */
      folder?: string
      candidates: BindCandidate[]
      books: BookSummary[]
    }

export interface FolderEntry {
  name: string
  path: string
  /** Chapter-like files directly inside (第X章…, Chapter N, 01-…). */
  chapterCount: number
  /** Already bound (holds _设定/配置.yml). */
  isBook: boolean
}

/** A folder and its subfolders, for choosing a novel folder in the panel. */
export interface FolderListing {
  path: string
  parent?: string
  home: string
  chapterCount: number
  isBook: boolean
  folders: FolderEntry[]
}

/** A folder that looks like a novel, offered for binding. */
export interface BindCandidate {
  root: string
  title: string
  chapterDir: string
  chapterCount: number
  sample: string[]
  outlineFile?: string
  styleFile?: string
  settingFiles: string[]
  ignore: string[]
}

export interface ModelCatalog {
  groups: { id: string; name: string; models: { id: string; name: string }[] }[]
}

/**
 * Edits from the panel. Every one names the book by its root. Edited and added
 * items become 手写 and locked.
 */
export type EditRequest =
  | { op: 'persona'; root: string; person: string; items: { k: string; v: string; lock: boolean }[] }
  | { op: 'person.add'; root: string; name: string; meta: string; from: number }
  | { op: 'person.main'; root: string; person: string; main: boolean }
  | { op: 'attr.add'; root: string; person: string; key: string; type?: AttributeType; c: number; v: string; note?: string }
  | { op: 'event.add'; root: string; person: string; c: number; t: string }
  | { op: 'relation.add'; root: string; a: string; b: string; layer: 'social' | 'ab' | 'ba'; c: number; v: string; why: string }
  | { op: 'item.edit'; root: string; id: string; v: string }
  | { op: 'item.remove'; root: string; id: string }
  | { op: 'fact.confirm'; root: string; id: string }
  | { op: 'issue.close'; root: string; id: string }
  | { op: 'foreshadow.add'; root: string; title: string; detail: string; c: number }
  | { op: 'foreshadow.resolve'; root: string; id: string; c: number; note?: string }

/** The four model tools' names, shared so the panel can mention them. */
export const TOOL_NAMES = {
  context: 'novel_context',
  record: 'novel_record',
  issues: 'novel_issues',
  config: 'novel_config',
} as const

/** Chinese numerals for chapter numbers (1 → 一, 21 → 二十一, 105 → 一百零五). */
export function chineseNumber(n: number): string {
  const digits = '零一二三四五六七八九'
  if (!Number.isInteger(n) || n < 0) return String(n)
  if (n < 10) return digits[n] ?? String(n)
  if (n < 20) return `十${n % 10 === 0 ? '' : digits[n % 10]}`
  if (n < 100) return `${digits[Math.floor(n / 10)]}十${n % 10 === 0 ? '' : digits[n % 10]}`
  if (n < 1000) {
    const rest = n % 100
    return `${digits[Math.floor(n / 100)]}百${rest === 0 ? '' : rest < 10 ? `零${digits[rest]}` : rest < 20 ? `一${chineseNumber(rest)}` : chineseNumber(rest)}`
  }
  return String(n)
}

/** The value of an entry list at a chapter (the last one at or before it). */
export function valueAt(list: readonly Entry[], chapter: number): Entry | undefined {
  let found: Entry | undefined
  for (const entry of list) if (entry.c <= chapter) found = entry
  return found
}
