import type { ExpressionToken, RefToken } from './types'
import { checkIsSentenceTag } from '../tag/checkIsSentenceTag'
import type { Relation, TagRelation, WordOrSentence } from '../relation/types'

export function computeRelationExpression(relation: Relation): ExpressionToken[] {
  if (relation.type === 'DocumentToSentence' || relation.type === 'DocumentTitle') {
    return [
      {
        kind: 'extraction',
        child: { kind: 'sentence', id: relation.sentenceId },
        parent: { kind: 'document', id: relation.documentId },
      },
    ]
  }
  if (relation.type === 'SentenceToWord') {
    return [
      {
        kind: 'extraction',
        child: { kind: 'word', id: relation.wordId },
        parent: { kind: 'sentence', id: relation.sentenceId },
      },
    ]
  }
  if (relation.type === 'Tag') {
    return [
      {
        kind: 'tag',
        target: toTagTarget(relation),
        word: { kind: 'word', id: relation.wordId },
      },
    ]
  }
  if (relation.type === 'WordExplain') {
    return [word(relation.wordId), text(': '), toAnswerToken(relation.answer)]
  }
  return [
    word(relation.word1Id),
    text(' ──'),
    relationName(relation.word3Id),
    text('─→ '),
    word(relation.word2Id),
  ]
}

function toTagTarget(relation: TagRelation): RefToken {
  if (checkIsSentenceTag(relation)) {
    return { kind: 'sentence', id: relation.sentenceId }
  }
  return { kind: 'document', id: relation.documentId }
}

function toAnswerToken(answer: WordOrSentence): ExpressionToken {
  if (answer.type === 'word') {
    return word(answer.id)
  }
  return { kind: 'sentence', id: answer.id }
}

function text(value: string): ExpressionToken {
  return { kind: 'text', value }
}

function word(wordId: number): ExpressionToken {
  return { kind: 'word', id: wordId }
}

function relationName(wordId: number): ExpressionToken {
  return { kind: 'word', id: wordId, isRelationName: true }
}
