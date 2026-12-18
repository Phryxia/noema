import { describe, expect, it } from 'vitest'
import { collectSearchTargets } from './collectSearchTargets'
import type { WordRelation } from '../../relation/types'

const WordMap = new Map([
  [1, '사과'],
  [2, '배'],
  [3, '포도'],
])
const SentenceMap = new Map([[10, '사과는 빨갛다']])

function createBase(relationId = 1): { relationId: number; createdAt: Date } {
  return { relationId, createdAt: new Date(0) }
}

describe('collectSearchTargets', () => {
  it('WordExplain에서 word, 단어형 answer, 문장형 comment 타깃을 만든다', () => {
    const relation: WordRelation = {
      ...createBase(),
      type: 'WordExplain',
      wordId: 1,
      answer: { type: 'word', id: 2 },
      comment: { type: 'sentence', id: 10 },
    }
    expect(collectSearchTargets(relation, WordMap, SentenceMap)).toEqual([
      { field: 'word', textType: 'word', value: '사과' },
      { field: 'answer', textType: 'word', value: '배' },
      { field: 'comment', textType: 'sentence', value: '사과는 빨갛다' },
    ])
  })

  it('NamedAssociation의 word3(관계 이름)는 word3 타깃이다', () => {
    const relation: WordRelation = {
      ...createBase(),
      type: 'NamedAssociation',
      word1Id: 1,
      word2Id: 2,
      word3Id: 3,
    }
    expect(collectSearchTargets(relation, WordMap, SentenceMap)).toEqual([
      { field: 'word1', textType: 'word', value: '사과' },
      { field: 'word2', textType: 'word', value: '배' },
      { field: 'word3', textType: 'word', value: '포도' },
    ])
  })

  it('삭제되어 빈 문자열로 해석되는 단어와 문장은 타깃에서 제외한다', () => {
    const relation: WordRelation = {
      ...createBase(),
      type: 'WordExplain',
      wordId: 99,
      answer: { type: 'sentence', id: 99 },
      comment: { type: 'word', id: 1 },
    }
    expect(collectSearchTargets(relation, WordMap, SentenceMap)).toEqual([
      { field: 'comment', textType: 'word', value: '사과' },
    ])
  })
})
