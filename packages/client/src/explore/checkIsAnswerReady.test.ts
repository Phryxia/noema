import { describe, expect, it } from 'vitest'
import { checkIsAnswerReady } from './checkIsAnswerReady'
import { EmptyAnswer } from './consts'
import type { RelationQuestion } from '../relation/types'

function question(type: RelationQuestion['type']): RelationQuestion {
  return { type, wordIds: ['w1', 'w2', 'w3'] }
}

describe('checkIsAnswerReady', () => {
  it('텍스트 답은 비어 있으면 안 된다', () => {
    expect(checkIsAnswerReady(question('WordExplain'), EmptyAnswer)).toBe(false)
    expect(checkIsAnswerReady(question('WordExplain'), { text: '뜻' })).toBe(true)
  })

  it('답 없는 유형은 항상 준비됐다', () => {
    expect(checkIsAnswerReady(question('NamedAssociation'), EmptyAnswer)).toBe(true)
  })
})
