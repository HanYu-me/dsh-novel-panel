/**
 * A book on disk: its configuration (<root>/_设定/配置.yml), its chapter files
 * and the folders that look like a novel but are not bound yet.
 *
 * A book's root is the folder holding `_设定/配置.yml`. The configuration uses
 * Chinese keys so the author can read and edit it; `readConfig` maps them to
 * `BookConfig`.
 * @module dsh-novel-panel/book
 */
import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import { readdir, readFile, stat, writeFile, mkdir } from 'node:fs/promises'
import { basename, dirname, extname, join, relative, resolve, sep } from 'node:path'
import { parse as parseYaml, stringify as stringifyYaml } from 'yaml'
import type { AttributeType, BindCandidate, ModelRoute, StyleStats } from './shared/protocol'
import { styleStats } from './style'

export const DATA_DIR = '_设定'
export const CONFIG_FILE = '配置.yml'

export interface BookConfig {
  title: string
  genre: string
  /** Relative to the root; '' is the root itself. */
  chapterDir: string
  extensions: string[]
  /** File or folder names (anywhere under the chapter folder) that are not chapters. */
  ignore: string[]
  outlineFile?: string
  styleFile?: string
  settingFiles: string[]
  mainCharacters: string[]
  attributes: { k: string; type: AttributeType }[]
  rules: string[]
  route?: ModelRoute
}

export interface ChapterFile {
  n: number
  title: string
  /** Relative to the root. */
  file: string
  abs: string
  hash: string
  chars: number
  style: StyleStats
}

const ATTRIBUTE_TYPES: readonly AttributeType[] = ['文字', '数字', '等级', '清单']

// ---------- Chinese numerals ----------

const DIGIT: Record<string, number> = { 零: 0, 〇: 0, 一: 1, 二: 2, 两: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 }
const UNIT: Record<string, number> = { 十: 10, 百: 100, 千: 1000 }

/** Parse 「二十一」「一百零五」「021」「十」 into a number; undefined when it is not one. */
export function parseNumber(text: string): number | undefined {
  if (/^\d+$/.test(text)) return Number(text)
  if (!/^[零〇一二两三四五六七八九十百千]+$/.test(text)) return undefined
  let total = 0
  let current = 0
  for (const char of text) {
    if (char in DIGIT) current = DIGIT[char] ?? 0
    else {
      const unit = UNIT[char] ?? 1
      total += (current === 0 ? 1 : current) * unit
      current = 0
    }
  }
  return total + current
}

const CHAPTER_PATTERNS: readonly RegExp[] = [
  /第\s*([零〇一二两三四五六七八九十百千\d]+)\s*[章回节话]/,
  /chapter\s*(\d+)/i,
  /^(\d+)(?=[\s._\-、·：:]|$)/,
]

/** The chapter number and title written in a file name (without extension). */
export function chapterOfName(name: string): { n: number; title: string } | undefined {
  for (const pattern of CHAPTER_PATTERNS) {
    const match = pattern.exec(name)
    if (match?.[1] === undefined) continue
    const n = parseNumber(match[1])
    if (n === undefined || n <= 0) continue
    const title = name.slice((match.index ?? 0) + match[0].length).replace(/^[\s._\-、·：:]+/, '').trim()
    return { n, title }
  }
  return undefined
}

// ---------- configuration ----------

function strings(value: unknown): string[] {
  if (Array.isArray(value)) return value.filter((item): item is string => typeof item === 'string' && item.trim() !== '').map((item) => item.trim())
  if (typeof value === 'string' && value.trim() !== '') return [value.trim()]
  return []
}

function text(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() !== '' ? value.trim() : undefined
}

function attributesOf(value: unknown): { k: string; type: AttributeType }[] {
  if (value === null || typeof value !== 'object') return []
  const out: { k: string; type: AttributeType }[] = []
  for (const [k, raw] of Object.entries(value as Record<string, unknown>)) {
    const typeText = typeof raw === 'string' ? raw : typeof raw === 'object' && raw !== null ? (raw as Record<string, unknown>)['类型'] : undefined
    const type = ATTRIBUTE_TYPES.find((item) => item === typeText) ?? '文字'
    if (k.trim() !== '') out.push({ k: k.trim(), type })
  }
  return out
}

