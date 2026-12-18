import { describe, expect, it } from 'vitest'
import { createNewRelation } from './createNewRelation'
import type { RelationTargets } from './createNewRelation'

const Sentence = { type: 'sentence', id: 10 } as const
const NoTargets: RelationTargets = { answer: null, comment: null }

function targets(overrides: Partial<RelationTargets>): RelationTargets {
  return { ...NoTargets, ...overrides }
}

describe('createNewRelation', () => {
  it('WordExplain은 wordId와 필수 answer를 갖는다', () => {
    expect(
      createNewRelation({ type: 'WordExplain', wordIds: [1] }, targets({ answer: Sentence })),
    ).toEqual({ type: 'WordExplain', wordId: 1, answer: Sentence })
    expect(() => createNewRelation({ type: 'WordExplain', wordIds: [1] }, NoTargets)).toThrow(
      '답을 입력해야 합니다',
    )
  })

  it('NamedAssociation은 세 단어만 갖고, comment는 있을 때만 붙는다', () => {
    expect(
      createNewRelation(
        { type: 'NamedAssociation', wordIds: [1, 2, 3] },
        targets({ comment: Sentence }),
      ),
    ).toEqual({
      type: 'NamedAssociation',
      word1Id: 1,
      word2Id: 2,
      word3Id: 3,
      comment: Sentence,
    })
    expect(
      createNewRelation({ type: 'NamedAssociation', wordIds: [1, 2, 3] }, NoTargets),
    ).not.toHaveProperty('comment')
  })

  it('NamedAssociation은 answer 대상이 있어도 answer를 갖지 않는다', () => {
    expect(
      createNewRelation(
        { type: 'NamedAssociation', wordIds: [1, 2, 3] },
        targets({ answer: Sentence }),
      ),
    ).not.toHaveProperty('answer')
  })
})
