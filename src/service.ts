/**
 * The host-side service: the bound books, their folder watchers, the analysis
 * queue of each book, the author's edits, and what the routes and the model
 * tools ask of a book.
 *
 * A book is opened once (from the registry at start, or when bound) and kept
 * in memory: its configuration, chapter files, stored analyses, edits and the
 * derived state. A change in the chapter folder rescans the book after a quiet
 * moment; new and changed chapters are analysed one at a time, in chapter
 * order, because each analysis reads the story as it stood before it. A
 * chapter whose earlier chapters changed is only marked stale (可能过期).
 * @module dsh-novel-panel/service
 */
import { createHash, randomUUID } from 'node:crypto'
import { existsSync, readdirSync, statSync, watch, type FSWatcher } from 'node:fs'
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { basename, dirname, extname, isAbsolute, join, resolve, sep } from 'node:path'
import { parse as parseYaml } from 'yaml'
import { AnalysisError, bootstrapPrompt, callModel, chapterPrompt, parseBootstrap, parseChapter, type LlmFace } from './analyze'
import { CONFIG_FILE, DATA_DIR, chapterOfName, configForCandidate, configOf, configYaml, detectCandidates, isBook, readBookFile, readConfig, scanChapters, writeConfig, type BookConfig, type ChapterFile } from './book'
import { briefText, contextStamp, deriveState, stateBefore, statusText, views } from './derive'
import type { AnalysisState, BindCandidate, BookSummary, EditRequest, FolderListing, ModelCatalog, ModelRoute, PanelState, PersonaItem, StoryState } from './shared/protocol'
import { BookStore, type BaseData, type ChapterRecord, type Edits } from './store'

export interface HostFaces {
  llm(): LlmFace | undefined
  /** The harness-wide default model, when there is one. */
  defaultRoute(): ModelRoute | undefined
  /** A conversation's working directory. */
  cwdOf(sessionId: string): string | undefined
}

export interface ServiceOptions {
  /** Where the list of bound books is kept. */
  registryDir: string
  /** The quiet time after a file change before the book is rescanned. */
  debounceMs: number
  /** One model call's limit. */
  callTimeoutMs: number
  /** Analyse new and changed chapters on their own (off in tests). */
  autoAnalyze: boolean
}

/** Who is asking: a conversation and its working directory. */
export interface Where {
  sessionId?: string
  cwd?: string
}

export const DEFAULT_OPTIONS: ServiceOptions = {
  registryDir: join(homedir(), '.dsh', 'novel-panel'),
  debounceMs: 5000,
  callTimeoutMs: 6 * 60_000,
  autoAnalyze: true,
}

/** The analysis model when a book has not chosen one: Gemini 4 Hydrogen through Antigravity, thinking high. */
export const DEFAULT_ROUTE: ModelRoute = { provider: 'antigravity', model: 'gemini-4-hydrogen', effort: 'high' }

export class PanelError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'PanelError'
  }
}

interface Book {
  root: string
  store: BookStore
  config: BookConfig
  files: ChapterFile[]
  records: Map<number, ChapterRecord>
  base?: BaseData
  edits: Edits
  state: StoryState
  errors: Map<number, string>
  /** The hash of the text that failed, so an unchanged chapter is not retried on its own. */
  errorHash: Map<number, string>
  queue: number[]
  current?: number
  phase?: string
  lastError?: string
  running: boolean
  bootstrapping: boolean
  abort?: AbortController
  watchers: FSWatcher[]
  timer?: ReturnType<typeof setTimeout>
  /** Serialises rescans and edits of this book. */
  lock: Promise<unknown>
}

function within(path: string, root: string): boolean {
  const a = resolve(path)
  const b = resolve(root)
  return a === b || a.startsWith(b + sep)
}

function uid(): string {
  return `m:${randomUUID().slice(0, 8)}`
}

export class NovelService {
  private readonly books = new Map<string, Book>()
  private readonly opening = new Map<string, Promise<Book>>()
  private readonly rootCache = new Map<string, { roots: string[]; at: number }>()
  private readonly novelCache = new Map<string, { yes: boolean; at: number }>()
  /** The book each conversation's panel shows (and gives to its writing model), when the author picked one. */
  private readonly selections = new Map<string, string>()
  /** The book opened last in any panel, shown where nothing else applies. */
  private last: string | undefined
  private disposed = false

  constructor(
    private readonly faces: HostFaces,
    private readonly options: ServiceOptions = DEFAULT_OPTIONS,
  ) {}

  // ---------- lifecycle ----------

  /** Open the books bound earlier. */
  async start(): Promise<void> {
    await this.loadSelections()
    for (const root of await this.registry()) {
      if (isBook(root)) void this.open(root).catch(() => undefined)
    }
  }

  dispose(): void {
    this.disposed = true
    for (const book of this.books.values()) {
      book.abort?.abort()
      if (book.timer !== undefined) clearTimeout(book.timer)
      for (const watcher of book.watchers) watcher.close()
    }
    this.books.clear()
  }

  private registryPath(): string {
    return join(this.options.registryDir, 'books.json')
  }

  private async registry(): Promise<string[]> {
    try {
      const value: unknown = JSON.parse(await readFile(this.registryPath(), 'utf8'))
      return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []
    } catch {
      return []
    }
  }

