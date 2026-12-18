import { describe, expect, it } from 'vitest'
import { checkIsRetiredRelation } from './checkIsRetiredRelation'
import { RetiredRelationTypes } from './consts'
import { omitRetiredRelations } from './omitRetiredRelations'

const LiveTypes = [
  'WordExplain',
  'NamedAssociation',
  'DocumentToSentence',
  'DocumentTitle',
  'SentenceToWord',
  'Tag',
]

describe('checkIsRetiredRelation', () => {
  it('삭제된 8종 유형만 참이다', () => {
    expect(RetiredRelationTypes.size).toBe(8)
    RetiredRelationTypes.forEach((type) => expect(checkIsRetiredRelation({ type })).toBe(true))
    LiveTypes.forEach((type) => expect(checkIsRetiredRelation({ type })).toBe(false))
  })
})

describe('omitRetiredRelations', () => {
  it('삭제된 유형을 빼고 순서를 지킨다', () => {
    const stored = [
      { type: 'WordsUsage', relationId: 1 },
      { type: 'WordExplain', relationId: 2 },
      { type: 'TernaryIsolation', relationId: 3 },
      { type: 'NamedAssociation', relationId: 4 },
      { type: 'Tag', relationId: 5 },
    ]
    expect(omitRetiredRelations(stored).map(({ relationId }) => relationId)).toEqual([2, 4, 5])
  })
})