/** Read <root>/_设定/配置.yml. Throws with a readable message when it cannot be read. */
export async function readConfig(root: string): Promise<BookConfig> {
  const path = join(root, DATA_DIR, CONFIG_FILE)
  const raw = parseYaml(await readFile(path, 'utf8')) as unknown
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) throw new Error(`${DATA_DIR}/${CONFIG_FILE} 不是一份配置`)
  return configOf(raw as Record<string, unknown>, root)
}

export function configOf(record: Record<string, unknown>, root: string): BookConfig {
  const route = record['分析模型']
  const routeRecord = route !== null && typeof route === 'object' ? (route as Record<string, unknown>) : undefined
  const provider = text(routeRecord?.provider ?? routeRecord?.['提供方'])
  const model = text(routeRecord?.model ?? routeRecord?.['模型'])
  const effort = text(routeRecord?.effort ?? routeRecord?.['思考强度'])
  const extensions = strings(record['章节扩展名'])
  return {
    title: text(record['书名']) ?? basename(root),
    genre: text(record['题材']) ?? '',
    chapterDir: text(record['章节目录']) ?? '',
    extensions: extensions.length > 0 ? extensions.map((item) => (item.startsWith('.') ? item : `.${item}`)) : ['.md', '.txt'],
    ignore: strings(record['忽略']),
    ...(text(record['大纲']) !== undefined ? { outlineFile: text(record['大纲']) } : {}),
    ...(text(record['文风']) !== undefined && text(record['文风']) !== '无' ? { styleFile: text(record['文风']) } : {}),
    settingFiles: strings(record['设定文件']),
    mainCharacters: strings(record['主要人物']),
    attributes: attributesOf(record['人物属性']),
    rules: strings(record['锁定规则']),
    ...(provider !== undefined && model !== undefined ? { route: { provider, model, ...(effort !== undefined ? { effort } : {}) } } : {}),
  }
}

/** The configuration as the YAML the author reads. */
export function configYaml(config: BookConfig): string {
  const record: Record<string, unknown> = {
    书名: config.title,
    题材: config.genre,
    章节目录: config.chapterDir,
    章节扩展名: config.extensions,
    忽略: config.ignore,
    大纲: config.outlineFile ?? '',
    文风: config.styleFile ?? '无',
    设定文件: config.settingFiles,
    主要人物: config.mainCharacters,
    人物属性: Object.fromEntries(config.attributes.map((item) => [item.k, item.type])),
    锁定规则: config.rules,
  }
  if (config.route !== undefined) record['分析模型'] = { provider: config.route.provider, model: config.route.model, ...(config.route.effort !== undefined ? { effort: config.route.effort } : {}) }
  const head = '# 故事面板的配置。可以手改，也可以在对话里让 AI 改（novel_config）。\n# 人物属性的类型：文字、数字、等级、清单。锁定规则是写作时绝不能违反的设定。\n'
  return head + stringifyYaml(record, { lineWidth: 0 })
}

export async function writeConfig(root: string, config: BookConfig): Promise<void> {
  await mkdir(join(root, DATA_DIR), { recursive: true })
  await writeFile(join(root, DATA_DIR, CONFIG_FILE), configYaml(config), 'utf8')
}

// ---------- discovery ----------

/** Whether a folder is a bound book. */
export function isBook(root: string): boolean {
  return existsSync(join(root, DATA_DIR, CONFIG_FILE))
}

async function subfolders(dir: string): Promise<string[]> {
  try {
    const entries = await readdir(dir, { withFileTypes: true })
    return entries.filter((entry) => entry.isDirectory() && !entry.name.startsWith('.') && entry.name !== 'node_modules' && entry.name !== DATA_DIR).map((entry) => join(dir, entry.name))
  } catch {
    return []
  }
}

