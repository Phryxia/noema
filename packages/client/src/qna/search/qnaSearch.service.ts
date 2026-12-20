import { computeExactMatches } from './computeSearchMatches'
import type { QnaSearchSpace } from './types'
import { UNIVERSAL_ENTITIES_STORE } from '../../db/consts'
import { openNoemaDB } from '../../db/openNoemaDB'
import { checkIsWordRelation } from '../../relation/checkIsWordRelation'
import { toRelationsIn } from '../../relation/relationAdapterTx'
import type { WordRelation } from '../../relation/types'
import { resolveSentenceMap } from '../../sentence/resolveSentenceMap'
import { listAllRelationsIn } from '../../uim/relation/relationListTx'
import { listRelationEdgesOfIn } from '../../uim/relation/relationLookupTx'
import { toUniversalRelation } from '../../uim/relation/universalRelationTx'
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
  const edges = await listRelationEdgesOfIn(transaction, wordId)
  const relations = await toRelationsIn(transaction, edges.map(toUniversalRelation))
  return relations.filter(checkIsWordRelation)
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
