import { describe, expect, it } from 'vitest'
import { computeRelationExpression } from './computeRelationExpression'
import type { ExpressionToken } from './types'

const base = { relationId: 'r1', createdAt: new Date(0) }

function word(wordId: string): ExpressionToken {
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
        wordId: 'w1',
        answer: { type: 'sentence', id: 's9' },
      }),
    ).toEqual([word('w1'), text(': '), { kind: 'sentence', id: 's9' }])
  })

  it('관계 짓기는 방향을 드러낸다', () => {
    const words = { word1Id: 'w1', word2Id: 'w2', word3Id: 'w3' }
    expect(computeRelationExpression({ ...base, type: 'NamedAssociation', ...words })).toEqual([
      word('w1'),
      text(' ──'),
      { ...word('w3'), isRelationName: true },
      text('─→ '),
      word('w2'),
    ])
  })

  it('문장 추출은 extraction 토큰 하나다', () => {
    expect(
      computeRelationExpression({
        ...base,
        type: 'DocumentToSentence',
        documentId: 'd4',
        sentenceId: 's7',
      }),
    ).toEqual([
      {
        kind: 'extraction',
        child: { kind: 'sentence', id: 's7' },
        parent: { kind: 'document', id: 'd4' },
      },
    ])
  })

  it('문서 제목은 문장 추출과 같은 extraction 토큰이다', () => {
    expect(
      computeRelationExpression({
        ...base,
        type: 'DocumentTitle',
        documentId: 'd4',
        sentenceId: 's7',
      }),
    ).toEqual([
      {
        kind: 'extraction',
        child: { kind: 'sentence', id: 's7' },
        parent: { kind: 'document', id: 'd4' },
      },
    ])
  })

  it('단어 추출은 단어를 문장에서 뽑은 extraction 토큰이다', () => {
    expect(
      computeRelationExpression({
        ...base,
        type: 'SentenceToWord',
        sentenceId: 's7',
        wordId: 'w3',
      }),
    ).toEqual([
      {
        kind: 'extraction',
        child: { kind: 'word', id: 'w3' },
        parent: { kind: 'sentence', id: 's7' },
      },
    ])
  })

  it('태그는 대상 참조와 단어 참조를 든 tag 토큰이다', () => {
    expect(
      computeRelationExpression({
        ...base,
        type: 'Tag',
        documentId: 'd4',
        wordId: 'w3',
      }),
    ).toEqual([
      {
        kind: 'tag',
        target: { kind: 'document', id: 'd4' },
        word: { kind: 'word', id: 'w3' },
      },
    ])
  })
})
