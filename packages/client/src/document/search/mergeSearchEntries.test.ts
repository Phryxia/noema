import { describe, expect, it } from 'vitest'
import { mergeSearchEntries } from './mergeSearchEntries'
import type { DocumentSearchEntry } from './types'

function createEntry(id: number, snippet?: string): DocumentSearchEntry {
  return { id, value: `제목 ${id}`, createdAt: new Date(0), snippet }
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

  it('제목 일치 문서가 내용도 일치하면 제목 자리에 두고 내용 행의 발췌를 붙인다', () => {
    const exactEntry = createEntry(1)
    const merged = mergeSearchEntries({ exact: [exactEntry], partial: [] }, [
      createEntry(1, '발췌 1'),
    ])
    expect(merged).toEqual([createEntry(1, '발췌 1')])
    expect(exactEntry.snippet).toBeUndefined()
  })

  it('내용 행과 제목 부분 일치가 같은 문서면 내용 자리에 발췌를 유지한다', () => {
    const merged = mergeSearchEntries({ exact: [], partial: [createEntry(2)] }, [
      createEntry(2, '발췌 2'),
    ])
    expect(merged).toEqual([createEntry(2, '발췌 2')])
  })

  it('제목 기준으로만 걸린 문서는 발췌가 없다', () => {
    const merged = mergeSearchEntries({ exact: [createEntry(3)], partial: [] }, [])
    expect(merged[0]?.snippet).toBeUndefined()
  })
})