  private selectionsPath(): string {
    return join(this.options.registryDir, 'sessions.json')
  }

  private async loadSelections(): Promise<void> {
    try {
      const value = JSON.parse(await readFile(this.selectionsPath(), 'utf8')) as { selections?: Record<string, unknown>; last?: unknown }
      for (const [session, root] of Object.entries(value.selections ?? {})) if (typeof root === 'string') this.selections.set(session, root)
      if (typeof value.last === 'string') this.last = value.last
    } catch {
      // nothing chosen yet
    }
  }

  private async saveSelections(): Promise<void> {
    const entries = [...this.selections.entries()].slice(-500)
    await mkdir(this.options.registryDir, { recursive: true })
    await writeFile(this.selectionsPath(), JSON.stringify({ selections: Object.fromEntries(entries), ...(this.last !== undefined ? { last: this.last } : {}) }, null, 1), 'utf8')
  }

  private async choose(sessionId: string, root: string): Promise<void> {
    this.selections.delete(sessionId)
    this.selections.set(sessionId, root)
    this.last = root
    await this.saveSelections()
  }

  private async remember(root: string): Promise<void> {
    const roots = await this.registry()
    if (roots.includes(root)) return
    await mkdir(this.options.registryDir, { recursive: true })
    await writeFile(this.registryPath(), JSON.stringify([...roots, root], null, 1), 'utf8')
  }

  private async open(root: string): Promise<Book> {
    const known = this.books.get(root)
    if (known !== undefined) return known
    const pending = this.opening.get(root)
    if (pending !== undefined) return pending
    const promise = this.load(root).finally(() => this.opening.delete(root))
    this.opening.set(root, promise)
    return promise
  }

  private async load(root: string): Promise<Book> {
    const store = new BookStore(root)
    const config = await readConfig(root)
    const files = await scanChapters(root, config)
    const base = await store.base()
    const book: Book = {
      root,
      store,
      config,
      files,
      records: await store.chapters(),
      ...(base !== undefined ? { base } : {}),
      edits: await store.edits(),
      state: undefined as unknown as StoryState,
      errors: new Map(),
      errorHash: new Map(),
      queue: [],
      running: false,
      bootstrapping: false,
      watchers: [],
      lock: Promise.resolve(),
    }
    this.derive(book)
    this.books.set(root, book)
    this.watch(book)
    await this.writeViews(book)
    if (this.options.autoAnalyze) this.queuePending(book, base === undefined)
    return book
  }

  private watch(book: Book): void {
    const kick = (): void => {
      if (this.disposed) return
      if (book.timer !== undefined) clearTimeout(book.timer)
      book.timer = setTimeout(() => {
        book.timer = undefined
        void this.rescan(book).catch(() => undefined)
      }, this.options.debounceMs)
    }
    const chapterDir = join(book.root, book.config.chapterDir)
    try {
      book.watchers.push(
        watch(chapterDir, { recursive: true }, (_event, name) => {
          const path = typeof name === 'string' ? name : ''
          if (path.split(sep)[0] === DATA_DIR) return
          kick()
        }),
      )
    } catch {
      // A folder that cannot be watched is rescanned when the panel asks for it.
    }
    try {
      book.watchers.push(
        watch(join(book.root, DATA_DIR), (_event, name) => {
          if (name === CONFIG_FILE) kick()
        }),
      )
    } catch {
      // same
    }
  }

  /** Read the configuration and the chapter folder again; queue what changed. */
  private async rescan(book: Book): Promise<void> {
    await this.serial(book, async () => {
      try {
        book.config = await readConfig(book.root)
      } catch (error) {
        book.lastError = `配置读不出来：${error instanceof Error ? error.message : String(error)}`
      }
      book.files = await scanChapters(book.root, book.config)
      this.derive(book)
      await this.writeViews(book)
    })
    if (this.options.autoAnalyze) this.queuePending(book, false)
  }

  private async serial<T>(book: Book, task: () => Promise<T>): Promise<T> {
    const run = book.lock.then(task, task)
    book.lock = run.catch(() => undefined)
    return run
  }

  /** Whether the provider of the plugin default model is installed. */
  private defaultAvailable(): boolean {
    try {
      return this.faces.llm()?.listProviders?.().some((provider) => provider.id === DEFAULT_ROUTE.provider) ?? false
    } catch {
      return false
    }
  }

  /** The book's own model, else the plugin default, else the harness default. */
  private routeOf(book: Book): { route?: ModelRoute; from: AnalysisState['routeFrom'] } {
    if (book.config.route !== undefined) return { route: book.config.route, from: 'book' }
    if (this.defaultAvailable()) return { route: DEFAULT_ROUTE, from: 'default' }
    const harness = this.faces.defaultRoute()
    return harness !== undefined ? { route: harness, from: 'harness' } : { from: 'none' }
  }

  private analysisState(book: Book): AnalysisState {
    const { route, from } = this.routeOf(book)
    return {
      running: book.running,
      queue: [...book.queue],
      ...(book.current !== undefined ? { current: book.current } : {}),
      ...(book.phase !== undefined ? { phase: book.phase } : {}),
      ...(book.lastError !== undefined ? { lastError: book.lastError } : {}),
      ...(route !== undefined ? { route } : {}),
      routeFrom: from,
      defaultRoute: DEFAULT_ROUTE,
    }
  }

