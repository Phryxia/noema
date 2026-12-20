import { describe, expect, it } from 'vitest'
import { collectSearchTargets } from './collectSearchTargets'
import type { WordRelation } from '../../relation/types'

const WordMap = new Map([
  ['w1', '사과'],
  ['w2', '배'],
  ['w3', '포도'],
])
const SentenceMap = new Map([['s10', '사과는 빨갛다']])

function createBase(relationId = 'r1'): { relationId: string; createdAt: Date } {
  return { relationId, createdAt: new Date(0) }
}

describe('collectSearchTargets', () => {
  it('WordExplain에서 word, 문장형 answer, 단어형 comment 타깃을 만든다', () => {
    const relation: WordRelation = {
      ...createBase(),
      type: 'WordExplain',
      wordId: 'w1',
      answer: { type: 'sentence', id: 's10' },
      comment: { type: 'word', id: 'w2' },
    }
    expect(collectSearchTargets(relation, WordMap, SentenceMap)).toEqual([
      { field: 'word', textType: 'word', value: '사과' },
      { field: 'answer', textType: 'sentence', value: '사과는 빨갛다' },
      { field: 'comment', textType: 'word', value: '배' },
    ])
  })

  it('NamedAssociation의 word3(관계 이름)는 word3 타깃이다', () => {
    const relation: WordRelation = {
      ...createBase(),
      type: 'NamedAssociation',
      word1Id: 'w1',
      word2Id: 'w2',
      word3Id: 'w3',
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
      wordId: 'w99',
      answer: { type: 'sentence', id: 's99' },
      comment: { type: 'word', id: 'w1' },
    }
    expect(collectSearchTargets(relation, WordMap, SentenceMap)).toEqual([
      { field: 'comment', textType: 'word', value: '사과' },
    ])
  })
})
