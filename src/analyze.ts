/**
 * The two model calls the panel makes, and turning their answers into data:
 *
 * - the first reading (bootstrap): the outline and setting files → characters
 *   with persona, back-story relations, milestones, the plan of each chapter,
 *   suggested locked rules and attributes;
 * - one chapter: its text plus the story's state before it → what happened,
 *   what changed, and what contradicts the locked rules or earlier facts.
 *
 * Both ask for one JSON object. The answers are read leniently (code fences,
 * trailing commas, missing fields) and every field is normalised.
 * @module dsh-novel-panel/analyze
 */
import type { GenerateOptions, StreamChunk } from '@deepseek-ai/dsh-llm'
import type { BookConfig } from './book'
import type { AttributeType, ModelRoute } from './shared/protocol'
import type { BaseData, ChapterAnalysis } from './store'

export interface LlmFace {
  stream(options: GenerateOptions): AsyncIterable<StreamChunk>
  listProviders?(): ReadonlyArray<{ id: string; name?: string }>
  listModels?(provider: string): Promise<ReadonlyArray<{ id: string; name: string }>>
}

export class AnalysisError extends Error {
  constructor(message: string, readonly code: 'model' | 'empty' | 'json' | 'aborted' | 'route') {
    super(message)
    this.name = 'AnalysisError'
  }
}

/** One model call; returns the answer's text. */
export async function callModel(llm: LlmFace, route: ModelRoute, system: string, user: string, signal: AbortSignal, maxTokens = 12_000): Promise<string> {
  let text = ''
  let failure: string | undefined
  let finish: string | undefined
  try {
    const effort = route.effort !== undefined ? { reasoningEffort: route.effort as GenerateOptions['reasoningEffort'] } : {}
    for await (const chunk of llm.stream({ provider: route.provider, model: route.model, ...effort, system, messages: [{ role: 'user', content: [{ type: 'text', text: user }] }], maxTokens, temperature: 0.2, signal })) {
      if (chunk.type === 'text-delta') text += chunk.text
      else if (chunk.type === 'finish') {
        finish = chunk.reason.kind
        if (chunk.reason.kind === 'error' || chunk.reason.kind === 'aborted') failure = chunk.reason.failure.message
      }
    }
  } catch (error) {
    if (signal.aborted) throw new AnalysisError('已停止', 'aborted')
    throw new AnalysisError(`模型出错：${error instanceof Error ? error.message : String(error)}`, 'model')
  }
  if (signal.aborted) throw new AnalysisError('已停止', 'aborted')
  if (failure !== undefined && text.trim() === '') throw new AnalysisError(`模型出错：${failure}`, 'model')
  if (text.trim() === '') throw new AnalysisError(finish === 'max-tokens' ? '模型把输出长度用完了，没写出结果' : '模型没有回答', 'empty')
  return text
}