  private derive(book: Book): void {
    book.state = deriveState({
      root: book.root,
      config: book.config,
      files: book.files,
      records: book.records,
      ...(book.base !== undefined ? { base: book.base } : {}),
      edits: book.edits,
      analysis: this.analysisState(book),
      bootstrapping: book.bootstrapping,
      errors: book.errors,
    })
  }

  /** The state with the analysis part as of now. */
  private fresh(book: Book): StoryState {
    return { ...book.state, analysis: this.analysisState(book), ...(book.bootstrapping ? { bootstrapping: true } : {}) }
  }

  private async writeViews(book: Book): Promise<void> {
    try {
      for (const [name, content] of Object.entries(views(book.state))) await book.store.writeView(name, content)
    } catch {
      // The views are a convenience; the panel works without them.
    }
  }

  // ---------- analysis ----------

  private queuePending(book: Book, withBootstrap: boolean): void {
    const pending = book.state.chapters.filter((chapter) => (chapter.status === 'new' || chapter.status === 'changed' || chapter.status === 'error') && book.errorHash.get(chapter.n) !== book.files.find((file) => file.n === chapter.n)?.hash).map((chapter) => chapter.n)
    if (pending.length === 0 && !withBootstrap) return
    this.enqueue(book, pending, withBootstrap)
  }

  private enqueue(book: Book, chapters: number[], withBootstrap: boolean): void {
    for (const n of chapters) if (!book.queue.includes(n) && book.current !== n) book.queue.push(n)
    book.queue.sort((x, y) => x - y)
    if (withBootstrap) book.bootstrapping = true
    this.derive(book)
    if (!book.running) void this.run(book)
  }

  private route(book: Book): ModelRoute {
    const { route } = this.routeOf(book)
    if (route === undefined) throw new AnalysisError('还没有分析模型：在面板顶部选一个，或者在 DSH 里设一个默认模型', 'route')
    return route
  }

  private llm(): LlmFace {
    const llm = this.faces.llm()
    if (llm === undefined) throw new AnalysisError('DSH 的模型服务还没准备好', 'route')
    return llm
  }

  private async call(book: Book, system: string, user: string, parse: (answer: string) => void): Promise<ModelRoute> {
    const route = this.route(book)
    const llm = this.llm()
    const controller = new AbortController()
    const outer = book.abort
    const stop = (): void => controller.abort()
    outer?.signal.addEventListener('abort', stop, { once: true })
    const timer = setTimeout(stop, this.options.callTimeoutMs)
    // Thinking models can spend the whole output budget on thought: one retry with a much larger budget.
    const ask = async (prompt: string): Promise<string> => {
      try {
        return await callModel(llm, route, system, prompt, controller.signal, 16_000)
      } catch (error) {
        if (!(error instanceof AnalysisError) || error.code !== 'empty' || controller.signal.aborted) throw error
        book.phase = `${book.phase ?? ''}（输出长度不够，加大后重试）`
        return callModel(llm, route, system, prompt, controller.signal, 48_000)
      }
    }
    try {
      const answer = await ask(user)
      try {
        parse(answer)
      } catch (error) {
        if (!(error instanceof AnalysisError) || error.code !== 'json') throw error
        book.phase = `${book.phase ?? ''}（结果格式不对，重试一次）`
        parse(await ask(`${user}\n\n只输出一个合法的 JSON 对象，不要任何别的文字。`))
      }
      return route
    } catch (error) {
      if (outer?.signal.aborted === true) throw new AnalysisError('已停止', 'aborted')
      if (controller.signal.aborted) throw new AnalysisError('模型太久没回答，已放弃这一次', 'model')
      throw error
    } finally {
      clearTimeout(timer)
      outer?.signal.removeEventListener('abort', stop)
    }
  }

  private async bootstrap(book: Book): Promise<void> {
    book.phase = '正在读大纲和设定'
    const outline = await readBookFile(book.root, book.config.outlineFile)
    const settings: { name: string; text: string }[] = []
    for (const name of book.config.settingFiles) {
      const text = await readBookFile(book.root, name)
      if (text !== undefined) settings.push({ name, text })
    }
    const { system, user } = bootstrapPrompt(book.config, outline, settings, book.files.map((file) => ({ n: file.n, title: file.title })))
    let base: BaseData | undefined
    await this.call(book, system, user, (answer) => {
      base = parseBootstrap(answer)
    })
    if (base === undefined) return
    book.base = base
    await book.store.saveBase(base)
    // A first reading fills what the author has not set yet.
    let changed = false
    if (book.config.mainCharacters.length === 0) {
      book.config.mainCharacters = base.characters.filter((item) => item.main).map((item) => item.name)
      changed = true
    }
    if (book.config.attributes.length === 0 && base.suggestedAttributes.length > 0) {
      book.config.attributes = base.suggestedAttributes
      changed = true
    }
    if (book.config.genre === '' && base.genre !== undefined && base.genre !== '') {
      book.config.genre = base.genre
      changed = true
    }
    if (book.config.rules.length === 0 && base.suggestedRules.length > 0) {
      book.config.rules = base.suggestedRules
      changed = true
    }
    if (changed) await writeConfig(book.root, book.config)
  }

