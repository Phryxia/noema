import { createEntityReader } from '../entityReader'
import { restoreUniversalWordValuesIn } from './restoreWordValuesTx'

export async function readUniversalWordValuesIn(
  transaction: IDBTransaction,
  wordIds: string[],
): Promise<(string | null)[]> {
  const read = createEntityReader(transaction)
  const words = await Promise.all(wordIds.map(read))
  const values = words.map((word) =>
    word?.props.isWord === true && typeof word.props.value === 'string'
      ? word.props.value
      : null,
  )
  const missingIds = wordIds.filter(
    (_, index) => values[index] === null && words[index]?.props.isWord === true,
  )
  if (!missingIds.length) {
    return values
  }
  const restored = await restoreUniversalWordValuesIn(transaction, missingIds)
  const restoredValues = new Map(missingIds.map((id, index) => [id, restored[index]]))
  return values.map((value, index) => value ?? restoredValues.get(wordIds[index]) ?? null)
}
