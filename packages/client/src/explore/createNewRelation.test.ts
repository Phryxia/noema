import { describe, expect, it } from 'vitest'
import { createNewRelation } from './createNewRelation'
import type { RelationTargets } from './createNewRelation'

const Sentence = { type: 'sentence', id: 's10' } as const
const NoTargets: RelationTargets = { answer: null, comment: null }

function targets(overrides: Partial<RelationTargets>): RelationTargets {
  return { ...NoTargets, ...overrides }
}

describe('createNewRelation', () => {
  it('WordExplain은 wordId와 필수 answer를 갖는다', () => {
    expect(
      createNewRelation(
        { type: 'WordExplain', wordIds: ['w1'] },
        targets({ answer: Sentence }),
      ),
    ).toEqual({ type: 'WordExplain', wordId: 'w1', answer: Sentence })
    expect(() =>
      createNewRelation({ type: 'WordExplain', wordIds: ['w1'] }, NoTargets),
    ).toThrow('답을 입력해야 합니다')
  })

  it('NamedAssociation은 세 단어만 갖고, comment는 있을 때만 붙는다', () => {
    expect(
      createNewRelation(
        { type: 'NamedAssociation', wordIds: ['w1', 'w2', 'w3'] },
        targets({ comment: Sentence }),
      ),
    ).toEqual({
      type: 'NamedAssociation',
      word1Id: 'w1',
      word2Id: 'w2',
      word3Id: 'w3',
      comment: Sentence,
    })
    expect(
      createNewRelation({ type: 'NamedAssociation', wordIds: ['w1', 'w2', 'w3'] }, NoTargets),
    ).not.toHaveProperty('comment')
  })

  it('NamedAssociation은 answer 대상이 있어도 answer를 갖지 않는다', () => {
    expect(
      createNewRelation(
        { type: 'NamedAssociation', wordIds: ['w1', 'w2', 'w3'] },
        targets({ answer: Sentence }),
      ),
    ).not.toHaveProperty('answer')
  })
})