  private async analyzeChapter(book: Book, n: number): Promise<void> {
    const file = book.files.find((item) => item.n === n)
    if (file === undefined) return
    const text = await readFile(file.abs, 'utf8')
    const hash = createHash('sha1').update(text).digest('hex')
    book.phase = `正在分析第 ${n} 章「${file.title}」`
    const { system, user } = chapterPrompt({
      config: book.config,
      state: stateBefore(book.state, n),
      ...(book.base?.outline.find((item) => item.c === n)?.plan !== undefined ? { plan: book.base.outline.find((item) => item.c === n)?.plan } : {}),
      ...(book.records.get(n - 1)?.result.summary !== undefined ? { previousSummary: book.records.get(n - 1)?.result.summary } : {}),
      n,
      title: file.title,
      text,
    })
    let result: ChapterRecord['result'] | undefined
    const route = await this.call(book, system, user, (answer) => {
      result = parseChapter(answer)
    })
    if (result === undefined) return
    const record: ChapterRecord = { n, file: file.file, title: file.title, hash, context: contextStamp(book.files, n), analyzedAt: new Date().toISOString(), route, result }
    book.records.set(n, record)
    await book.store.saveChapter(record)
    book.errors.delete(n)
    book.errorHash.delete(n)
  }

  private async run(book: Book): Promise<void> {
    if (book.running) return
    book.running = true
    book.abort = new AbortController()
    book.lastError = undefined
    try {
      if (book.bootstrapping) {
        try {
          await this.bootstrap(book)
        } catch (error) {
          book.lastError = `读大纲没有成功：${error instanceof Error ? error.message : String(error)}`
          if (error instanceof AnalysisError && (error.code === 'aborted' || error.code === 'route')) {
            book.queue = []
            return
          }
        } finally {
          book.bootstrapping = false
          this.derive(book)
        }
      }
      while (book.queue.length > 0 && !this.disposed) {
        const n = book.queue.shift()
        if (n === undefined) break
        book.current = n
        this.derive(book)
        try {
          await this.analyzeChapter(book, n)
        } catch (error) {
          const message = error instanceof Error ? error.message : String(error)
          if (error instanceof AnalysisError && (error.code === 'aborted' || error.code === 'route')) {
            book.lastError = error.code === 'aborted' ? undefined : message
            book.queue = []
            break
          }
          book.errors.set(n, message)
          const hash = book.files.find((file) => file.n === n)?.hash
          if (hash !== undefined) book.errorHash.set(n, hash)
          book.lastError = `第 ${n} 章：${message}`
        } finally {
          book.current = undefined
          this.derive(book)
        }
      }
    } finally {
      book.running = false
      book.current = undefined
      book.phase = undefined
      book.abort = undefined
      this.derive(book)
      await this.writeViews(book)
    }
  }

  // ---------- what the routes ask ----------

  /** The books a working directory belongs to, read without waiting (cached briefly). */
  rootsForCwd(cwd: string | undefined): string[] {
    if (cwd === undefined || cwd === '') return []
    const cached = this.rootCache.get(cwd)
    if (cached !== undefined && Date.now() - cached.at < 30_000) return cached.roots
    const roots: string[] = []
    let dir = resolve(cwd)
    for (let depth = 0; depth < 6; depth++) {
      if (isBook(dir)) {
        roots.push(dir)
        break
      }
      const parent = dirname(dir)
      if (parent === dir) break
      dir = parent
    }
    if (roots.length === 0) {
      const children = (folder: string): string[] => {
        try {
          return readdirSync(folder, { withFileTypes: true })
            .filter((entry) => entry.isDirectory() && !entry.name.startsWith('.') && entry.name !== 'node_modules' && entry.name !== DATA_DIR)
            .map((entry) => join(folder, entry.name))
        } catch {
          return []
        }
      }
      for (const child of children(cwd)) {
        if (isBook(child)) roots.push(child)
        else for (const grandchild of children(child)) if (isBook(grandchild)) roots.push(grandchild)
      }
    }
    for (const root of this.books.keys()) if (within(cwd, root) && !roots.includes(root)) roots.unshift(root)
    this.rootCache.set(cwd, { roots, at: Date.now() })
    return roots
  }

  /** Whether a working directory holds an unbound novel (a folder with chapter files), read without waiting. */
  looksLikeNovel(cwd: string | undefined): boolean {
    if (cwd === undefined || cwd === '') return false
    const cached = this.novelCache.get(cwd)
    if (cached !== undefined && Date.now() - cached.at < 60_000) return cached.yes
    const count = (folder: string): number => {
      try {
        return readdirSync(folder).filter((name) => ['.md', '.txt'].includes(extname(name).toLowerCase()) && chapterOfName(basename(name, extname(name))) !== undefined).length
      } catch {
        return 0
      }
    }
    let yes = count(cwd) >= 3
    if (!yes) {
      try {
        for (const name of readdirSync(cwd).slice(0, 60)) {
          const child = join(cwd, name)
          if (!statSync(child).isDirectory()) continue
          if (count(child) >= 3) yes = true
          else for (const inner of readdirSync(child).slice(0, 30)) if (statSync(join(child, inner), { throwIfNoEntry: false })?.isDirectory() === true && count(join(child, inner)) >= 3) yes = true
          if (yes) break
        }
      } catch {
        // not a novel
      }
    }
    this.novelCache.set(cwd, { yes, at: Date.now() })
    return yes
  }

