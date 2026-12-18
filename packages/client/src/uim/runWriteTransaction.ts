import { openNoemaDB } from '../db/openNoemaDB'
import { awaitTransaction } from '../db/utils'

export async function runWriteTransaction<TResult>(
  storeNames: string | string[],
  write: (transaction: IDBTransaction) => Promise<TResult>,
): Promise<TResult> {
  const db = await openNoemaDB()
  const transaction = db.transaction(storeNames, 'readwrite')
  const completion = awaitTransaction(transaction)
  try {
    const result = await write(transaction)
    await completion
    return result
  } catch (error) {
    completion.catch(() => undefined)
    abortIfActive(transaction)
    throw error
  }
}

function abortIfActive(transaction: IDBTransaction): void {
  try {
    transaction.abort()
  } catch {
    return
  }
}
