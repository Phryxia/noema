import { computeExactMatches } from './computeSearchMatches'
import type { QnaSearchSpace } from './types'
import { UNIVERSAL_ENTITIES_STORE } from '../../db/consts'
import { openNoemaDB } from '../../db/openNoemaDB'
import { checkIsWordRelation } from '../../relation/checkIsWordRelation'
import { readRelationIn, toRelationsIn } from '../../relation/relationAdapterTx'
import type { WordRelation } from '../../relation/types'
import { resolveSentenceMap } from '../../sentence/resolveSentenceMap'
import { listAllRelationsIn } from '../../uim/relation/relationListTx'
import { listRelationIdsOfIn } from '../../uim/relation/relationLookupTx'
import {
  collectSentenceIds,
  collectWordIds,
  createQnaEntries,
  resolveWordMap,
} from '../hydrateQnaEntries'
import type { QnaEntry } from '../types'

export async function loadQnaSearchSpace(): Promise<QnaSearchSpace> {
  return resolveSearchSpace(await getAllWordRelations())
}

export async function getQnaEntriesOfWord(wordId: string, word: string): Promise<QnaEntry[]> {
  const space = await resolveSearchSpace(await getWordRelationsOf(wordId))
  return createQnaEntries(computeExactMatches(space, word), space.wordMap, space.sentenceMap)
}

async function resolveSearchSpace(relations: WordRelation[]): Promise<QnaSearchSpace> {
  const [wordMap, sentenceMap] = await Promise.all([
    resolveWordMap(collectWordIds(relations)),
    resolveSentenceMap(collectSentenceIds(relations)),
  ])
  return { relations, wordMap, sentenceMap }
}

async function getWordRelationsOf(wordId: string): Promise<WordRelation[]> {
  const db = await openNoemaDB()
  const transaction = db.transaction(UNIVERSAL_ENTITIES_STORE)
  const relationIds = await listRelationIdsOfIn(transaction, wordId)
  const relations = await Promise.all(
    relationIds.map((relationId) => readRelationIn(transaction, relationId)),
  )
  return relations.filter(
    (relation): relation is WordRelation => !!relation && checkIsWordRelation(relation),
  )
}

async function getAllWordRelations(): Promise<WordRelation[]> {
  const db = await openNoemaDB()
  const transaction = db.transaction(UNIVERSAL_ENTITIES_STORE)
  const universal = await listAllRelationsIn(transaction)
  const wordRelations = universal.filter(
    ({ type }) => type === 'NamedAssociation' || type === 'WordExplain',
  )
  const relations = await toRelationsIn(transaction, wordRelations)
  return relations.filter(checkIsWordRelation)
}
