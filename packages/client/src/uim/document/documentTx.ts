import { TITLE_SOURCE_PREFIX } from '../../db/documentTitle/consts'
import { RecentDocumentQueue, RecentSentenceQueue } from '../recent/consts'
import { pushRecentSlotsIn, rewriteRecentSlotsIn } from '../recent/recentQueueTx'
import { listRelationsBySideIn } from '../relation/relationEndsTx'
import {
  addUniversalRelationIn,
  deleteUniversalRelationIn,
} from '../relation/universalRelationTx'
import { addTextNodeIn, readTextIn, updateTextNodeIn } from '../text/textNodeTx'
import type { AddedUniversalDocument, FoundDocumentTitle, SavedDocumentTitle } from './types'

const EMPTY_TITLE_MESSAGE = '빈 문자열은 제목이 될 수 없다'
const UnchangedTitle: SavedDocumentTitle = {
  createdSentences: 0,
  createdRelations: 0,
  deletedRelations: 0,
}

export function createUniversalTitleSource(documentId: string): string {
  return `${TITLE_SOURCE_PREFIX}, did=${documentId}`
}

export async function addUniversalDocumentIn(
  transaction: IDBTransaction,
  title: string,
  value: string,
  source: string,
  createdAt: Date,
): Promise<AddedUniversalDocument> {
  if (!title) {
    throw new Error(EMPTY_TITLE_MESSAGE)
  }
  const documentId = await addTextNodeIn(transaction, 'document', value, source, createdAt)
  await pushRecentSlotsIn(transaction, RecentDocumentQueue, [{ id: documentId, createdAt }])
  const addedTitle = await addTitleIn(transaction, documentId, title, createdAt)
  return { documentId, ...addedTitle }
}

export async function findDocumentTitleIn(
  transaction: IDBTransaction,
  documentId: string,
): Promise<FoundDocumentTitle> {
  const relations = await listRelationsBySideIn(
    transaction,
    documentId,
    'from',
    'DocumentTitle',
  )
  const danglingRelationIds: string[] = []
  for (const relation of relations) {
    const sentence = await readTextIn(transaction, 'sentence', relation.to)
    if (sentence) {
      return { title: { relationId: relation.id, sentence }, danglingRelationIds }
    }
    danglingRelationIds.push(relation.id)
  }
  return { title: null, danglingRelationIds }
}

export async function saveDocumentTitleIn(
  transaction: IDBTransaction,
  documentId: string,
  title: string,
  now: Date,
): Promise<SavedDocumentTitle> {
  if (!title) {
    throw new Error(EMPTY_TITLE_MESSAGE)
  }
  const found = await findDocumentTitleIn(transaction, documentId)
  if (!found.title) {
    for (const relationId of found.danglingRelationIds) {
      await deleteUniversalRelationIn(transaction, relationId)
    }
    await addTitleIn(transaction, documentId, title, now)
    return {
      createdSentences: 1,
      createdRelations: 1,
      deletedRelations: found.danglingRelationIds.length,
    }
  }
  const { sentence } = found.title
  if (sentence.value === title) {
    return UnchangedTitle
  }
  const source = sentence.source ?? createUniversalTitleSource(documentId)
  await updateTextNodeIn(transaction, 'sentence', sentence.id, title, source, now)
  await rewriteRecentSlotsIn(transaction, RecentSentenceQueue, sentence.id, (slot) => ({
    ...slot,
    value: title,
  }))
  return UnchangedTitle
}

async function addTitleIn(
  transaction: IDBTransaction,
  documentId: string,
  title: string,
  createdAt: Date,
): Promise<Omit<AddedUniversalDocument, 'documentId'>> {
  const titleSentenceId = await addTextNodeIn(
    transaction,
    'sentence',
    title,
    createUniversalTitleSource(documentId),
    createdAt,
  )
  await pushRecentSlotsIn(transaction, RecentSentenceQueue, [
    { id: titleSentenceId, value: title, createdAt },
  ])
  const titleRelationId = await addUniversalRelationIn(
    transaction,
    { type: 'DocumentTitle', from: documentId, to: titleSentenceId },
    createdAt,
  )
  return { titleSentenceId, titleRelationId }
}
