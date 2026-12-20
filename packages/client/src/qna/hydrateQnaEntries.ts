import { getQuestionWordIds } from '../relation/getQuestionWordIds'
import { getRelationAnswer } from '../relation/getRelationAnswer'
import type { WordRelation, WordOrSentence } from '../relation/types'
import { resolveSentenceMap } from '../sentence/resolveSentenceMap'
import { getWordValues } from '../word/getWordValues'
import type { QnaAnswer, QnaEntry, ResolvedText, ResolvedWord } from './types'

export async function hydrateQnaEntries(relations: WordRelation[]): Promise<QnaEntry[]> {
  const wordIds = collectWordIds(relations)
  const sentenceIds = collectSentenceIds(relations)
  const [wordMap, sentenceMap] = await Promise.all([
    resolveWordMap(wordIds),
    resolveSentenceMap(sentenceIds),
  ])
  return relations.map((relation) => toQnaEntry(relation, wordMap, sentenceMap))
}

export function collectWordIds(relations: WordRelation[]): string[] {
  const ids = new Set<string>()
  for (const relation of relations) {
    getQuestionWordIds(relation).forEach((id) => ids.add(id))
    getTextRefs(relation).forEach((ref) => {
      if (ref.type === 'word') {
        ids.add(ref.id)
      }
    })
  }
  return Array.from(ids)
}

export function collectSentenceIds(relations: WordRelation[]): string[] {
  const ids = new Set<string>()
  for (const relation of relations) {
    getTextRefs(relation).forEach((ref) => {
      if (ref.type === 'sentence') {
        ids.add(ref.id)
      }
    })
  }
  return Array.from(ids)
}

function getTextRefs(relation: WordRelation): WordOrSentence[] {
  const refs: WordOrSentence[] = []
  const answer = getRelationAnswer(relation)
  if (answer) {
    refs.push(answer)
  }
  if (relation.comment) {
    refs.push(relation.comment)
  }
  return refs
}

export async function resolveWordMap(wordIds: string[]): Promise<Map<string, string>> {
  const values = await getWordValues(wordIds)
  return new Map(wordIds.map((id, index) => [id, values[index]]))
}

function toQnaEntry(
  relation: WordRelation,
  wordMap: Map<string, string>,
  sentenceMap: Map<string, string>,
): QnaEntry {
  const words = getQuestionWordIds(relation).map((id) => toResolvedWord(id, wordMap))
  return {
    id: relation.relationId,
    type: relation.type,
    createdAt: relation.createdAt,
    words: getDisplayWords(relation, words),
    answer: buildAnswer(relation, words, wordMap, sentenceMap),
    comment: relation.comment ? resolveText(relation.comment, wordMap, sentenceMap) : null,
  }
}

function getDisplayWords(relation: WordRelation, words: ResolvedWord[]): ResolvedWord[] {
  if (relation.type === 'NamedAssociation') {
    return words.slice(0, 2)
  }
  return words
}

function buildAnswer(
  relation: WordRelation,
  words: ResolvedWord[],
  wordMap: Map<string, string>,
  sentenceMap: Map<string, string>,
): QnaAnswer {
  if (relation.type === 'NamedAssociation') {
    return { kind: 'selection', word: words[2] }
  }
  return { kind: 'text', text: resolveText(relation.answer, wordMap, sentenceMap) }
}

function resolveText(
  ref: WordOrSentence,
  wordMap: Map<string, string>,
  sentenceMap: Map<string, string>,
): ResolvedText {
  if (ref.type === 'word') {
    return { type: 'word', word: toResolvedWord(ref.id, wordMap) }
  }
  return { type: 'sentence', sentenceId: ref.id, value: sentenceMap.get(ref.id) ?? '' }
}

function toResolvedWord(wordId: string, wordMap: Map<string, string>): ResolvedWord {
  return { wordId, value: wordMap.get(wordId) ?? '' }
}