/** The bound books a working directory belongs to: an ancestor book first, else books up to two levels below it. */
export async function booksFor(cwd: string): Promise<string[]> {
  let dir = resolve(cwd)
  for (let depth = 0; depth < 6; depth++) {
    if (isBook(dir)) return [dir]
    const parent = dirname(dir)
    if (parent === dir) break
    dir = parent
  }
  const found: string[] = []
  for (const child of await subfolders(cwd)) {
    if (isBook(child)) {
      found.push(child)
      continue
    }
    for (const grandchild of await subfolders(child)) if (isBook(grandchild)) found.push(grandchild)
  }
  return found.slice(0, 12)
}

const BACKUP = /^(备份|backup|backups|old|archive|旧稿|废稿|草稿箱)/i
const CHAPTER_DIR_NAMES = /^(章节|正文|chapters?|manuscript|稿件)$/i

function isIgnored(path: string, ignore: readonly string[]): boolean {
  return path.split(sep).some((part) => ignore.includes(part) || BACKUP.test(part))
}

/**
 * The chapter files of a book, numbered. Files directly in the chapter folder
 * and in one level of volume folders (第一卷/…) count; numbering restarts per
 * volume are turned into one running sequence.
 */
export async function scanChapters(root: string, config: BookConfig): Promise<ChapterFile[]> {
  const dir = join(root, config.chapterDir)
  const files: { abs: string; volume: number; n: number; title: string }[] = []
  const visit = async (folder: string, volume: number): Promise<void> => {
    let entries
    try {
      entries = await readdir(folder, { withFileTypes: true })
    } catch {
      return
    }
    for (const entry of entries) {
      const abs = join(folder, entry.name)
      if (entry.name.startsWith('.') || isIgnored(relative(root, abs), config.ignore) || entry.name === DATA_DIR) continue
      if (entry.isDirectory()) {
        if (volume === 0) {
          const v = chapterOfName(entry.name.replace(/卷/, '章'))
          if (/卷|vol|part/i.test(entry.name) && v !== undefined) await visit(abs, v.n)
        }
        continue
      }
      if (!config.extensions.includes(extname(entry.name).toLowerCase())) continue
      const stem = basename(entry.name, extname(entry.name))
      const chapter = chapterOfName(stem)
      if (chapter === undefined) continue
      files.push({ abs, volume, n: chapter.n, title: chapter.title })
    }
  }
  await visit(dir, 0)
  files.sort((x, y) => x.volume - y.volume || x.n - y.n || x.abs.localeCompare(y.abs))
  const numbers = files.map((file) => file.n)
  const sequential = new Set(numbers).size !== numbers.length || files.some((file) => file.volume > 0)
  const out: ChapterFile[] = []
  for (const [index, file] of files.entries()) {
    const content = await readFile(file.abs, 'utf8')
    out.push({
      n: sequential ? index + 1 : file.n,
      title: file.title !== '' ? file.title : titleOfText(content),
      file: relative(root, file.abs),
      abs: file.abs,
      hash: createHash('sha1').update(content).digest('hex'),
      chars: countChinese(content),
      style: styleStats(content),
    })
  }
  return out
}

