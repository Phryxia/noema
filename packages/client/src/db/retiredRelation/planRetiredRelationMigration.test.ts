import { describe, expect, it } from 'vitest'
import { planRetiredRelationMigration } from './planRetiredRelationMigration'
import type { StoredRelation } from './types'

const createdAt = { $date: '2026-08-01T00:00:00.000Z' }
const Sentence = { type: 'sentence', id: 50 }
const Comment = { type: 'sentence', id: 60 }
const LabelWordIds = new Map([
  ['특성', 100],
  ['반대', 101],
  ['유의어', 102],
  ['동의어', 103],
])

function relation(relationId: number, type: string, fields: object): StoredRelation {
  return { relationId, type, createdAt, ...fields }
}

describe('planRetiredRelationMigration', () => {
  it('살아남는 유형은 건드리지 않는다', () => {
    const plan = planRetiredRelationMigration(
      [
        relation(1, 'WordExplain', { wordId: 1, answer: Sentence }),
        relation(2, 'NamedAssociation', { word1Id: 1, word2Id: 2, word3Id: 3 }),
        relation(3, 'Tag', { sentenceId: 50, wordId: 1 }),
      ],
      LabelWordIds,
      [],
    )
    expect(plan).toEqual({ removedIds: [], replaced: [], added: [] })
  })

  it('예문 만들기는 답 문장에 단어마다 태그를 붙이고 comment를 옮긴다', () => {
    const plan = planRetiredRelationMigration(
      [relation(7, 'WordsUsage', { wordIds: [1, 2], answer: Sentence, comment: Comment })],
      LabelWordIds,
      [],
    )
    expect(plan.removedIds).toEqual([])
    expect(plan.replaced).toEqual([
      { relationId: 7, type: 'Tag', sentenceId: 50, wordId: 1, createdAt, comment: Comment },
    ])
    expect(plan.added).toEqual([
      { type: 'Tag', sentenceId: 50, wordId: 2, createdAt, comment: Comment },
    ])
  })

  it('이항 공통점과 차이점은 문장 답일 때만 태그가 되고 나머지는 지운다', () => {
    const words = { word1Id: 1, word2Id: 2 }
    const plan = planRetiredRelationMigration(
      [
        relation(1, 'BinaryCommon', { ...words, answer: Sentence }),
        relation(2, 'BinaryDifference', { ...words, answer: null }),
        relation(3, 'BinaryCommon', { ...words, answer: { type: 'word', id: 9 } }),
        relation(4, 'WordsUsage', { wordIds: [1], answer: null }),
      ],
      LabelWordIds,
      [],
    )
    expect(plan.removedIds).toEqual([2, 3, 4])
    expect(plan.replaced).toEqual([
      { relationId: 1, type: 'Tag', sentenceId: 50, wordId: 1, createdAt },
    ])
    expect(plan.added).toEqual([{ type: 'Tag', sentenceId: 50, wordId: 2, createdAt }])
  })

  it('이미 있는 태그는 다시 만들지 않는다', () => {
    const plan = planRetiredRelationMigration(
      [
        relation(1, 'Tag', { sentenceId: 50, wordId: 1 }),
        relation(2, 'WordsUsage', { wordIds: [1, 1], answer: Sentence }),
        relation(3, 'BinaryCommon', { word1Id: 1, word2Id: 2, answer: Sentence }),
      ],
      LabelWordIds,
      [],
    )
    expect(plan.removedIds).toEqual([2])
    expect(plan.replaced).toEqual([
      { relationId: 3, type: 'Tag', sentenceId: 50, wordId: 2, createdAt },
    ])
    expect(plan.added).toEqual([])
  })

  it('속성은 특성 관계 짓기가 되고 comment를 버린다', () => {
    const plan = planRetiredRelationMigration(
      [relation(5, 'UnaryProperty', { word1Id: 1, word2Id: 2, comment: Comment })],
      LabelWordIds,
      [],
    )
    expect(plan.replaced).toEqual([
      {
        relationId: 5,
        type: 'NamedAssociation',
        word1Id: 1,
        word2Id: 2,
        word3Id: 100,
        createdAt,
      },
    ])
  })

  it('이항 유사성은 -1, 0.5, 1만 관계 짓기가 되고 -0.5와 0은 지운다', () => {
    const words = { word1Id: 1, word2Id: 2 }
    const plan = planRetiredRelationMigration(
      [
        relation(1, 'BinarySimilarity', { ...words, similarity: -1, comment: Comment }),
        relation(2, 'BinarySimilarity', { ...words, similarity: -0.5 }),
        relation(3, 'BinarySimilarity', { ...words, similarity: 0 }),
        relation(4, 'BinarySimilarity', { ...words, similarity: 0.5 }),
        relation(5, 'BinarySimilarity', { ...words, similarity: 1 }),
      ],
      LabelWordIds,
      [],
    )
    expect(plan.removedIds).toEqual([2, 3])
    expect(plan.replaced.map(({ relationId, word3Id }) => [relationId, word3Id])).toEqual([
      [1, 101],
      [4, 102],
      [5, 103],
    ])
    expect(plan.replaced.every((replaced) => !('comment' in replaced))).toBe(true)
    expect(plan.added).toEqual([])
  })

  it('연상, 삼항 격리, 삼항 합성은 지운다', () => {
    const plan = planRetiredRelationMigration(
      [
        relation(1, 'BinaryAssociation', { word1Id: 1, word2Id: 2 }),
        relation(2, 'TernaryIsolation', { word1Id: 1, word2Id: 2, word3Id: 3, selection: 1 }),
        relation(3, 'TernaryComposition', { word1Id: 1, word2Id: 2, word3Id: 3 }),
      ],
      LabelWordIds,
      [],
    )
    expect(plan).toEqual({ removedIds: [1, 2, 3], replaced: [], added: [] })
  })

  it('이미 있는 관계 짓기와 겹치면 만들지 않고 지운다', () => {
    const plan = planRetiredRelationMigration(
      [
        relation(1, 'NamedAssociation', { word1Id: 1, word2Id: 2, word3Id: 103 }),
        relation(2, 'BinarySimilarity', { word1Id: 1, word2Id: 2, similarity: 1 }),
        relation(3, 'BinarySimilarity', { word1Id: 3, word2Id: 4, similarity: 1 }),
        relation(4, 'BinarySimilarity', { word1Id: 3, word2Id: 4, similarity: 1 }),
      ],
      LabelWordIds,
      [],
    )
    expect(plan.removedIds).toEqual([2, 4])
    expect(plan.replaced.map(({ relationId }) => relationId)).toEqual([3])
  })

  it('관계 이름이 쌍방관계에 속하면 없는 역관계를 더한다', () => {
    const plan = planRetiredRelationMigration(
      [
        relation(1, 'NamedAssociation', { word1Id: 4, word2Id: 3, word3Id: 101 }),
        relation(2, 'BinarySimilarity', { word1Id: 1, word2Id: 2, similarity: -1 }),
        relation(3, 'BinarySimilarity', { word1Id: 3, word2Id: 4, similarity: -1 }),
        relation(4, 'BinarySimilarity', { word1Id: 2, word2Id: 1, similarity: -1 }),
      ],
      LabelWordIds,
      [{ wordId: 101, inverseWordId: 101 }],
    )
    expect(plan.replaced).toEqual([
      {
        relationId: 2,
        type: 'NamedAssociation',
        word1Id: 1,
        word2Id: 2,
        word3Id: 101,
        createdAt,
      },
      {
        relationId: 3,
        type: 'NamedAssociation',
        word1Id: 3,
        word2Id: 4,
        word3Id: 101,
        createdAt,
      },
    ])
    expect(plan.added).toEqual([
      { type: 'NamedAssociation', word1Id: 2, word2Id: 1, word3Id: 101, createdAt },
    ])
    expect(plan.removedIds).toEqual([4])
  })
})