/** The first JSON object in a model answer. */
export function readJsonObject(answer: string): Record<string, unknown> {
  const unfenced = answer.replace(/```(?:json)?/gi, '')
  const start = unfenced.indexOf('{')
  const end = unfenced.lastIndexOf('}')
  if (start < 0 || end <= start) throw new AnalysisError('模型的回答里没有 JSON', 'json')
  const body = unfenced.slice(start, end + 1)
  for (const candidate of [body, body.replace(/,\s*([}\]])/g, '$1')]) {
    try {
      const value: unknown = JSON.parse(candidate)
      if (value !== null && typeof value === 'object' && !Array.isArray(value)) return value as Record<string, unknown>
    } catch {
      // try the next repair
    }
  }
  throw new AnalysisError('模型的 JSON 读不出来', 'json')
}

// ---------- small readers ----------

function str(value: unknown, max = 400): string {
  return typeof value === 'string' ? value.trim().slice(0, max) : typeof value === 'number' ? String(value) : ''
}

function list(value: unknown): unknown[] {
  return Array.isArray(value) ? value : []
}

function rec(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : {}
}

function strs(value: unknown, max = 40): string[] {
  return list(value)
    .map((item) => str(item, max))
    .filter((item) => item !== '')
}

function int(value: unknown): number {
  const n = typeof value === 'number' ? value : Number.parseInt(str(value), 10)
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0
}

const ATTRIBUTE_TYPES: readonly AttributeType[] = ['文字', '数字', '等级', '清单']

function clip(text: string, max: number): string {
  return text.length <= max ? text : `${text.slice(0, max)}\n……（后面省略 ${text.length - max} 字）`
}

// ---------- bootstrap ----------

const BOOTSTRAP_SYSTEM = `你是小说设定整理助手。只根据给你的材料整理，材料里没有的不要编造。只输出一个 JSON 对象，不要输出任何别的文字。所有文字用简洁的中文。`

export function bootstrapPrompt(config: BookConfig, outline: string | undefined, settings: { name: string; text: string }[], chapterTitles: { n: number; title: string }[]): { system: string; user: string } {
  const parts: string[] = []
  parts.push(`【书名】${config.title}${config.genre !== '' ? `\n【题材】${config.genre}` : ''}`)
  if (config.mainCharacters.length > 0) parts.push(`【作者指定的主要人物】${config.mainCharacters.join('、')}`)
  if (chapterTitles.length > 0) parts.push(`【已有章节】${chapterTitles.map((item) => `第${item.n}章 ${item.title}`).join('；')}`)
  parts.push(outline !== undefined ? `【大纲】\n${clip(outline, 40_000)}` : '【大纲】（没有大纲文件）')
  for (const file of settings) parts.push(`【设定文件：${file.name}】\n${clip(file.text, 16_000)}`)
  parts.push(`【要你输出的 JSON】
{
  "characters": [{"name": "规范名", "aliases": ["别的叫法"], "meta": "一句：年龄 · 身份", "main": true, "offstage": false, "firstChapter": 1, "persona": {"性格": "", "说话方式": "", "底线": "", "动机": ""}}],
  "relations": [{"a": "人物名", "b": "人物名", "social": "人际关系，2-6字，如 主仆、师徒、母女、旧情人", "aToB": "a 对 b 的情绪，2-6字", "bToA": "b 对 a 的情绪，2-6字", "why": "依据，20字以内"}],
  "milestones": [{"title": "主线上的关键转折，10字以内", "plan": "计划在第几章，如 13 或 1-2；大纲没说就空"}],
  "outline": [{"c": 1, "plan": "这一章计划写什么，60字以内"}],
  "rules": ["写作时绝不能违反的设定，一句一条"],
  "attributes": [{"k": "值得逐章记录的人物属性名，如 住处、余额、境界", "type": "文字|数字|等级|清单"}],
  "genre": "题材，4 字以内，如 都市情感、悬疑推理、玄幻修仙"
}
说明：
- characters：有名有姓或反复出现的人物都列上；main 表示主线主要人物；offstage 表示只被提到、不正面出场（如电话里的家人）；firstChapter 是第一次出场的章，不知道写 0；persona 四项只写材料里有依据的，没有就写空字符串。
- relations：只写第一章开始之前就已经存在的关系（前史），而且双方在第一章前就认识；故事里才建立的关系不要写。
- milestones：5 到 12 个，按顺序。
- outline：大纲里每一章都写一条；大纲没有分章就返回空数组。
- rules：只收材料里明确写出、必须遵守的规则，最多 10 条。
- attributes：3 到 6 个，是人物自身会随剧情变化的状态（住处、钱、身体状态、身份、随身带的东西），不要把和别人的关系、别人的情况当成属性。`)
  return { system: BOOTSTRAP_SYSTEM, user: parts.join('\n\n') }
}

export function parseBootstrap(answer: string): BaseData {
  const json = readJsonObject(answer)
  const characters = list(json.characters)
    .map(rec)
    .map((item) => {
      const persona: Record<string, string> = {}
      for (const [k, v] of Object.entries(rec(item.persona))) {
        const value = str(v, 200)
        if (value !== '') persona[k] = value
      }
      return { name: str(item.name, 20), aliases: strs(item.aliases, 20), meta: str(item.meta, 60), main: item.main === true, offstage: item.offstage === true, firstChapter: int(item.firstChapter), persona }
    })
    .filter((item) => item.name !== '')
  const names = new Set(characters.map((item) => item.name))
  return {
    version: 1,
    createdAt: new Date().toISOString(),
    characters,
    relations: list(json.relations)
      .map(rec)
      .map((item) => ({ a: str(item.a, 20), b: str(item.b, 20), social: str(item.social, 30), aToB: str(item.aToB, 30), bToA: str(item.bToA, 30), why: str(item.why, 80) }))
      .filter((item) => names.has(item.a) && names.has(item.b) && item.a !== item.b),
    milestones: list(json.milestones)
      .map(rec)
      .map((item, index) => ({ id: `m${index + 1}`, title: str(item.title, 40), plan: str(item.plan, 12).replace(/-/g, '–') }))
      .filter((item) => item.title !== ''),
    outline: list(json.outline)
      .map(rec)
      .map((item) => ({ c: int(item.c), plan: str(item.plan, 300) }))
      .filter((item) => item.c > 0 && item.plan !== ''),
    suggestedRules: strs(json.rules, 200).slice(0, 10),
    genre: str(json.genre, 12),
    suggestedAttributes: list(json.attributes)
      .map(rec)
      .map((item) => ({ k: str(item.k, 40).replace(/[（(].*$/, '').trim().slice(0, 10), type: ATTRIBUTE_TYPES.find((type) => type === str(item.type)) ?? ('文字' as AttributeType) }))
      .filter((item) => item.k !== '')
      .slice(0, 8),
  }
}

// ---------- one chapter ----------

const CHAPTER_SYSTEM = `你是小说的连续性记录员。读一章正文，记下这一章确实写到的事实和变化，供作者核对前后是否一致。
规则：
- 只记正文里写到的，不推测，不评价文笔，不复述细节描写。
- 人物一律用给你的规范名；新出场、有名字或会再出现的人物才算新人物。
- 关系分两层：social 是双方共有的人际关系（主仆、师徒、母女）；emotion 是 a 对 b 的情绪，有方向。
- 标签要短（2-6 字），原因要短（20 字以内），属性值要短（15 字以内）。
- 关系和情绪只在明显转变时记；程度加深（如「依赖加深」）不算转变，不记。
- 伏笔只记要隔几章才交代、读者会记着的悬念或埋设；当章或第二天就兑现的安排、日常琐事不算。
- conflicts 只放确实矛盾的地方。检查后没有矛盾的，不要写进去，也不要解释为什么不矛盾。
- deviation 只写和计划相反、或计划里的重要情节没写到；正文比计划多写的内容不算偏离。
- 只输出一个 JSON 对象，不要输出任何别的文字。`

export interface ChapterPromptInput {
  config: BookConfig
  /** The story's state before this chapter, already written out. */
  state: string
  plan?: string
  previousSummary?: string
  n: number
  title: string
  text: string
}

export function chapterPrompt(input: ChapterPromptInput): { system: string; user: string } {
  const { config } = input
  const parts: string[] = []
  parts.push(`【书名】${config.title}${config.genre !== '' ? ` · ${config.genre}` : ''}`)
  if (config.rules.length > 0) parts.push(`【锁定规则：正文违反就要记进 conflicts】\n${config.rules.map((rule, index) => `${index + 1}. ${rule}`).join('\n')}`)
  if (config.attributes.length > 0) parts.push(`【要逐章记录的人物属性】${config.attributes.map((item) => `${item.k}（${item.type}）`).join('、')}`)
  parts.push(`【第 ${input.n} 章之前的故事状态】\n${input.state}`)
  if (input.previousSummary !== undefined && input.previousSummary !== '') parts.push(`【上一章摘要】${input.previousSummary}`)
  parts.push(`【本章大纲计划】${input.plan !== undefined && input.plan !== '' ? input.plan : '（大纲没有这一章）'}`)
  parts.push(`【第 ${input.n} 章「${input.title}」正文】\n${clip(input.text, 60_000)}`)
  parts.push(`【要你输出的 JSON】
{
  "summary": "本章写了什么，150 字以内",
  "progress": "截至本章结束，整个故事到哪了：2-3 句，写人物当前处境和主线进度，不写本章细节",
  "time": {"label": "本章的故事内时间，如 十月底、第二周周三到周五；看不出就写空", "anchors": ["正文里的时间词，最多 6 个"]},
  "characters": [{"name": "本章出场或被提到的人物规范名", "aliases": ["本章里的其他叫法"], "new": false, "meta": "新人物才填：一句身份", "offstage": false}],
  "events": [{"who": "人物名", "text": "推动情节的一件事，20 字以内"}],
  "attributes": [{"who": "人物名", "key": "只用上面列出的属性名", "value": "本章结束时的值", "note": "可空"}],
  "relations": [{"a": "人物名", "b": "人物名", "layer": "social 或 emotion", "to": "新的标签", "why": "原因"}],
  "milestones": ["本章写到的主线节点 id"],
  "foreshadow": {"planted": [{"title": "本章新埋下、后面需要交代的事，10 字以内", "detail": "一句"}], "resolved": [{"id": "本章交代了的伏笔 id", "note": "怎么交代的，一句"}]},
  "deviation": "和本章大纲计划明显不同的地方，一句；一致、基本一致或没有计划都写空字符串",
  "conflicts": [{"kind": "rule、fact 或 time", "text": "和锁定规则、之前的事实或时间先后矛盾的地方，一句", "quote": "正文原句，30 字以内"}]
}
说明：characters 不列路人和只出现一次的无名角色（店员、邻居、电话里的声音）；events 每个人物 0 到 4 件；attributes 和 relations 只记本章有变化或第一次确定的；没有就给空数组。`)
  return { system: CHAPTER_SYSTEM, user: parts.join('\n\n') }
}

const DIFFERENCE = /未|没|不同|出入|替代|改为|改成|缺|提前|推迟|换成|而非|不是|少了|删/

/** A deviation that says there is none (「基本一致」「正文均写到」) counts as none. */
function meaningfulDeviation(text: string): string {
  const plain = text.replace(/[。.！!\s]/g, '')
  if (plain === '' || /^(无|没有|无明显(不同|偏离|差异))$/.test(plain)) return ''
  if (/一致|均写到|都写到/.test(plain) && !DIFFERENCE.test(plain)) return ''
  return text
}

/** A conflict that, read to its end, says there is none. */
export function realConflict(text: string): boolean {
  return !/不违反|不构成违反|未违反|未明显违反|无冲突|没有冲突|不冲突|基本符合|，符合|；符合|衔接(基本)?(一致|合理)|时间衔接一致|与摘要一致|已记入/.test(text)
}

export function parseChapter(answer: string): ChapterAnalysis {
  const json = readJsonObject(answer)
  const time = rec(json.time)
  const shadow = rec(json.foreshadow)
  return {
    summary: str(json.summary, 600),
    progress: str(json.progress, 400),
    time: { label: str(time.label, 40), anchors: strs(time.anchors, 20).slice(0, 6) },
    characters: list(json.characters)
      .map(rec)
      .map((item) => ({ name: str(item.name, 20), aliases: strs(item.aliases, 20), isNew: item.new === true, meta: str(item.meta, 60), offstage: item.offstage === true }))
      .filter((item) => item.name !== ''),
    events: list(json.events)
      .map(rec)
      .map((item) => ({ who: str(item.who, 20), text: str(item.text, 80) }))
      .filter((item) => item.who !== '' && item.text !== ''),
    attributes: list(json.attributes)
      .map(rec)
      .map((item) => ({ who: str(item.who, 20), key: str(item.key, 16), value: str(item.value, 40), note: str(item.note, 80) }))
      .filter((item) => item.who !== '' && item.key !== '' && item.value !== ''),
    relations: list(json.relations)
      .map(rec)
      .map((item) => ({ a: str(item.a, 20), b: str(item.b, 20), layer: (str(item.layer) === 'social' ? 'social' : 'emotion') as 'social' | 'emotion', to: str(item.to, 30), why: str(item.why, 80) }))
      .filter((item) => item.a !== '' && item.b !== '' && item.a !== item.b && item.to !== ''),
    milestones: strs(json.milestones, 12),
    planted: list(shadow.planted)
      .map(rec)
      .map((item) => ({ title: str(item.title, 30), detail: str(item.detail, 120) }))
      .filter((item) => item.title !== ''),
    resolved: list(shadow.resolved)
      .map(rec)
      .map((item) => ({ id: str(item.id, 40), note: str(item.note, 120) }))
      .filter((item) => item.id !== ''),
    deviation: meaningfulDeviation(str(json.deviation, 200)),
    conflicts: list(json.conflicts)
      .map(rec)
      .map((item) => {
        const kind = str(item.kind)
        return { kind: (kind === 'rule' || kind === 'time' ? kind : 'fact') as 'rule' | 'fact' | 'time', text: str(item.text, 200), quote: str(item.quote, 60) }
      })
      .filter((item) => item.text !== '' && realConflict(item.text)),
  }
}
