import { describe, expect, it } from 'vitest'
import { mergeSearchEntries } from './mergeSearchEntries'
import type { RecentEntry } from '../../recent/types'

function createEntry(id: number): RecentEntry {
  return { id, value: `제목 ${id}`, createdAt: new Date(0) }
}

describe('mergeSearchEntries', () => {
  it('제목 일치, 내용 일치, 제목 부분 일치 순으로 잇는다', () => {
    const merged = mergeSearchEntries({ exact: [createEntry(1)], partial: [createEntry(3)] }, [
      createEntry(2),
    ])
    expect(merged.map((entry) => entry.id)).toEqual([1, 2, 3])
  })

  it('같은 문서는 먼저 나온 자리에 한 번만 둔다', () => {
    const merged = mergeSearchEntries({ exact: [createEntry(1)], partial: [createEntry(2)] }, [
      createEntry(1),
      createEntry(2),
    ])
    expect(merged.map((entry) => entry.id)).toEqual([1, 2])
  })

  it('아직 오지 않은 결과는 빈 것으로 본다', () => {
    expect(mergeSearchEntries(undefined, [createEntry(5)]).map((entry) => entry.id)).toEqual([
      5,
    ])
    expect(mergeSearchEntries(undefined, undefined)).toEqual([])
  })
})
