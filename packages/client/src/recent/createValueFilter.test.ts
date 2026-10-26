import { describe, expect, it } from 'vitest'
import { createValueFilter } from './createValueFilter'
import type { RecentEntry } from './types'

function createRow(value: string): RecentEntry {
  return { id: 1, value, createdAt: new Date(0) }
}

describe('createValueFilter', () => {
  it('키는 검색어 그대로다', () => {
    expect(createValueFilter('표면').key).toBe('표면')
  })

  it('검색어를 온전히 포함하는 행만 통과한다', () => {
    const { accept } = createValueFilter('표면')
    expect(accept(createRow('표면적 의미는 채찍질'))).toBe(true)
    expect(accept(createRow('채찍질의 표면'))).toBe(true)
    expect(accept(createRow('표 면'))).toBe(false)
    expect(accept(createRow('면표'))).toBe(false)
  })
})
