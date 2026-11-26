/**
 * Shared display helpers and tab definitions for the novel panel.
 * @module dsh-novel-panel/client/parts
 */
import type { ChapterInfo, Source } from '../shared/protocol'

export type TabId = 'home' | 'people' | 'rel' | 'outline' | 'time' | 'mile' | 'style' | 'issue'

export const TABS: readonly [TabId, string][] = [
  ['home', '总览'],
  ['people', '人物'],
  ['rel', '关系'],
  ['outline', '大纲'],
  ['time', '时间线'],
  ['mile', '里程碑'],
  ['style', '文风'],
  ['issue', '问题'],
]

export function wanWords(chars: number): string {
  return (chars / 10000).toFixed(1)
}

export function chapterAt(chapters: readonly ChapterInfo[], n: number): ChapterInfo | undefined {
  return chapters.find((ch) => ch.n === n)
}

export function SourceTag({ source, lock, fresh }: { source: Source; lock?: boolean; fresh?: boolean }) {
  if (lock === true) return <span className="np-lock">锁定</span>
  if (fresh === true) return <span className="np-src fresh">AI · 新</span>
  const cls = source === 'AI' ? 'ai' : source === '手写' ? 'hand' : ''
  return <span className={`np-src ${cls}`}>{source}</span>
}
