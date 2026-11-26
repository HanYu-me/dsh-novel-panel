/**
 * What the panel keeps on disk for a book, under <root>/_设定/.data/:
 *
 * - base.json — the first reading of the outline and setting files (characters
 *   and their persona, back-story relations, milestones, the outline per chapter);
 * - chapters/<n>.json — one analysis per chapter, with the hash of the text it read;
 * - edits.json — everything the author changed or added (always wins over the analyses).
 *
 * The readable views (现状.md, 人物.md, 关系.md …) next to .data are written by
 * views.ts from the derived state; they are outputs, not inputs.
 * @module dsh-novel-panel/store
 */
import { mkdir, readdir, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { DATA_DIR } from './book'
import type { AttributeType, ModelRoute, PersonaItem } from './shared/protocol'

export interface BaseCharacter {
  name: string
  aliases: string[]
  meta: string
  main: boolean
  offstage: boolean
  /** 0 when the outline does not say. */
  firstChapter: number
  persona: Record<string, string>
}

export interface BaseRelation {
  a: string
  b: string
  social: string
  aToB: string
  bToA: string
  why: string
}

export interface BaseData {
  version: 1
  createdAt: string
  characters: BaseCharacter[]
  relations: BaseRelation[]
  milestones: { id: string; title: string; plan: string }[]
  outline: { c: number; plan: string }[]
  suggestedRules: string[]
  genre?: string
  suggestedAttributes: { k: string; type: AttributeType }[]
}

export interface ChapterAnalysis {
  summary: string
  progress: string
  time: { label: string; anchors: string[] }
  characters: { name: string; aliases: string[]; isNew: boolean; meta: string; offstage: boolean }[]
  events: { who: string; text: string }[]
  attributes: { who: string; key: string; value: string; note: string }[]
  /** For `emotion`, what `a` feels toward `b`. */
  relations: { a: string; b: string; layer: 'social' | 'emotion'; to: string; why: string }[]
  milestones: string[]
  planted: { title: string; detail: string }[]
  resolved: { id: string; note: string }[]
  deviation: string
  conflicts: { kind: 'rule' | 'fact' | 'time'; text: string; quote: string }[]
}

export interface ChapterRecord {
  n: number
  file: string
  title: string
  hash: string
  /** Hash over the hashes of the chapters before it when it was analysed: when it differs now, this analysis may be out of date. */
  context: string
  analyzedAt: string
  route?: ModelRoute
  result: ChapterAnalysis
}

export interface Edits {
  version: 1
  /** The persona list of a person, as the author last saved it. */
  persona: Record<string, PersonaItem[]>
  people: { name: string; meta: string; from: number; aliases: string[] }[]
  main: Record<string, boolean>
  attrs: { id: string; who: string; k: string; type?: AttributeType; c: number; v: string; note?: string }[]
  events: { id: string; who: string; c: number; t: string }[]
  /** For `emotion`, what `a` feels toward `b`. */
  relations: { id: string; a: string; b: string; layer: 'social' | 'emotion'; c: number; v: string; why: string }[]
  foreshadow: { id: string; title: string; detail: string; c: number }[]
  foreshadowResolved: Record<string, { c: number; note: string }>
  /** New text for analysed items; an overridden item becomes 手写 and locked. */
  overrides: Record<string, string>
  removed: string[]
  confirmed: string[]
  /** Closed issue id → its title (for the 已解决 list). */
  closedIssues: Record<string, string>
}

export function emptyEdits(): Edits {
  return { version: 1, persona: {}, people: [], main: {}, attrs: [], events: [], relations: [], foreshadow: [], foreshadowResolved: {}, overrides: {}, removed: [], confirmed: [], closedIssues: {} }
}

function dataDir(root: string): string {
  return join(root, DATA_DIR, '.data')
}

async function readJson<T>(path: string): Promise<T | undefined> {
  try {
    return JSON.parse(await readFile(path, 'utf8')) as T
  } catch {
    return undefined
  }
}

/** Write through a temporary file so a crash never leaves half a file behind. */
async function writeJson(path: string, value: unknown): Promise<void> {
  const temp = `${path}.${process.pid}.tmp`
  await writeFile(temp, `${JSON.stringify(value, null, 1)}\n`, 'utf8')
  await rename(temp, path)
}

export class BookStore {
  constructor(readonly root: string) {}

  private async ensure(): Promise<void> {
    await mkdir(join(dataDir(this.root), 'chapters'), { recursive: true })
  }

  async base(): Promise<BaseData | undefined> {
    return readJson<BaseData>(join(dataDir(this.root), 'base.json'))
  }

  async saveBase(base: BaseData): Promise<void> {
    await this.ensure()
    await writeJson(join(dataDir(this.root), 'base.json'), base)
  }

  async edits(): Promise<Edits> {
    const stored = await readJson<Partial<Edits>>(join(dataDir(this.root), 'edits.json'))
    return { ...emptyEdits(), ...(stored ?? {}) }
  }

  async saveEdits(edits: Edits): Promise<void> {
    await this.ensure()
    await writeJson(join(dataDir(this.root), 'edits.json'), edits)
  }

  async chapters(): Promise<Map<number, ChapterRecord>> {
    const out = new Map<number, ChapterRecord>()
    let names: string[] = []
    try {
      names = await readdir(join(dataDir(this.root), 'chapters'))
    } catch {
      return out
    }
    for (const name of names) {
      if (!name.endsWith('.json')) continue
      const record = await readJson<ChapterRecord>(join(dataDir(this.root), 'chapters', name))
      if (record !== undefined && typeof record.n === 'number') out.set(record.n, record)
    }
    return out
  }

  async saveChapter(record: ChapterRecord): Promise<void> {
    await this.ensure()
    await writeJson(join(dataDir(this.root), 'chapters', `${record.n}.json`), record)
  }

  async removeChapter(n: number): Promise<void> {
    await rm(join(dataDir(this.root), 'chapters', `${n}.json`), { force: true })
  }

  /** A readable view under _设定/ (现状.md and friends). */
  async writeView(name: string, content: string): Promise<void> {
    await mkdir(join(this.root, DATA_DIR), { recursive: true })
    await writeFile(join(this.root, DATA_DIR, name), content, 'utf8')
  }
}
