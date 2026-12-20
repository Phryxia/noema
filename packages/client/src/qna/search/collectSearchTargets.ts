import type { WordRelation, WordOrSentence } from '../../relation/types'
import type { SearchField, SearchTarget } from './types'

export function collectSearchTargets(
  relation: WordRelation,
  wordMap: Map<string, string>,
  sentenceMap: Map<string, string>,
): SearchTarget[] {
  const targets = [
    ...collectQuestionWordTargets(relation, wordMap),
    ...collectTextTargets(relation, wordMap, sentenceMap),
  ]
  return targets.filter((target) => !!target.value)
}

function collectQuestionWordTargets(
  relation: WordRelation,
  wordMap: Map<string, string>,
): SearchTarget[] {
  if (relation.type === 'WordExplain') {
    return [createWordTarget('word', relation.wordId, wordMap)]
  }
  return [
    createWordTarget('word1', relation.word1Id, wordMap),
    createWordTarget('word2', relation.word2Id, wordMap),
    createWordTarget('word3', relation.word3Id, wordMap),
  ]
}

function collectTextTargets(
  relation: WordRelation,
  wordMap: Map<string, string>,
  sentenceMap: Map<string, string>,
): SearchTarget[] {
  const targets: SearchTarget[] = []
  const answer = 'answer' in relation ? relation.answer : null
  if (answer) {
    targets.push(createTextTarget('answer', answer, wordMap, sentenceMap))
  }
  if (relation.comment) {
    targets.push(createTextTarget('comment', relation.comment, wordMap, sentenceMap))
  }
  return targets
}

function createWordTarget(
  field: SearchField,
  wordId: string,
  wordMap: Map<string, string>,
): SearchTarget {
  return { field, textType: 'word', value: wordMap.get(wordId) ?? '' }
}

function createTextTarget(
  field: SearchField,
  ref: WordOrSentence,
  wordMap: Map<string, string>,
  sentenceMap: Map<string, string>,
): SearchTarget {
  if (ref.type === 'word') {
    return { field, textType: 'word', value: wordMap.get(ref.id) ?? '' }
  }
  return { field, textType: 'sentence', value: sentenceMap.get(ref.id) ?? '' }
}