  private forget(cwd: string): void {
    this.rootCache.delete(cwd)
    this.novelCache.delete(cwd)
  }

  /**
   * The book a conversation works on: the one chosen in its panel, else the one
   * its working directory belongs to, else (for the panel only) the last book opened.
   */
  private rootFor(sessionId: string | undefined, cwd: string | undefined, recent: boolean): { root: string; via: 'selected' | 'workspace' | 'recent' } | undefined {
    const chosen = sessionId !== undefined ? this.selections.get(sessionId) : undefined
    if (chosen !== undefined && isBook(chosen)) return { root: chosen, via: 'selected' }
    const own = this.rootsForCwd(cwd)[0]
    if (own !== undefined) return { root: own, via: 'workspace' }
    if (recent && this.last !== undefined && isBook(this.last)) return { root: this.last, via: 'recent' }
    return undefined
  }

  /** Whether a conversation has a book or sits in a novel folder (no disk scan beyond a quick look). */
  probe(sessionId: string): { book: boolean; novel: boolean } {
    const cwd = this.faces.cwdOf(sessionId)
    const book = this.rootFor(sessionId, cwd, false) !== undefined
    return { book, novel: book || this.looksLikeNovel(cwd) }
  }

  /** Every bound book, for the chooser. */
  async bookList(): Promise<BookSummary[]> {
    const out: BookSummary[] = []
    for (const root of await this.registry()) {
      if (!isBook(root)) continue
      try {
        const book = await this.open(root)
        out.push({ root, title: book.config.title, genre: book.config.genre, chapters: book.files.length, words: book.state.words, analyzed: book.state.chapters.filter((chapter) => chapter.status === 'ok').length })
      } catch {
        // a book whose configuration cannot be read is left out of the list
      }
    }
    return out
  }

  async panelState(sessionId: string): Promise<PanelState> {
    const cwd = this.faces.cwdOf(sessionId)
    const found = this.rootFor(sessionId, cwd, true)
    if (found === undefined) return { kind: 'unbound', ...(cwd !== undefined ? { cwd } : {}), candidates: cwd !== undefined ? await detectCandidates(cwd) : [], books: await this.bookList() }
    const book = await this.open(found.root)
    return { kind: 'book', state: this.fresh(book), books: await this.bookList(), via: found.via }
  }

  /**
   * Show a folder in a conversation's panel: a bound book (or a folder inside
   * one) opens; another folder lists what can be bound in it; null goes back to
   * the working directory's book.
   */
  async select(sessionId: string, folder: string | null): Promise<PanelState> {
    if (folder === null) {
      this.selections.delete(sessionId)
      await this.saveSelections()
      return this.panelState(sessionId)
    }
    if (!isAbsolute(folder) || !existsSync(folder)) throw new PanelError('这个文件夹不存在')
    let dir = resolve(folder)
    for (let depth = 0; depth < 4; depth++) {
      if (isBook(dir)) {
        await this.remember(dir)
        await this.choose(sessionId, dir)
        await this.open(dir)
        return this.panelState(sessionId)
      }
      const parent = dirname(dir)
      if (parent === dir) break
      dir = parent
    }
    const cwd = this.faces.cwdOf(sessionId)
    return { kind: 'unbound', ...(cwd !== undefined ? { cwd } : {}), folder: resolve(folder), candidates: await detectCandidates(folder), books: await this.bookList() }
  }

  /** The subfolders of a folder, for choosing a novel folder in the panel. */
  async browse(path?: string): Promise<FolderListing> {
    const home = homedir()
    const start = path !== undefined && path !== '' ? resolve(path) : this.last !== undefined && existsSync(this.last) ? dirname(this.last) : home
    if (!isAbsolute(start) || !existsSync(start) || !statSync(start).isDirectory()) throw new PanelError('这个文件夹不存在')
    const chapterCount = async (folder: string): Promise<number> => {
      try {
        return (await readdir(folder)).filter((name) => ['.md', '.txt'].includes(extname(name).toLowerCase()) && chapterOfName(basename(name, extname(name))) !== undefined).length
      } catch {
        return 0
      }
    }
    let entries: string[] = []
    try {
      entries = (await readdir(start, { withFileTypes: true }))
        .filter((entry) => entry.isDirectory() && !entry.name.startsWith('.') && entry.name !== 'node_modules' && entry.name !== DATA_DIR)
        .map((entry) => entry.name)
        .sort((x, y) => x.localeCompare(y, 'zh'))
        .slice(0, 300)
    } catch {
      throw new PanelError('这个文件夹打不开')
    }
    const folders = await Promise.all(entries.map(async (name) => ({ name, path: join(start, name), chapterCount: await chapterCount(join(start, name)), isBook: isBook(join(start, name)) })))
    const parent = dirname(start)
    return { path: start, ...(parent !== start ? { parent } : {}), home, chapterCount: await chapterCount(start), isBook: isBook(start), folders }
  }

