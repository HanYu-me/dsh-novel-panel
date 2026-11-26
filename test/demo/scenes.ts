/**
 * The fictional conversation shown beside the panel in each README screenshot:
 * the author asks, the writing model answers from the story's key information.
 */
export interface Chip {
  tool: string
  text: string
}
export interface Scene {
  title: string
  user: string
  chips: Chip[]
  reply: string[]
  /** Text sitting in the composer (the panel's 「放进对话框」). */
  draft?: string
}

export const SCENES: Record<string, Scene> = {
  home: {
    title: '雾港的最后一班船 · 写作',
    user: '写第十三章：航程中起了雾，船员的态度出现反常。第三人称，贴周明远的视角。',
    chips: [{ tool: 'novel_context', text: '第 13 章资料包：大纲、前情、人物此刻状态、关系、锁定规则、没收的伏笔' }],
    reply: [
      '已读到当前进度：周明远的线索进度 4/5，晕船程度 9，随身带着灯塔来信；锁定规则里写明他晕船、从不主动下海。',
      '还有三个没收的伏笔——半页登记簿、船票背面的字迹、韩警官的旧伤。这一章我让船员在雾里避开提到「三号舱」，再顺带埋一下登记簿的最后一行。',
    ],
  },
  people: {
    title: '雾港的最后一班船 · 写作',
    user: '周明远现在身上带着什么？说话是什么习惯？',
    chips: [{ tool: 'novel_context', text: '人物 · 周明远（第 12 章）' }],
    reply: [
      '随身物品：档案馆钥匙、旧船票、半页登记簿、灯塔来信。',
      '说话习惯：句子短，常用「按记录」「有出处吗」开头；底线是不伪造档案，也不替别人保管秘密——这两条是你锁定的，我不会改。',
    ],
  },
  rel: {
    title: '雾港的最后一班船 · 写作',
    user: '周明远和许晚晴现在是什么关系？下一章她会怎么对他说话？',
    chips: [{ tool: 'novel_context', text: '关系 · 周明远 — 许晚晴（第 12 章）' }],
    reply: [
      '人际上是「搭档」（第 9 章起）。情绪上，周明远对她已经从「信任」变成「依赖」，她对周明远是「决心」。',
      '所以下一章她不会再试探，而是直接替他把话说完，但仍然用电台里那种半开玩笑的口吻。',
    ],
  },
  outline: {
    title: '雾港的最后一班船 · 写作',
    user: '第九章没有按大纲写救生圈，帮我把大纲对一下。',
    chips: [
      { tool: 'novel_issues', text: '第 9 章与大纲不一致' },
      { tool: 'novel_record', text: '大纲：救生圈挪到第 10 章（已记录并上锁）' },
    ],
    reply: ['已核对：第 9 章实际写的是韩警官的警告，救生圈在第 10 章出现。我把大纲里的计划章节改成了第 10 章，这条问题已关闭。'],
  },
  mile: {
    title: '雾港的最后一班船 · 写作',
    user: '主线还剩哪几个节点？下一个该写什么？',
    chips: [{ tool: 'novel_context', text: '里程碑（第 12 章）' }],
    reply: ['已写到「登上最后一班船」。下一个是「抵达小岛，见到当年的幸存者」（计划第 16 章），之后只剩最后一个「周明远在潮水里放下船票」（计划第 20 章）。'],
  },
  issue: {
    title: '雾港的最后一班船 · 写作',
    user: '',
    chips: [],
    reply: [],
    draft: '第 10 章写的是十一月三号退潮，但第 7 章的潮汐表算出退潮在十月二十八日。请先判断哪一边要改，再给修改方案。',
  },
  chapter5: {
    title: '雾港的最后一班船 · 写作',
    user: '回到第五章：那时候周明远知道多少？',
    chips: [{ tool: 'novel_context', text: '第 5 章资料包（拨回到第 5 章）' }],
    reply: ['第 5 章时他只有一张旧船票和一个猜想：海燕号那天没有出航记录。线索进度 1/5，还不认识陈海生，也还没见过半页登记簿。'],
  },
  bind: {
    title: '写作',
    user: '绑定这本书。',
    chips: [{ tool: 'novel_config', text: '绑定 ~/小说/雾港的最后一班船：正文 12 章，大纲 + 文风规范 + 2 个设定文件' }],
    reply: ['已绑定，正在后台读大纲和逐章分析。分析完成后，每一轮我都会拿到「故事现状」。'],
  },
}
