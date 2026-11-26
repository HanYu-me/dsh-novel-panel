/**
 * Cheap, rule-based style counts for one chapter. They are rough on purpose:
 * dialogue counts too, and 顶真 is guessed from clause edges. The panel shows
 * them as trends; the real check is the writing model with the style guide.
 * @module dsh-novel-panel/style
 */
import type { StyleStats } from './shared/protocol'

const HAN = /[一-鿿]/g

function hanCount(text: string): number {
  return text.match(HAN)?.length ?? 0
}

export function styleStats(content: string): StyleStats {
  const body = content
    .split('\n')
    .filter((line) => !line.trim().startsWith('#'))
    .join('\n')
  const paras = body
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line !== '')
  const long = paras.filter((para) => para.length > 160).length

  const sentences = body
    .replace(/\n/g, '。')
    .split(/[。！？!?…]+/)
    .filter((sentence) => sentence.trim() !== '')
  let shortRuns = 0
  let run = 0
  for (const sentence of sentences) {
    if (hanCount(sentence) <= 10) run++
    else {
      if (run >= 4) shortRuns++
      run = 0
    }
  }
  if (run >= 4) shortRuns++

  const clauses = body
    .split(/[，。！？；：,]/)
    .map((clause) => clause.replace(/[^一-鿿]/g, ''))
    .filter((clause) => clause.length >= 3)
  let chained = 0
  for (let i = 1; i < clauses.length; i++) {
    const before = clauses[i - 1] ?? ''
    if (before.slice(-2) === (clauses[i] ?? '').slice(0, 2)) chained++
  }

  return { paras: paras.length, long, shortRuns, chained, seemsLike: body.match(/像是/g)?.length ?? 0 }
}
