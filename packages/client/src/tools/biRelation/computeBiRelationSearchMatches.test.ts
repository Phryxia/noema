import { describe, expect, it } from 'vitest'
import { computeBiRelationSearchMatches } from './computeBiRelationSearchMatches'
import type { BiRelationEntry } from '../../biRelation/types'

function entry(
  biRelationId: number,
  word: string,
  inverseWord: string,
  createdAtMs: number = biRelationId,
): BiRelationEntry {
  return { biRelationId, word, inverseWord, createdAt: new Date(createdAtMs) }
}

function ids(entries: BiRelationEntry[]): number[] {
  return entries.map((item) => item.biRelationId)
}

describe('computeBiRelationSearchMatches', () => {
  it('빈 검색어는 아무것도 찾지 않는다', () => {
    const result = computeBiRelationSearchMatches([entry(1, '다음', '이전')], '')
    expect(result).toEqual({ exact: [], partial: [] })
  })

  it('정확히 일치와 부분 일치는 서로소다', () => {
    const entries = [
      entry(1, '다음', '이전'),
      entry(2, '다음날', '전날'),
      entry(3, '이전', '다음'),
    ]
    const { exact, partial } = computeBiRelationSearchMatches(entries, '다음')
    expect(ids(exact)).toEqual([1, 3])
    expect(ids(partial)).toEqual([2])
  })

  it('정확히 일치는 관계 칸을 역관계 칸보다 앞세우고 그 안에서 최신순이다', () => {
    const entries = [
      entry(1, '동의어', '동의어'),
      entry(2, '이전', '다음'),
      entry(3, '다음', '이전'),
    ]
    const { exact } = computeBiRelationSearchMatches(entries, '다음')
    expect(ids(exact)).toEqual([3, 2])
  })

  it('부분 일치는 짧은 값, 사전순, 필드 순위, 최신순으로 정렬한다', () => {
    const entries = [
      entry(1, '가다음', '나'),
      entry(2, '다음날', '나'),
      entry(3, '나', '다음날'),
      entry(4, '다음날에', '나'),
    ]
    const { partial } = computeBiRelationSearchMatches(entries, '다음')
    expect(ids(partial)).toEqual([1, 2, 3, 4])
  })

  it('같은 항목에서 두 칸이 걸리면 순위가 높은 칸으로 판정한다', () => {
    const entries = [entry(1, '가다음', '다음'), entry(2, '다음', '다음')]
    const { exact, partial } = computeBiRelationSearchMatches(entries, '다음')
    expect(ids(exact)).toEqual([2, 1])
    expect(partial).toEqual([])
  })
})
