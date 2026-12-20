import { describe, expect, it } from 'vitest'
import { computeExactMatches, computePartialMatches } from './computeSearchMatches'
import type { QnaSearchSpace } from './types'
import type { WordRelation } from '../../relation/types'

const UNRESOLVED_WORD_ID = 'w-unresolved'

function createSpace(relations: WordRelation[], words: [string, string][]): QnaSearchSpace {
  return { relations, wordMap: new Map(words), sentenceMap: new Map() }
}

function createAssociation(
  relationId: string,
  word1Id: string,
  word2Id: string,
  createdAt = 0,
): WordRelation {
  return {
    relationId,
    createdAt: new Date(createdAt),
    type: 'NamedAssociation',
    word1Id,
    word2Id,
    word3Id: UNRESOLVED_WORD_ID,
  }
}

function getIds(relations: WordRelation[]): string[] {
  return relations.map((relation) => relation.relationId)
}

describe('computeExactMatches', () => {
  it('word 필드 일치가 word2 필드 일치보다 앞선다', () => {
    const space = createSpace(
      [
        createAssociation('r1', 'w2', 'w1'),
        {
          relationId: 'r2',
          createdAt: new Date(0),
          type: 'WordExplain',
          wordId: 'w1',
          answer: { type: 'sentence', id: 's10' },
        },
      ],
      [
        ['w1', '사과'],
        ['w2', '배'],
      ],
    )
    expect(getIds(computeExactMatches(space, '사과'))).toEqual(['r2', 'r1'])
  })

  it('단어형 comment 일치가 문장형 comment 일치보다 앞선다', () => {
    const wordComment: WordRelation = {
      relationId: 'r1',
      createdAt: new Date(0),
      type: 'WordExplain',
      wordId: 'w2',
      answer: { type: 'sentence', id: 's11' },
      comment: { type: 'word', id: 'w1' },
    }
    const sentenceComment: WordRelation = {
      relationId: 'r2',
      createdAt: new Date(0),
      type: 'WordExplain',
      wordId: 'w3',
      answer: { type: 'sentence', id: 's11' },
      comment: { type: 'sentence', id: 's10' },
    }
    const space: QnaSearchSpace = {
      relations: [sentenceComment, wordComment],
      wordMap: new Map([
        ['w1', '사과'],
        ['w2', '배'],
        ['w3', '포도'],
      ]),
      sentenceMap: new Map([['s10', '사과']]),
    }
    expect(getIds(computeExactMatches(space, '사과'))).toEqual(['r1', 'r2'])
  })

  it('순위가 같으면 createdAt 내림차순, 동시각이면 relationId 내림차순이다', () => {
    const space = createSpace(
      [
        createAssociation('r1', 'w1', 'w2', 1000),
        createAssociation('r2', 'w1', 'w2', 2000),
        createAssociation('r3', 'w1', 'w2', 2000),
      ],
      [
        ['w1', '사과'],
        ['w2', '배'],
      ],
    )
    expect(getIds(computeExactMatches(space, '사과'))).toEqual(['r3', 'r2', 'r1'])
  })
})

describe('computePartialMatches', () => {
  it('정확히 일치한 관계는 다른 필드가 부분 일치해도 제외된다', () => {
    const space = createSpace(
      [createAssociation('r1', 'w1', 'w2'), createAssociation('r2', 'w3', 'w4')],
      [
        ['w1', '사과'],
        ['w2', '사과나무'],
        ['w3', '사과즙'],
        ['w4', '배'],
      ],
    )
    expect(getIds(computePartialMatches(space, '사과'))).toEqual(['r2'])
  })

  it('값 길이 오름차순, 같으면 사전순, 같으면 필드 순위로 정렬한다', () => {
    const space = createSpace(
      [
        createAssociation('r1', 'w1', 'w5'),
        createAssociation('r2', 'w2', 'w5'),
        createAssociation('r3', 'w3', 'w5'),
        createAssociation('r4', 'w5', 'w4'),
      ],
      [
        ['w1', '사과나무'],
        ['w2', '사과즙'],
        ['w3', '옛사과즙'],
        ['w4', '사과나무'],
        ['w5', '배'],
      ],
    )
    expect(getIds(computePartialMatches(space, '사과'))).toEqual(['r2', 'r1', 'r4', 'r3'])
  })

  it('연속 부분 문자열만 인정하며 흩어진 글자는 불일치다', () => {
    const space = createSpace(
      [createAssociation('r1', 'w1', 'w2')],
      [
        ['w1', '사과나무'],
        ['w2', '배'],
      ],
    )
    expect(computePartialMatches(space, '사나')).toEqual([])
    expect(computeExactMatches(space, '사나')).toEqual([])
  })

  it('공백 검색어도 공백을 포함한 값과 일치한다', () => {
    const space = createSpace(
      [createAssociation('r1', 'w1', 'w2')],
      [
        ['w1', '사 과'],
        ['w2', '배'],
      ],
    )
    expect(getIds(computePartialMatches(space, ' '))).toEqual(['r1'])
  })
})
