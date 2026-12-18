import { UNIVERSAL_ENTITIES_STORE, UNIVERSAL_WORD_CREATED_AT_INDEX } from '../../db/consts'
import { awaitRequest } from '../../db/utils'

export function countUniversalWordsIn(transaction: IDBTransaction): Promise<number> {
  return awaitRequest<number>(openWordIndex(transaction).count())
}

export function readWordIdsAtIn(
  transaction: IDBTransaction,
  ascendingOrders: number[],
): Promise<string[]> {
  return new Promise((resolve, reject) => {
    const wordIds: string[] = []
    if (!ascendingOrders.length) {
      resolve(wordIds)
      return
    }
    let position = 0
    let picked = 0
    const request = openWordIndex(transaction).openKeyCursor()

    request.onsuccess = (): void => {
      const cursor = request.result
      if (!cursor) {
        resolve(wordIds)
        return
      }
      if (position === ascendingOrders[picked]) {
        wordIds.push(String(cursor.primaryKey))
        picked += 1
        if (picked >= ascendingOrders.length) {
          resolve(wordIds)
          return
        }
      }
      const step = ascendingOrders[picked] - position
      position += step
      cursor.advance(step)
    }
    request.onerror = (): void => reject(request.error ?? new Error('단어를 뽑지 못했습니다'))
  })
}

function openWordIndex(transaction: IDBTransaction): IDBIndex {
  return transaction
    .objectStore(UNIVERSAL_ENTITIES_STORE)
    .index(UNIVERSAL_WORD_CREATED_AT_INDEX)
}