function titleOfText(content: string): string {
  const first = content.split('\n').find((line) => line.trim() !== '') ?? ''
  return first.replace(/^#+\s*/, '').replace(/第\s*[零〇一二两三四五六七八九十百千\d]+\s*[章回节话]\s*/, '').trim().slice(0, 20)
}

export function countChinese(content: string): number {
  let count = 0
  for (const char of content) if (/[一-鿿]/.test(char)) count++
  return count
}

export async function readChapterText(abs: string): Promise<string> {
  return readFile(abs, 'utf8')
}

/** Read a file of the book (outline, style guide, settings) by its configured relative path, or undefined. */
export async function readBookFile(root: string, file: string | undefined): Promise<string | undefined> {
  if (file === undefined || file === '') return undefined
  try {
    return await readFile(resolve(root, file), 'utf8')
  } catch {
    return undefined
  }
}

const OUTLINE = /大纲|提纲|outline|plot/i
const STYLE = /文风|风格|style|写作规范/i
const SETTING = /设定|修改记录|人物|世界观|审阅|bible|setting|character/i

/**
 * Folders under a working directory that look like a novel: a folder with at
 * least three chapter-like files. Its book root is the folder itself, or its
 * parent when the folder is named like a chapter folder (章节, 正文, chapters).
 */
export async function detectCandidates(cwd: string): Promise<BindCandidate[]> {
  const base = resolve(cwd)
  const folders = [base]
  for (const child of await subfolders(base)) {
    if (BACKUP.test(basename(child))) continue
    folders.push(child)
    for (const grandchild of await subfolders(child)) if (!BACKUP.test(basename(grandchild))) folders.push(grandchild)
  }
  const out: BindCandidate[] = []
  const seen = new Set<string>()
  for (const folder of folders) {
    let names: string[]
    try {
      names = (await readdir(folder, { withFileTypes: true })).filter((entry) => entry.isFile()).map((entry) => entry.name)
    } catch {
      continue
    }
    const chapters = names.filter((name) => ['.md', '.txt'].includes(extname(name).toLowerCase()) && chapterOfName(basename(name, extname(name))) !== undefined)
    if (chapters.length < 3) continue
    // A chapter folder (章节, 正文) belongs to the book above it, also when it is the folder chosen.
    const root = CHAPTER_DIR_NAMES.test(basename(folder)) ? dirname(folder) : folder
    if (seen.has(root) || isBook(root)) continue
    seen.add(root)
    let rootFiles: string[] = []
    let rootDirs: string[] = []
    try {
      const entries = await readdir(root, { withFileTypes: true })
      rootFiles = entries.filter((entry) => entry.isFile() && ['.md', '.txt'].includes(extname(entry.name).toLowerCase())).map((entry) => entry.name)
      rootDirs = entries.filter((entry) => entry.isDirectory()).map((entry) => entry.name)
    } catch {
      // keep empty
    }
    const loose = rootFiles.filter((name) => chapterOfName(basename(name, extname(name))) === undefined)
    const outline = loose.find((name) => OUTLINE.test(name))
    const style = loose.find((name) => STYLE.test(name))
    const settings = loose.filter((name) => name !== outline && name !== style && SETTING.test(name))
    const sizes = await Promise.all(loose.map(async (name) => ({ name, size: (await stat(join(root, name)).catch(() => undefined))?.size ?? 0 })))
    const ignore = [...rootDirs.filter((name) => BACKUP.test(name)), ...sizes.filter((item) => item.size > 400_000).map((item) => item.name)]
    chapters.sort((x, y) => (chapterOfName(basename(x, extname(x)))?.n ?? 0) - (chapterOfName(basename(y, extname(y)))?.n ?? 0))
    out.push({
      root,
      title: basename(root),
      chapterDir: relative(root, folder),
      chapterCount: chapters.length,
      sample: chapters.slice(0, 3),
      ...(outline !== undefined ? { outlineFile: outline } : {}),
      ...(style !== undefined ? { styleFile: style } : {}),
      settingFiles: settings,
      ignore,
    })
  }
  return out.slice(0, 8)
}

/** A first configuration for a candidate the author chose. */
export function configForCandidate(candidate: BindCandidate): BookConfig {
  return {
    title: candidate.title,
    genre: '',
    chapterDir: candidate.chapterDir,
    extensions: ['.md', '.txt'],
    ignore: candidate.ignore,
    ...(candidate.outlineFile !== undefined ? { outlineFile: candidate.outlineFile } : {}),
    ...(candidate.styleFile !== undefined ? { styleFile: candidate.styleFile } : {}),
    settingFiles: candidate.settingFiles,
    mainCharacters: [],
    attributes: [],
    rules: [],
  }
}
