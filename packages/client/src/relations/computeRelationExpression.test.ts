import { describe, expect, it } from 'vitest'
import { computeRelationExpression } from './computeRelationExpression'
import type { ExpressionToken } from './types'

const base = { relationId: 1, createdAt: new Date(0) }

function word(wordId: number): ExpressionToken {
  return { kind: 'word', id: wordId }
}

function text(value: string): ExpressionToken {
  return { kind: 'text', value }
}

describe('computeRelationExpression', () => {
  it('단어 설명은 단어와 답을 잇는다', () => {
    expect(
      computeRelationExpression({
        ...base,
        type: 'WordExplain',
        wordId: 1,
        answer: { type: 'sentence', id: 9 },
      }),
    ).toEqual([word(1), text(': '), { kind: 'sentence', id: 9 }])
  })

  it('관계 짓기는 방향을 드러낸다', () => {
    const words = { word1Id: 1, word2Id: 2, word3Id: 3 }
    expect(computeRelationExpression({ ...base, type: 'NamedAssociation', ...words })).toEqual([
      word(1),
      text(' ──'),
      { ...word(3), isRelationName: true },
      text('─→ '),
      word(2),
    ])
  })

  it('문장 추출은 extraction 토큰 하나다', () => {
    expect(
      computeRelationExpression({
        relationId: 1,
        createdAt: new Date(0),
        type: 'DocumentToSentence',
        documentId: 4,
        sentenceId: 7,
      }),
    ).toEqual([
      {
        kind: 'extraction',
        child: { kind: 'sentence', id: 7 },
        parent: { kind: 'document', id: 4 },
      },
    ])
  })

  it('문서 제목은 문장 추출과 같은 extraction 토큰이다', () => {
    expect(
      computeRelationExpression({
        relationId: 1,
        createdAt: new Date(0),
        type: 'DocumentTitle',
        documentId: 4,
        sentenceId: 7,
      }),
    ).toEqual([
      {
        kind: 'extraction',
        child: { kind: 'sentence', id: 7 },
        parent: { kind: 'document', id: 4 },
      },
    ])
  })

  it('단어 추출은 단어를 문장에서 뽑은 extraction 토큰이다', () => {
    expect(
      computeRelationExpression({
        relationId: 2,
        createdAt: new Date(0),
        type: 'SentenceToWord',
        sentenceId: 7,
        wordId: 3,
      }),
    ).toEqual([
      {
        kind: 'extraction',
        child: { kind: 'word', id: 3 },
        parent: { kind: 'sentence', id: 7 },
      },
    ])
  })

  it('태그는 대상 참조와 단어 참조를 든 tag 토큰이다', () => {
    expect(
      computeRelationExpression({
        relationId: 3,
        createdAt: new Date(0),
        type: 'Tag',
        documentId: 4,
        wordId: 3,
      }),
    ).toEqual([
      {
        kind: 'tag',
        target: { kind: 'document', id: 4 },
        word: { kind: 'word', id: 3 },
      },
    ])
  })
})
