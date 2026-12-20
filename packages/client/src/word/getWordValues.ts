import { openNoemaDB } from '../db/openNoemaDB'
import { UniversalWordStoreNames } from '../uim/word/consts'
import { restoreUniversalWordValueIn } from '../uim/word/universalWordTx'

export async function getWordValues(nodeIds: string[]): Promise<string[]> {
  if (!nodeIds.length) {
    return []
  }
  const db = await openNoemaDB()
  const transaction = db.transaction(UniversalWordStoreNames)
  const restored = new Map<string, string>()
  const values: string[] = []
  for (const nodeId of nodeIds) {
    const cached = restored.get(nodeId)
    const value = cached ?? (await restoreUniversalWordValueIn(transaction, nodeId)) ?? ''
    restored.set(nodeId, value)
    values.push(value)
  }
  return values
}
