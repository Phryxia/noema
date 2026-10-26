import { describe, expect, it } from 'vitest'
import { createKeywordPreview } from './createKeywordPreview'
import { createPreview } from './utils'

const keyword = '리뷰 검증'
const LENGTH = 20

describe('createKeywordPreview', () => {
  it('검색어가 없으면 기존 절단과 같다', () => {
    const value = '가나다라마바사아자차카타파하 그리고 더 긴 내용이 이어진다'
    expect(createKeywordPreview(value, undefined, LENGTH)).toBe(createPreview(value, LENGTH))
    expect(createKeywordPreview(value, '', LENGTH)).toBe(createPreview(value, LENGTH))
  })

  it('검색어가 본문에 없으면 기존 절단과 같다', () => {
    const value = '가나다라마바사아자차카타파하 그리고 더 긴 내용이 이어진다'
    expect(createKeywordPreview(value, keyword, LENGTH)).toBe(createPreview(value, LENGTH))
  })

  it('짧은 본문은 그대로다', () => {
    expect(createKeywordPreview('이것은 리뷰 검증을 위한 줄', keyword, LENGTH)).toBe(
      '이것은 리뷰 검증을 위한 줄',
    )
  })

  it('검색어가 앞 8글자 안에서 시작하면 기존 절단과 같다', () => {
    const value = '이것은 리뷰 검증을 위한 줄입니다 그리고 더 긴 내용이 이어진다'
    expect(createKeywordPreview(value, keyword, LENGTH)).toBe(createPreview(value, LENGTH))
    expect(createKeywordPreview(value, keyword, LENGTH)).toBe(
      '이것은 리뷰 검증을 위한 줄입니다 그…',
    )
  })

  it('검색어가 뒤에 있으면 앞 8글자만 남기고 나머지 예산을 뒤에 쓴다', () => {
    expect(
      createKeywordPreview(
        '가나다라마바사아자차카타 리뷰 검증 뒤에 오는 내용입니다 끝',
        keyword,
        LENGTH,
      ),
    ).toBe('…바사아자차카타 리뷰 검증 뒤에 오는 …')
  })

  it('개행 경계에서 끝난 쪽에는 줄임표가 없다', () => {
    expect(
      createKeywordPreview('가나다라마바사아자차\n카타 리뷰 검증 끝\n다음', keyword, LENGTH),
    ).toBe('카타 리뷰 검증 끝')
  })

  it('검색어가 예산을 다 쓰면 뒤는 줄임표만 남는다', () => {
    expect(createKeywordPreview('앞 리뷰 검증을 위한 뒤', '리뷰 검증을 위한', 10)).toBe(
      '앞 리뷰 검증을 위한…',
    )
  })

  it('서로게이트 쌍은 한 글자로 센다', () => {
    expect(createKeywordPreview('😀😀😀😀😀😀😀😀😀😀 리뷰 검증', keyword, LENGTH)).toBe(
      '…😀😀😀😀😀😀😀 리뷰 검증',
    )
  })
})
