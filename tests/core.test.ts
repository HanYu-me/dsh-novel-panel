import { mkdtemp, mkdir, readFile, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { parseBootstrap, parseChapter, readJsonObject } from '../src/analyze'
import { chapterOfName, configForCandidate, detectCandidates, parseNumber, readConfig, scanChapters, writeConfig } from '../src/book'
import { contextStamp, deriveState, statusText } from '../src/derive'
import { DEFAULT_ROUTE, NovelService } from '../src/service'
import { chineseNumber, valueAt } from '../src/shared/protocol'
import { emptyEdits, type ChapterAnalysis, type ChapterRecord } from '../src/store'

describe('chapter numbers', () => {
  it('reads Chinese and Arabic numerals', () => {
    expect(parseNumber('二十一')).toBe(21)
    expect(parseNumber('十')).toBe(10)
    expect(parseNumber('十二')).toBe(12)
    expect(parseNumber('一百零五')).toBe(105)
    expect(parseNumber('021')).toBe(21)
    expect(parseNumber('abc')).toBeUndefined()
    for (const n of [1, 9, 10, 11, 20, 21, 99, 100, 105, 120]) expect(parseNumber(chineseNumber(n))).toBe(n)
  })

  it('finds the chapter in file names', () => {
    expect(chapterOfName('第二十一章-每天')).toEqual({ n: 21, title: '每天' })
    expect(chapterOfName('第021章 下山')).toEqual({ n: 21, title: '下山' })
    expect(chapterOfName('Chapter 5 - The Road')).toEqual({ n: 5, title: 'The Road' })
    expect(chapterOfName('05-开头')).toEqual({ n: 5, title: '开头' })
    expect(chapterOfName('大纲-灯塔')).toBeUndefined()
  })
})

describe('model answers', () => {
  it('reads JSON inside fences and with trailing commas', () => {
    expect(readJsonObject('好的：\n```json\n{"a": [1, 2,], }\n```')).toEqual({ a: [1, 2] })
    expect(() => readJsonObject('没有')).toThrow()
  })

  it('normalises a chapter analysis and drops empty deviations', () => {
    const result = parseChapter(JSON.stringify({ summary: 's', deviation: '基本一致。', relations: [{ a: '甲', b: '乙', layer: 'social', to: '师徒', why: 'x' }, { a: '甲', b: '甲', to: 'x' }], conflicts: [{ kind: 'weird', text: 't' }] }))
    expect(result.deviation).toBe('')
    expect(result.relations).toHaveLength(1)
    expect(result.conflicts[0]?.kind).toBe('fact')
    expect(parseChapter(JSON.stringify({ conflicts: [{ kind: 'rule', text: '本章未到第19章，无冲突。' }], deviation: '大纲说跨四天，正文一致；另加一段' })).conflicts).toEqual([])
    expect(parseChapter(JSON.stringify({ deviation: '大纲计划含工具，正文未明确出现，以铃铛替代' })).deviation).not.toBe('')
    expect(result.events).toEqual([])
  })

  it('keeps bootstrap relations between known characters only', () => {
    const base = parseBootstrap(JSON.stringify({ characters: [{ name: '甲', main: true }, { name: '乙' }], relations: [{ a: '甲', b: '乙', social: '师徒' }, { a: '甲', b: '丙', social: 'x' }], milestones: [{ title: '开端', plan: '1-2' }] }))
    expect(base.relations).toHaveLength(1)
    expect(base.milestones[0]).toEqual({ id: 'm1', title: '开端', plan: '1–2' })
  })
})

function analysis(partial: Partial<ChapterAnalysis>): ChapterAnalysis {
  return { summary: '', progress: '', time: { label: '', anchors: [] }, characters: [], events: [], attributes: [], relations: [], milestones: [], planted: [], resolved: [], deviation: '', conflicts: [], ...partial }
}

describe('a book on disk', () => {
  it('detects, binds, scans and derives', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'np-'))
    const root = join(dir, '书')
    await mkdir(join(root, '章节'), { recursive: true })
    await mkdir(join(root, '备份'), { recursive: true })
    for (const [n, title] of [[1, '开头'], [2, '中间'], [3, '结尾'], [10, '十']] as const) await writeFile(join(root, '章节', `第${chineseNumber(n)}章-${title}.md`), `# 第${chineseNumber(n)}章 ${title}\n\n正文${n}。很短。`)
    await writeFile(join(root, '大纲.md'), '# 大纲')
    await writeFile(join(root, '文风规范.md'), '# 文风')
    await writeFile(join(root, '备份', '第一章-旧.md'), '旧')

    const [candidate] = await detectCandidates(dir)
    expect(candidate).toMatchObject({ root, chapterDir: '章节', chapterCount: 4, outlineFile: '大纲.md', styleFile: '文风规范.md' })
    await writeConfig(root, configForCandidate(candidate!))
    const config = await readConfig(root)
    expect(config.ignore).toContain('备份')
    expect(await readFile(join(root, '_设定', '配置.yml'), 'utf8')).toContain('章节目录: 章节')

    const files = await scanChapters(root, config)
    expect(files.map((file) => [file.n, file.title])).toEqual([[1, '开头'], [2, '中间'], [3, '结尾'], [10, '十']])

    const record = (n: number, result: ChapterAnalysis): ChapterRecord => ({ n, file: '', title: '', hash: files.find((file) => file.n === n)!.hash, context: contextStamp(files, n), analyzedAt: `2026-01-0${n}`, result })
    const records = new Map<number, ChapterRecord>([
      [1, record(1, analysis({ characters: [{ name: '甲', aliases: ['小甲'], isNew: true, meta: '学生', offstage: false }, { name: '乙', aliases: [], isNew: true, meta: '老师', offstage: false }], relations: [{ a: '甲', b: '乙', layer: 'social', to: '师生', why: '' }, { a: '小甲', b: '乙', layer: 'emotion', to: '怕', why: '' }], planted: [{ title: '旧信', detail: '抽屉里的信' }], progress: '开头' }))],
      [2, record(2, analysis({ relations: [{ a: '乙', b: '甲', layer: 'emotion', to: '看重', why: '' }], conflicts: [{ kind: 'rule', text: '违反了规则', quote: '' }], events: [{ who: '甲', text: '搬家' }] }))],
    ])
    const edits = emptyEdits()
    edits.overrides['c2:e0'] = '搬进宿舍'
    const state = deriveState({ root, config, files, records, edits, analysis: { running: false, queue: [], routeFrom: 'none', defaultRoute: { provider: 'antigravity', model: 'gemini-4-hydrogen' } }, bootstrapping: false, errors: new Map() })
    expect(state.chapters.map((chapter) => chapter.status)).toEqual(['ok', 'ok', 'new', 'new'])
    const relation = state.relations[0]!
    expect([relation.a, relation.b]).toEqual(['甲', '乙'])
    expect(relation.social.map((entry) => entry.v)).toEqual(['师生'])
    expect(relation.ab.map((entry) => entry.v)).toEqual(['怕'])
    expect(relation.ba.map((entry) => entry.v)).toEqual(['看重'])
    expect(state.people.find((person) => person.name === '甲')?.events[0]).toMatchObject({ v: '搬进宿舍', s: '手写', lock: true })
    expect(state.issues.map((issue) => issue.kind)).toContain('rule')
    expect(state.facts.map((fact) => fact.id)).toContain('c2:r0')
    expect(valueAt(relation.ba, 1)).toBeUndefined()
    expect(statusText(state)).toContain('写到第 10 章')

    // An earlier chapter changes: its analysis is out of date, the later one may be.
    await writeFile(join(root, '章节', '第一章-开头.md'), '改过了')
    const after = await scanChapters(root, config)
    const again = deriveState({ root, config, files: after, records, edits, analysis: { running: false, queue: [], routeFrom: 'none', defaultRoute: { provider: 'antigravity', model: 'gemini-4-hydrogen' } }, bootstrapping: false, errors: new Map() })
    expect(again.chapters.slice(0, 2).map((chapter) => chapter.status)).toEqual(['changed', 'stale'])
  })
})