  async bind(sessionId: string, candidate: BindCandidate): Promise<PanelState> {
    const cwd = this.faces.cwdOf(sessionId)
    // The candidate must be one the panel could have offered: in the working directory or in a folder the author chose.
    const places = [cwd, candidate.root, dirname(candidate.root), dirname(dirname(candidate.root))].filter((place): place is string => place !== undefined && existsSync(place))
    let match: BindCandidate | undefined
    for (const place of places) {
      match = (await detectCandidates(place)).find((item) => item.root === candidate.root)
      if (match !== undefined) break
    }
    if (match === undefined) throw new PanelError('这个文件夹里没找到章节，或者已经绑定过了')
    await this.bindRoot(match)
    await this.choose(sessionId, match.root)
    if (cwd !== undefined) this.forget(cwd)
    return this.panelState(sessionId)
  }

  private async bindRoot(candidate: BindCandidate): Promise<Book> {
    if (!isBook(candidate.root)) await writeConfig(candidate.root, configForCandidate(candidate))
    await this.remember(candidate.root)
    this.rootCache.clear()
    return this.open(candidate.root)
  }

  private async bookAt(root: string): Promise<Book> {
    if (!isBook(root)) throw new PanelError('这本书还没绑定')
    return this.open(root)
  }

  async analyze(root: string, chapters: number[] | 'all' | 'pending'): Promise<AnalysisState> {
    const book = await this.bookAt(root)
    book.errorHash.clear()
    const wanted = chapters === 'all' ? book.files.map((file) => file.n) : chapters === 'pending' ? book.state.chapters.filter((chapter) => chapter.status !== 'ok').map((chapter) => chapter.n) : chapters.filter((n) => book.files.some((file) => file.n === n))
    this.enqueue(book, wanted, book.base === undefined)
    return this.analysisState(book)
  }

  cancel(root: string): AnalysisState {
    const book = this.books.get(root)
    if (book === undefined) throw new PanelError('这本书还没打开')
    book.queue = []
    book.abort?.abort()
    this.derive(book)
    return this.analysisState(book)
  }

  async setRoute(root: string, route: ModelRoute | null): Promise<AnalysisState> {
    const book = await this.bookAt(root)
    await this.serial(book, async () => {
      if (route === null) delete book.config.route
      else book.config.route = route
      await writeConfig(book.root, book.config)
      this.derive(book)
    })
    return this.analysisState(book)
  }

  async catalog(): Promise<ModelCatalog> {
    const llm = this.faces.llm()
    if (llm?.listProviders === undefined || llm.listModels === undefined) return { groups: [] }
    const groups = await Promise.all(
      llm.listProviders().map(async (provider) => {
        try {
          const models = await llm.listModels!(provider.id)
          return { id: provider.id, name: provider.name !== undefined && provider.name !== '' ? provider.name : provider.id, models: models.map((model) => ({ id: model.id, name: model.name || model.id })) }
        } catch {
          return undefined
        }
      }),
    )
    return { groups: groups.filter((group): group is NonNullable<typeof group> => group !== undefined && group.models.length > 0) }
  }

  // ---------- edits ----------

  async edit(request: EditRequest): Promise<StoryState> {
    const book = await this.bookAt(request.root)
    await this.serial(book, async () => {
      this.applyEdit(book, request)
      await book.store.saveEdits(book.edits)
      this.derive(book)
      await this.writeViews(book)
    })
    return this.fresh(book)
  }

