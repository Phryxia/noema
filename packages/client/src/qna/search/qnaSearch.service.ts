import { computeExactMatches, computePartialMatches } from './computeSearchMatches'
import type { QnaSearchSpace } from './types'
import { UNIVERSAL_ENTITIES_STORE } from '../../db/consts'
import { openNoemaDB } from '../../db/openNoemaDB'
import { checkIsWordRelation } from '../../relation/checkIsWordRelation'
import { toRelationsIn } from '../../relation/relationAdapterTx'
import type { WordRelation } from '../../relation/types'
import { resolveSentenceMap } from '../../sentence/resolveSentenceMap'
import { listAllRelationsIn } from '../../uim/relation/relationListTx'
import {
  collectSentenceIds,
  collectWordIds,
  hydrateQnaEntries,
  resolveWordMap,
} from '../hydrateQnaEntries'
import type { QnaEntry } from '../types'

export async function searchExactQnaEntries(query: string): Promise<QnaEntry[]> {
  return hydrateQnaEntries(await searchExactRelations(query))
}

export async function searchExactRelations(query: string): Promise<WordRelation[]> {
  const space = await loadQnaSearchSpace()
  return computeExactMatches(space, query)
}

export async function searchPartialRelations(query: string): Promise<WordRelation[]> {
  const space = await loadQnaSearchSpace()
  return computePartialMatches(space, query)
}

async function loadQnaSearchSpace(): Promise<QnaSearchSpace> {
  const relations = await getAllWordRelations()
  const [wordMap, sentenceMap] = await Promise.all([
    resolveWordMap(collectWordIds(relations)),
    resolveSentenceMap(collectSentenceIds(relations)),
  ])
  return { relations, wordMap, sentenceMap }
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
