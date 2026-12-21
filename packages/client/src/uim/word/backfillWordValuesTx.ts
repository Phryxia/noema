import { UNIVERSAL_ENTITIES_STORE, UNIVERSAL_WORD_CREATED_AT_INDEX } from '../../db/consts'
import { runChunksWithProgress, showDbStep } from '../../db/progress/dbProgress'
import { awaitRequest } from '../../db/utils'
import type { UniversalNode } from '../types'
import { createWordValueRestorer } from './restoreWordValuesTx'

const BACKFILL_PROGRESS_LABEL = '단어 문자열을 채우는 중'

export async function backfillWordValuesIn(transaction: IDBTransaction): Promise<number> {
  showDbStep(BACKFILL_PROGRESS_LABEL)
  const store = transaction.objectStore(UNIVERSAL_ENTITIES_STORE)
  const words = await awaitRequest<UniversalNode[]>(
    store.index(UNIVERSAL_WORD_CREATED_AT_INDEX).getAll(),
  )
  const restoreValues = createWordValueRestorer(transaction)
  let filled = 0

  await runChunksWithProgress(BACKFILL_PROGRESS_LABEL, words, async (chunk) => {
    const values = await restoreValues(chunk.map((word) => word.id))
    const writes: Promise<IDBValidKey>[] = []
    chunk.forEach((word, index) => {
      const value = values[index]
      if (value === null || word.props.value === value) {
        return
      }
      writes.push(awaitRequest(store.put({ ...word, props: { ...word.props, value } })))
    })
    await Promise.all(writes)
    filled += writes.length
  })
  return filled
}