  private applyEdit(book: Book, request: EditRequest): void {
    const edits = book.edits
    const need = (value: string, what: string): string => {
      const text = value.trim()
      if (text === '') throw new PanelError(`${what}不能是空的`)
      return text.slice(0, 400)
    }
    const chapter = (value: number): number => (Number.isFinite(value) ? Math.max(0, Math.min(Math.floor(value), 9999)) : 0)
    switch (request.op) {
      case 'persona': {
        const current = book.state.people.find((person) => person.name === request.person)?.persona ?? []
        edits.persona[request.person] = request.items
          .filter((item) => item.k.trim() !== '' && item.v.trim() !== '')
          .map((item): PersonaItem => {
            const before = current.find((old) => old.k === item.k)
            const same = before !== undefined && before.v === item.v.trim()
            return { k: item.k.trim(), v: item.v.trim(), s: same ? before.s : '手写', ...(item.lock ? { lock: true } : {}) }
          })
        return
      }
      case 'person.add':
        if (book.state.people.some((person) => person.name === request.name.trim())) throw new PanelError('已经有这个人物了')
        edits.people.push({ name: need(request.name, '名字').slice(0, 20), meta: request.meta.trim(), from: chapter(request.from) || 1, aliases: [] })
        return
      case 'person.main':
        edits.main[request.person] = request.main
        return
      case 'attr.add':
        edits.attrs.push({ id: uid(), who: request.person, k: need(request.key, '属性名').slice(0, 16), ...(request.type !== undefined ? { type: request.type } : {}), c: chapter(request.c), v: need(request.v, '值'), ...(request.note !== undefined && request.note.trim() !== '' ? { note: request.note.trim() } : {}) })
        return
      case 'event.add':
        edits.events.push({ id: uid(), who: request.person, c: chapter(request.c), t: need(request.t, '事件') })
        return
      case 'relation.add': {
        const v = need(request.v, '关系')
        const why = request.why.trim()
        if (request.layer === 'social') edits.relations.push({ id: uid(), a: request.a, b: request.b, layer: 'social', c: chapter(request.c), v, why })
        else if (request.layer === 'ab') edits.relations.push({ id: uid(), a: request.a, b: request.b, layer: 'emotion', c: chapter(request.c), v, why })
        else edits.relations.push({ id: uid(), a: request.b, b: request.a, layer: 'emotion', c: chapter(request.c), v, why })
        return
      }
      case 'item.edit': {
        const v = need(request.v, '内容')
        if (request.id.startsWith('m:')) {
          const attr = edits.attrs.find((item) => item.id === request.id)
          if (attr !== undefined) attr.v = v
          const event = edits.events.find((item) => item.id === request.id)
          if (event !== undefined) event.t = v
          const relation = edits.relations.find((item) => item.id === request.id)
          if (relation !== undefined) relation.v = v
          const shadow = edits.foreshadow.find((item) => item.id === request.id)
          if (shadow !== undefined) shadow.title = v
        } else edits.overrides[request.id] = v
        return
      }
      case 'item.remove':
        if (request.id.startsWith('m:')) {
          edits.attrs = edits.attrs.filter((item) => item.id !== request.id)
          edits.events = edits.events.filter((item) => item.id !== request.id)
          edits.relations = edits.relations.filter((item) => item.id !== request.id)
          edits.foreshadow = edits.foreshadow.filter((item) => item.id !== request.id)
        } else if (!edits.removed.includes(request.id)) edits.removed.push(request.id)
        return
      case 'fact.confirm':
        if (!edits.confirmed.includes(request.id)) edits.confirmed.push(request.id)
        return
      case 'issue.close': {
        const issue = book.state.issues.find((item) => item.id === request.id)
        edits.closedIssues[request.id] = issue?.title ?? request.id
        return
      }
      case 'foreshadow.add':
        edits.foreshadow.push({ id: uid(), title: need(request.title, '伏笔').slice(0, 30), detail: request.detail.trim(), c: chapter(request.c) || 1 })
        return
      case 'foreshadow.resolve':
        edits.foreshadowResolved[request.id] = { c: chapter(request.c), note: request.note?.trim() ?? '' }
        return
    }
  }

  // ---------- what the writing model asks ----------

  /** The book a conversation works on (chosen in its panel, or its working directory's), or a readable refusal. */
  private async bookFor(where: Where): Promise<Book> {
    const found = this.rootFor(where.sessionId, where.cwd, false)
    if (found === undefined) throw new PanelError('这个对话还没有对应的小说：请作者在右侧「故事」面板里选一个小说文件夹，或者用 novel_config 的 bind 绑定当前工作目录里的小说。')
    return this.open(found.root)
  }

  /** Whether a conversation has a book (chosen in its panel or by its working directory), read without waiting. */
  hasBook(where: Where): boolean {
    return this.rootFor(where.sessionId, where.cwd, false) !== undefined
  }

  /** 「故事现状」 for the context of every turn; '' when the directory has no book or it is not loaded yet. */
  statusFor(where: Where): string {
    const root = this.rootFor(where.sessionId, where.cwd, false)?.root
    if (root === undefined) {
      return this.looksLikeNovel(where.cwd) ? '【故事面板】这个工作目录像一部小说的文件夹，还没绑定故事面板。作者说「绑定这本书」时，调用 novel_config（action: bind）。' : ''
    }
    const book = this.books.get(root)
    if (book === undefined) {
      void this.open(root).catch(() => undefined)
      return ''
    }
    return statusText(book.state)
  }

  async brief(where: Where, chapter?: number): Promise<string> {
    const book = await this.bookFor(where)
    const last = book.files[book.files.length - 1]?.n ?? 0
    const n = chapter !== undefined && chapter > 0 ? Math.floor(chapter) : last + 1
    const plan = book.base?.outline.find((item) => item.c === n)?.plan
    const style = await readBookFile(book.root, book.config.styleFile)
    return briefText(book.state, n, { ...(plan !== undefined ? { plan } : {}), ...(style !== undefined ? { style } : {}) })
  }

