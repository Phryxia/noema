import { describe, expect, it } from 'vitest'
import { listWordPathValues, rewriteWordPaths } from './rewriteWordPaths'

const WordIds: Record<string, string> = {
  사과: 'aaaaaaaaaaaa',
  'ice cream': 'bbbbbbbbbbbb',
  '30': 'cccccccccccc',
}

function find(value: string): string | undefined {
  return WordIds[value]
}

function checkIsOwn(address: string): boolean {
  return address.startsWith('https://own.example')
}

function rewrite(text: string): string {
  return rewriteWordPaths(text, find, checkIsOwn)
}

describe('rewriteWordPaths', () => {
  it('단어 경로를 id 경로로 바꾼다', () => {
    expect(rewrite('[사과](/word/사과) 와 /word/30')).toBe(
      '[사과](/word/aaaaaaaaaaaa) 와 /word/cccccccccccc',
    )
  })

  it('퍼센트 인코딩된 단어를 풀어서 찾는다', () => {
    expect(rewrite('/word/%EC%82%AC%EA%B3%BC /word/ice%20cream')).toBe(
      '/word/aaaaaaaaaaaa /word/bbbbbbbbbbbb',
    )
  })

  it('뒤에 붙은 문장 부호는 남긴다', () => {
    expect(rewrite('**/word/사과**, /word/사과.')).toBe(
      '**/word/aaaaaaaaaaaa**, /word/aaaaaaaaaaaa.',
    )
  })

  it('없는 단어와 이미 id 인 경로는 그대로 둔다', () => {
    const text = '/word/배 /word/aaaaaaaaaaaa'
    expect(rewrite(text)).toBe(text)
  })

  it('이 앱의 주소만 바꾸고 다른 사이트의 주소는 그대로 둔다', () => {
    expect(rewrite('https://own.example/word/사과 https://jisho.example/word/사과')).toBe(
      'https://own.example/word/aaaaaaaaaaaa https://jisho.example/word/사과',
    )
    expect(rewrite('jisho.example/word/사과')).toBe('jisho.example/word/사과')
  })

  it('찾을 단어 후보를 나열한다', () => {
    expect(listWordPathValues('/word/%EC%82%AC%EA%B3%BC. /word/배')).toEqual([
      '사과.',
      '사과',
      '배',
    ])
  })
})
