import { getEntityIn } from '../universalTx'
import { checkIsUIMReference } from '../utils'

export interface UniversalWord {
  id: string
  value: string | null
  trieNodeId: string | null
  createdAt: Date
  modifiedAt?: Date
}

export async function readUniversalWordIn(
  transaction: IDBTransaction,
  wordId: string,
): Promise<UniversalWord | null> {
  const entity = await getEntityIn(transaction, wordId)
  if (entity?.type !== 'node' || entity.props.isWord !== true) {
    return null
  }
  const { props } = entity
  const word: UniversalWord = {
    id: wordId,
    value: typeof props.value === 'string' ? props.value : null,
    trieNodeId: checkIsUIMReference(props.trieNode) ? props.trieNode.id : null,
    createdAt: new Date(String(props.wordCreatedAt)),
  }
  if (typeof props.modifiedAt === 'string') {
    word.modifiedAt = new Date(props.modifiedAt)
  }
  return word
}