describe('choosing a novel folder', () => {
  it('opens a bound book from any folder inside it and binds a chosen folder', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'np-'))
    const make = async (name: string): Promise<string> => {
      const root = join(dir, name)
      await mkdir(join(root, '章节'), { recursive: true })
      for (const n of [1, 2, 3]) await writeFile(join(root, '章节', `第${chineseNumber(n)}章-x${n}.md`), `正文${n}`)
      return root
    }
    const bound = await make('甲书')
    const fresh = await make('乙书')
    await writeConfig(bound, configForCandidate((await detectCandidates(bound))[0]!))
    const workspace = join(dir, '别处')
    await mkdir(workspace)
    const service = new NovelService({ llm: () => undefined, defaultRoute: () => undefined, cwdOf: () => workspace }, { registryDir: join(dir, '.registry'), debounceMs: 60_000, callTimeoutMs: 1000, autoAnalyze: false })

    expect((await service.panelState('s1')).kind).toBe('unbound')
    expect(service.hasBook({ sessionId: 's1', cwd: workspace })).toBe(false)

    // The chapter folder of a bound book opens the book.
    const opened = await service.select('s1', join(bound, '章节'))
    expect(opened.kind === 'book' && opened.state.book.root).toBe(bound)
    expect(opened.kind === 'book' && opened.via).toBe('selected')
    expect(opened.kind === 'book' && opened.state.analysis.route).toBeUndefined()
    expect(opened.kind === 'book' && opened.state.analysis.defaultRoute).toEqual(DEFAULT_ROUTE)
    expect(service.hasBook({ sessionId: 's1', cwd: workspace })).toBe(true)
    expect(service.hasBook({ sessionId: 's2', cwd: workspace })).toBe(false)
    expect(service.statusFor({ sessionId: 's1', cwd: workspace })).toContain(join(bound, '章节'))

    // Another conversation sees the last book in its panel, but its writing model gets nothing.
    const other = await service.panelState('s2')
    expect(other.kind === 'book' && other.via).toBe('recent')
    expect(service.statusFor({ sessionId: 's2', cwd: workspace })).toBe('')

    // A folder that is not bound offers itself for binding; binding selects it.
    const offered = await service.select('s2', fresh)
    expect(offered.kind).toBe('unbound')
    const candidate = offered.kind === 'unbound' ? offered.candidates[0] : undefined
    expect(candidate?.root).toBe(fresh)
    const after = await service.bind('s2', candidate!)
    expect(after.kind === 'book' && after.state.book.root).toBe(fresh)
    expect(after.books.map((book) => book.title).sort()).toEqual(['乙书', '甲书'])

    // Back to the working directory: nothing there.
    expect((await service.select('s1', null)).kind).toBe('book')
    const listing = await service.browse(dir)
    expect(listing.folders.find((folder) => folder.name === '甲书')?.isBook).toBe(true)
    expect((await service.browse(join(bound))).folders.find((folder) => folder.name === '章节')?.chapterCount).toBe(3)
    service.dispose()
  })
})
