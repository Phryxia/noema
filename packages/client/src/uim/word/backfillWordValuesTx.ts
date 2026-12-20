import { UNIVERSAL_ENTITIES_STORE, UNIVERSAL_WORD_CREATED_AT_INDEX } from '../../db/consts'
import { runWritesWithProgress } from '../../db/progress/dbProgress'
import { awaitRequest } from '../../db/utils'
import type { UniversalNode } from '../types'
import { restoreUniversalWordValuesIn } from './restoreWordValuesTx'

const BACKFILL_PROGRESS_LABEL = '단어 문자열을 채우는 중'

export async function backfillWordValuesIn(transaction: IDBTransaction): Promise<number> {
  const store = transaction.objectStore(UNIVERSAL_ENTITIES_STORE)
  const words = await awaitRequest<UniversalNode[]>(
    store.index(UNIVERSAL_WORD_CREATED_AT_INDEX).getAll(),
  )
  const values = await restoreUniversalWordValuesIn(
    transaction,
    words.map((word) => word.id),
  )
  const writes: (() => IDBRequest)[] = []
  words.forEach((word, index) => {
    const value = values[index]
    if (value === null || word.props.value === value) {
      return
    }
    writes.push(() => store.put({ ...word, props: { ...word.props, value } }))
  })
  runWritesWithProgress(BACKFILL_PROGRESS_LABEL, writes)
  return writes.length
}
