import { describe, expect, it } from 'vitest'
import { createContentSnippet } from './createContentSnippet'

const keyword = '리뷰 검증'

describe('createContentSnippet', () => {
  it('앞뒤가 짧으면 그대로 둔다', () => {
    expect(createContentSnippet('이것은 리뷰 검증을 위한 줄', keyword)).toBe(
      '이것은 리뷰 검증을 위한 줄',
    )
  })

  it('앞은 마지막 8글자만 남기고 잘린 쪽에 줄임표를 붙인다', () => {
    expect(createContentSnippet('가나다라마바사아자차 리뷰 검증', keyword)).toBe(
      '…라마바사아자차 리뷰 검증',
    )
  })

  it('뒤는 처음 12글자만 남기고 잘린 쪽에 줄임표를 붙인다', () => {
    expect(createContentSnippet('리뷰 검증을 위한 두 번째 줄입니다 끝', keyword)).toBe(
      '리뷰 검증을 위한 두 번째 줄입…',
    )
  })

  it('앞은 직전 개행 이후부터이며 개행 경계에는 줄임표가 없다', () => {
    expect(createContentSnippet('가나다라마바사아자차\n카타 리뷰 검증', keyword)).toBe(
      '카타 리뷰 검증',
    )
  })

  it('뒤는 다음 개행 전까지이며 개행 경계에는 줄임표가 없다', () => {
    expect(createContentSnippet('리뷰 검증 끝\n다음 줄', keyword)).toBe('리뷰 검증 끝')
  })

  it('CRLF도 개행이다', () => {
    expect(createContentSnippet('앞\r\n뒤 리뷰 검증 끝\r\n다음', keyword)).toBe(
      '뒤 리뷰 검증 끝',
    )
  })

  it('처음 나온 자리를 기준으로 한다', () => {
    expect(createContentSnippet('리뷰 검증 하나 리뷰 검증 둘', keyword)).toBe(
      '리뷰 검증 하나 리뷰 검증 둘',
    )
  })

  it('검색어가 없으면 null이다', () => {
    expect(createContentSnippet('리뷰만 있음', keyword)).toBeNull()
    expect(createContentSnippet('리뷰 검증', '')).toBeNull()
  })

  it('서로게이트 쌍은 한 글자로 센다', () => {
    expect(createContentSnippet('😀😀😀😀😀😀😀😀😀 리뷰 검증', keyword)).toBe(
      '…😀😀😀😀😀😀😀 리뷰 검증',
    )
  })

  it('정확히 8글자와 12글자면 잘린 것이 아니라 줄임표가 없다', () => {
    expect(createContentSnippet('나다라마바사아 리뷰 검증을 위한 두 번째 줄입', keyword)).toBe(
      '나다라마바사아 리뷰 검증을 위한 두 번째 줄입',
    )
  })

  it('앞뒤 모두 잘리면 양쪽에 줄임표를 붙인다', () => {
    expect(
      createContentSnippet(
        '가나다라마바사아자차 리뷰 검증을 위한 두 번째 줄입니다 끝',
        keyword,
      ),
    ).toBe('…라마바사아자차 리뷰 검증을 위한 두 번째 줄입…')
  })

  it('탭과 공백은 그대로 둔다', () => {
    expect(createContentSnippet('a\tb 리뷰 검증', keyword)).toBe('a\tb 리뷰 검증')
  })
})
