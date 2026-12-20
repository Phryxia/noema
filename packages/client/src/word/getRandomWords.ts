import { getUniversalWordIdsAt } from '../uim/word/universalWord.service'
import { getWordCount } from './getWordCount'
import { getWordValues } from './getWordValues'
import type { Lexis } from './types'

export async function getRandomWords(n: number): Promise<Lexis[]> {
  const total = await getWordCount()
  const size = Math.min(n, total)
  if (!size) {
    return []
  }
  const ordered = await getUniversalWordIdsAt(pickDistinctOrders(size, total))
  const nodeIds = shuffle(ordered)
  const values = await getWordValues(nodeIds)
  return nodeIds.map((nodeId, index) => ({ nodeId, value: values[index] }))
}

function pickDistinctOrders(size: number, total: number): number[] {
  const orders = new Set<number>()
  while (orders.size < size) {
    orders.add(Math.floor(Math.random() * total))
  }
  return Array.from(orders).sort((a, b) => a - b)
}

function shuffle(nodeIds: string[]): string[] {
  const shuffled = nodeIds.slice()
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const target = Math.floor(Math.random() * (index + 1))
    ;[shuffled[index], shuffled[target]] = [shuffled[target], shuffled[index]]
  }
  return shuffled
}
