import { describe, expect, it } from 'vitest'
import { createKeywordMatcher } from './createKeywordMatcher'

describe('createKeywordMatcher', () => {
  it('완전 일치는 검색어 전체를 포함하는 문자열이다', () => {
    const { checkIsExact } = createKeywordMatcher('리뷰')
    expect(checkIsExact('리뷰 - 기행')).toBe(true)
    expect(checkIsExact('빠른 리뷰를 부탁합니다')).toBe(true)
    expect(checkIsExact('리 뷰')).toBe(false)
  })

  it('부분 일치는 검색어의 연속 2글자를 포함해야 한다', () => {
    const { checkIsPartial } = createKeywordMatcher('리뷰 검증')
    expect(checkIsPartial('악성 리뷰')).toBe(true)
    expect(checkIsPartial('그럴 리 없다')).toBe(false)
    expect(checkIsPartial('부를겸')).toBe(false)
  })

  it('공백도 글자로 세어 연속 2글자를 만든다', () => {
    const { checkIsPartial } = createKeywordMatcher('리뷰 검증')
    expect(checkIsPartial('뷰를 검사')).toBe(true)
    expect(checkIsPartial('뷰 검')).toBe(true)
  })

  it('한 글자 검색어는 부분 일치가 없다', () => {
    const { checkIsExact, checkIsPartial } = createKeywordMatcher('리')
    expect(checkIsExact('리뷰')).toBe(true)
    expect(checkIsPartial('리뷰')).toBe(false)
  })

  it('서로게이트 쌍은 한 글자로 센다', () => {
    const { checkIsPartial } = createKeywordMatcher('😀가나')
    expect(checkIsPartial('😀가')).toBe(true)
    expect(checkIsPartial('😀')).toBe(false)
  })
})
