import { describe, expect, it } from 'vitest'
import type { LegacyRelation } from './types'
import { resolveLegacyRelationEnds, restoreLegacyWordValues } from './utils'

const createdAt = new Date('2026-01-01T00:00:00.000Z')

describe('restoreLegacyWordValues', () => {
  it('부모를 따라 올라가 글자를 잇는다', () => {
    const values = restoreLegacyWordValues([
      { nodeId: 3, parentNodeId: 2, value: '과' },
      { nodeId: 0, value: '' },
      { nodeId: 2, parentNodeId: 0, value: '사' },
      { nodeId: 4, parentNodeId: 0, value: '😀' },
    ])
    expect(values.get(3)).toBe('사과')
    expect(values.get(2)).toBe('사')
    expect(values.get(4)).toBe('😀')
    expect(values.get(0)).toBe('')
  })

  it('부모가 없는 정점은 자기 글자만 갖는다', () => {
    const values = restoreLegacyWordValues([{ nodeId: 5, parentNodeId: 9, value: '가' }])
    expect(values.get(5)).toBe('가')
  })
})

describe('resolveLegacyRelationEnds', () => {
  function relation(fields: Partial<LegacyRelation>): LegacyRelation {
    return { relationId: 1, type: 'NamedAssociation', createdAt, ...fields }
  }

  it('관계 짓기는 word1 에서 word2 로 가고 word3 이 이름이다', () => {
    const ends = resolveLegacyRelationEnds(
      relation({ word1Id: 1, word2Id: 2, word3Id: 3, comment: { type: 'sentence', id: 7 } }),
    )
    expect(ends).toEqual({
      from: { kind: 'word', legacyId: 1 },
      to: { kind: 'word', legacyId: 2 },
      relationName: { kind: 'word', legacyId: 3 },
      comment: { kind: 'sentence', legacyId: 7 },
    })
  })

  it('단어 설명은 단어에서 답 문장으로 간다', () => {
    const ends = resolveLegacyRelationEnds(
      relation({ type: 'WordExplain', wordId: 4, answer: { type: 'sentence', id: 9 } }),
    )
    expect(ends.from).toEqual({ kind: 'word', legacyId: 4 })
    expect(ends.to).toEqual({ kind: 'sentence', legacyId: 9 })
    expect(ends.relationName).toBeUndefined()
  })

  it('문서 관계는 문서에서 문장으로 간다', () => {
    for (const type of ['DocumentToSentence', 'DocumentTitle']) {
      const ends = resolveLegacyRelationEnds(relation({ type, documentId: 2, sentenceId: 5 }))
      expect(ends).toEqual({
        from: { kind: 'document', legacyId: 2 },
        to: { kind: 'sentence', legacyId: 5 },
      })
    }
  })

  it('태그는 문장이나 문서에서 단어로 간다', () => {
    const ofSentence = resolveLegacyRelationEnds(
      relation({ type: 'Tag', sentenceId: 5, wordId: 1 }),
    )
    const ofDocument = resolveLegacyRelationEnds(
      relation({ type: 'Tag', documentId: 6, wordId: 1, comment: { type: 'word', id: 8 } }),
    )
    expect(ofSentence.from).toEqual({ kind: 'sentence', legacyId: 5 })
    expect(ofDocument.from).toEqual({ kind: 'document', legacyId: 6 })
    expect(ofDocument.comment).toEqual({ kind: 'word', legacyId: 8 })
  })

  it('문장에서 단어로, 그리고 모르는 유형은 빈 값', () => {
    const ends = resolveLegacyRelationEnds(
      relation({ type: 'SentenceToWord', sentenceId: 5, wordId: 1 }),
    )
    expect(ends.from).toEqual({ kind: 'sentence', legacyId: 5 })
    expect(ends.to).toEqual({ kind: 'word', legacyId: 1 })
    expect(resolveLegacyRelationEnds(relation({ type: 'Unknown' }))).toEqual({})
  })
})
