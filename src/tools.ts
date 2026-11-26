/**
 * The four tools the writing model gets in a novel's workspace. They only
 * appear in conversations whose working directory belongs to a bound book
 * (novel_config also where a novel waits to be bound).
 * @module dsh-novel-panel/tools
 */
import { defineTool } from '@deepseek-ai/dsh-tools'
import type { NovelService, Where } from './service'
import { TOOL_NAMES } from './shared/protocol'

export interface AgentLike {
  session: { id: string; header?: { cwd?: string } }
}

export interface ToolsFace {
  register(definition: unknown, options?: { when?: (context: { agent?: AgentLike }) => boolean }): () => void
}

const text = {
  schema: { type: 'string' },
  render: (_args: unknown, value: unknown) => [{ type: 'text', text: String(value) }],
}

export function registerTools(tools: ToolsFace, service: NovelService, cwdOf: (agent: AgentLike | undefined) => string | undefined): Array<() => void> {
  const where = (agent: AgentLike | undefined): Where => ({ ...(agent !== undefined ? { sessionId: agent.session.id } : {}), ...(cwdOf(agent) !== undefined ? { cwd: cwdOf(agent) } : {}) })
  const inBook = ({ agent }: { agent?: AgentLike }): boolean => service.hasBook(where(agent))
  const inNovel = ({ agent }: { agent?: AgentLike }): boolean => service.hasBook(where(agent)) || service.looksLikeNovel(cwdOf(agent))
  const disposers: Array<() => void> = []

  disposers.push(
    tools.register(
      defineTool<{ chapter?: number }>({
        name: TOOL_NAMES.context,
        description: '取这个对话所用小说（面板里选的书，或工作目录里的书）某一章的资料包：本章大纲、前情摘要、故事到哪了、故事内时间、出场人物的人格设定和当前属性、关系、锁定规则、没交代的伏笔、接下来的主线节点和文风规范。写新章或改某一章之前先调用。不给 chapter 就是下一章（新章）。',
        parameters: { chapter: { type: 'integer', description: '章号；不填就是最后一章的下一章' } },
        output: text,
        timeoutMs: 30_000,
        execute: async (args, exec) => service.brief(where(exec.agent), args.chapter),
      }),
      { when: inBook },
    ),
  )

  disposers.push(
    tools.register(
      defineTool<{ kind: string; value: string; person?: string; other?: string; key?: string; chapter?: number; layer?: string; why?: string }>({
        name: TOOL_NAMES.record,
        description: '把作者在对话里定下的设定记进故事面板（作者手写，锁定，之后的自动分析不会改它）。kind：event（某人在某章发生的事）、attribute（人物属性从某章起的值，要 key）、relation（person 和 other 的关系；layer: social 是人际关系，emotion 是 person 对 other 的情绪）、persona（人格设定，key 如 性格、说话方式、底线、动机）、foreshadow（新伏笔，value 是标题，why 是说明）、rule（写作时绝不能违反的锁定规则）。只记作者明确说过的。',
        parameters: {
          kind: { type: 'string', required: true, enum: ['event', 'attribute', 'relation', 'persona', 'foreshadow', 'rule'], description: '记什么' },
          value: { type: 'string', required: true, description: '内容：事件、属性值、关系标签、设定、伏笔标题或规则' },
          person: { type: 'string', description: '人物名（event、attribute、relation、persona 要）' },
          other: { type: 'string', description: 'relation 的另一个人' },
          key: { type: 'string', description: 'attribute 的属性名，或 persona 的项目名' },
          chapter: { type: 'integer', description: '从第几章起；不填是最后一章；0 是前史' },
          layer: { type: 'string', enum: ['social', 'emotion'], description: 'relation 的层' },
          why: { type: 'string', description: 'relation 的原因，或 foreshadow 的说明' },
        },
        output: text,
        timeoutMs: 30_000,
        execute: async (args, exec) => service.record(where(exec.agent), args),
      }),
      { when: inBook },
    ),
  )

  disposers.push(
    tools.register(
      defineTool<{ action: string; id?: string }>({
        name: TOOL_NAMES.issues,
        description: '故事面板里等作者拍板的问题（和锁定规则、前文或时间矛盾的地方，和大纲不一致的章，可能断了的伏笔）。action: list 列出（带 id）；close 在作者确认处理完后标记解决。',
        parameters: {
          action: { type: 'string', required: true, enum: ['list', 'close'] },
          id: { type: 'string', description: 'close 时的问题 id' },
        },
        output: text,
        timeoutMs: 30_000,
        execute: async (args, exec) => service.issues(where(exec.agent), args.action, args.id),
      }),
      { when: inBook },
    ),
  )

  disposers.push(
    tools.register(
      defineTool<{ action: string; yaml?: string }>({
        name: TOOL_NAMES.config,
        description: '故事面板的配置（_设定/配置.yml：书名、题材、章节目录、大纲和文风文件、主要人物、要逐章记录的人物属性、锁定规则、分析模型）。action: get 读出 YAML；set 用完整 YAML 替换（先 get 再改，保留没改的项）；bind 把当前工作目录里的小说绑定到故事面板（作者要求时才做）；reread 大纲改过后重新读大纲和设定。',
        parameters: {
          action: { type: 'string', required: true, enum: ['get', 'set', 'bind', 'reread'] },
          yaml: { type: 'string', description: 'set 时的完整 YAML' },
        },
        output: text,
        timeoutMs: 60_000,
        execute: async (args, exec) => service.configure(where(exec.agent), args.action, args.yaml),
      }),
      { when: inNovel },
    ),
  )

  return disposers
}