  async record(where: Where, input: { kind: string; person?: string; other?: string; key?: string; value: string; chapter?: number; layer?: string; why?: string }): Promise<string> {
    const book = await this.bookFor(where)
    const last = book.files[book.files.length - 1]?.n ?? 1
    const c = input.chapter !== undefined && input.chapter >= 0 ? Math.floor(input.chapter) : last
    const person = (name: string | undefined): string => {
      const wanted = (name ?? '').trim()
      const found = book.state.people.find((item) => item.name === wanted || item.aliases.includes(wanted))
      if (found === undefined) throw new PanelError(`没有叫「${wanted}」的人物。现有人物：${book.state.people.map((item) => item.name).join('、')}`)
      return found.name
    }
    const root = book.root
    switch (input.kind) {
      case 'event':
        await this.edit({ op: 'event.add', root, person: person(input.person), c, t: input.value })
        return `已记下：第 ${c} 章，${person(input.person)}：${input.value}（锁定）`
      case 'attribute':
        if (input.key === undefined || input.key.trim() === '') throw new PanelError('记属性要给 key（属性名）')
        await this.edit({ op: 'attr.add', root, person: person(input.person), key: input.key, c, v: input.value })
        return `已记下：${person(input.person)} 的 ${input.key} 从第 ${c} 章起是「${input.value}」（锁定）`
      case 'relation': {
        const a = person(input.person)
        const b = person(input.other)
        const layer = input.layer === 'social' ? 'social' : 'ab'
        await this.edit({ op: 'relation.add', root, a, b, layer, c, v: input.value, why: input.why ?? '' })
        return layer === 'social' ? `已记下：第 ${c} 章起 ${a}—${b} 的人际关系是「${input.value}」（锁定）` : `已记下：第 ${c} 章起 ${a} 对 ${b} 的情绪是「${input.value}」（锁定）`
      }
      case 'persona': {
        const name = person(input.person)
        const key = (input.key ?? '').trim()
        if (key === '') throw new PanelError('记人格设定要给 key，如 性格、说话方式、底线、动机')
        const items = (book.state.people.find((item) => item.name === name)?.persona ?? []).map((item) => ({ k: item.k, v: item.v, lock: item.lock === true }))
        const existing = items.find((item) => item.k === key)
        if (existing !== undefined) {
          existing.v = input.value
          existing.lock = true
        } else items.push({ k: key, v: input.value, lock: true })
        await this.edit({ op: 'persona', root, person: name, items })
        return `已记下：${name} 的${key}：${input.value}（锁定）`
      }
      case 'foreshadow':
        await this.edit({ op: 'foreshadow.add', root, title: input.value, detail: input.why ?? '', c })
        return `已记下伏笔：第 ${c} 章「${input.value}」`
      case 'rule':
        await this.serial(book, async () => {
          if (!book.config.rules.includes(input.value.trim())) book.config.rules.push(input.value.trim())
          await writeConfig(book.root, book.config)
          this.derive(book)
          await this.writeViews(book)
        })
        return `已加入锁定规则：${input.value}`
      default:
        throw new PanelError('kind 只能是 event、attribute、relation、persona、foreshadow、rule')
    }
  }

  async issues(where: Where, action: string, id?: string): Promise<string> {
    const book = await this.bookFor(where)
    if (action === 'close') {
      if (id === undefined || !book.state.issues.some((issue) => issue.id === id)) throw new PanelError('没有这个问题 id；先用 action: list 查看')
      await this.edit({ op: 'issue.close', root: book.root, id })
      return `已标记解决：${id}`
    }
    if (book.state.issues.length === 0) return '没有等作者拍板的问题。'
    return book.state.issues.map((issue) => `- [${issue.id}] ${issue.title}：${issue.detail}（${issue.from}）`).join('\n')
  }

  async configure(where: Where, action: string, yaml?: string): Promise<string> {
    if (action === 'bind') {
      const cwd = where.cwd
      if (cwd === undefined) throw new PanelError('不知道当前工作目录')
      const existing = this.rootsForCwd(cwd)[0]
      if (existing !== undefined) return `已经绑定：${existing}`
      const candidates = await detectCandidates(cwd)
      const candidate = candidates[0]
      if (candidate === undefined) throw new PanelError('当前工作目录里没找到像小说的文件夹（至少三个「第X章」这样命名的文件）')
      const book = await this.bindRoot(candidate)
      if (where.sessionId !== undefined) await this.choose(where.sessionId, book.root)
      this.forget(cwd)
      return `已绑定《${book.config.title}》：${book.root}，章节目录「${book.config.chapterDir || '（根目录）'}」，${book.files.length} 章${candidate.outlineFile !== undefined ? `，大纲 ${candidate.outlineFile}` : ''}${candidate.styleFile !== undefined ? `，文风 ${candidate.styleFile}` : ''}。正在后台读大纲并逐章分析，进度在右侧「故事」面板。配置在 ${DATA_DIR}/${CONFIG_FILE}，可以用 action: get / set 查看和修改。${candidates.length > 1 ? `（还有 ${candidates.length - 1} 个候选，可在面板里绑定）` : ''}`
    }
    const book = await this.bookFor(where)
    if (action === 'get') return configYaml(book.config)
    if (action === 'reread') {
      this.enqueue(book, [], true)
      return '正在重新读大纲和设定；人物、主线节点和每章计划会更新，作者改过的条目保留。'
    }
    if (action === 'set') {
      if (yaml === undefined || yaml.trim() === '') throw new PanelError('set 要给出完整的 yaml')
      const raw = parseYaml(yaml) as unknown
      if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) throw new PanelError('yaml 不是一份配置')
      const config = configOf(raw as Record<string, unknown>, book.root)
      if (!existsSync(join(book.root, config.chapterDir))) throw new PanelError(`章节目录不存在：${config.chapterDir}`)
      await this.serial(book, async () => {
        book.config = config
        await writeConfig(book.root, config)
        book.files = await scanChapters(book.root, config)
        this.derive(book)
        await this.writeViews(book)
      })
      if (this.options.autoAnalyze) this.queuePending(book, false)
      return `配置已更新。现在 ${book.files.length} 章，主要人物：${config.mainCharacters.join('、') || '（未指定）'}。`
    }
    throw new PanelError('action 只能是 get、set、bind、reread')
  }
}
