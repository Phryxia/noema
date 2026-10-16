import { describe, expect, it } from 'vitest'
import { computeTitleMatches } from './computeTitleMatches'
import type { RecentEntry } from '../../recent/types'
import type { ResolvedTitle } from '../types'

const createdAt = new Date(0)

function createRow(id: number): RecentEntry {
  return { id, value: `본문 ${id}`, createdAt }
}

const rows = [1, 2, 3, 4, 5].map(createRow)
const titleMap = new Map<number, ResolvedTitle>([
  [1, '리뷰 - 기행'],
  [2, '악성 리뷰'],
  [3, null],
  [4, '그럴 리 없다'],
  [5, '리뷰 검증 결과'],
])

describe('computeTitleMatches', () => {
  it('검색어를 온전히 포함하면 exact, 연속 2글자만 포함하면 partial이다', () => {
    const { exact, partial } = computeTitleMatches(rows, titleMap, '리뷰 검증')
    expect(exact.map((entry) => entry.id)).toEqual([5])
    expect(partial.map((entry) => entry.id)).toEqual([1, 2])
  })

  it('행의 순서를 유지하고 값은 제목으로 바꾼다', () => {
    const { exact } = computeTitleMatches(rows, titleMap, '리뷰')
    expect(exact.map((entry) => entry.value)).toEqual([
      '리뷰 - 기행',
      '악성 리뷰',
      '리뷰 검증 결과',
    ])
  })

  it('제목이 없거나 제목 맵에 없는 문서는 건너뛴다', () => {
    const { exact, partial } = computeTitleMatches([...rows, createRow(9)], titleMap, '리')
    expect(exact.map((entry) => entry.id)).toEqual([1, 2, 4, 5])
    expect(partial).toEqual([])
  })
})
