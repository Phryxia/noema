import { describe, expect, it } from 'vitest'
import { ensureBackupWord } from './ensureBackupWord'
import type { BackupEntry } from './types'
import { upgradeBackup } from './upgradeBackup'
import { RETIRED_RELATION_REMOVAL_VERSION } from '../db/consts'

const createdAt = { $date: '2026-08-01T00:00:00.000Z' }
const exportedAt = '2026-12-14T00:00:00.000Z'

function createWordStores(): Record<string, BackupEntry[]> {
  return {
    wordNodes: [
      { key: 0, value: { nodeId: 0, value: '', children: { 반: 1 } } },
      { key: 1, value: { nodeId: 1, parentNodeId: 0, value: '반', children: { 대: 2 } } },
      {
        key: 2,
        value: { nodeId: 2, parentNodeId: 1, value: '대', children: {}, createdAt },
      },
    ],
    wordMeta: [
      { key: 'nextNodeId', value: 3 },
      { key: 'trieNodeSize', value: 3 },
      { key: 'wordSize', value: 1 },
    ],
  }
}

describe('ensureBackupWord', () => {
  it('이미 있는 단어는 그 nodeId를 돌려주고 아무것도 바꾸지 않는다', () => {
    const stores = createWordStores()
    const { wordNodes, wordMeta } = stores
    expect(ensureBackupWord(stores, '반대', createdAt)).toBe(2)
    expect(stores.wordNodes).toBe(wordNodes)
    expect(stores.wordMeta).toBe(wordMeta)
  })

  it('없는 단어는 경로를 만들고 메타를 올린다', () => {
    const stores = createWordStores()
    expect(ensureBackupWord(stores, '반의', createdAt)).toBe(3)
    expect(stores.wordNodes).toContainEqual({
      key: 1,
      value: { nodeId: 1, parentNodeId: 0, value: '반', children: { 대: 2, 의: 3 } },
    })
    expect(stores.wordNodes).toContainEqual({
      key: 3,
      value: { nodeId: 3, parentNodeId: 1, value: '의', children: {}, createdAt },
    })
    expect(stores.wordMeta).toEqual([
      { key: 'nextNodeId', value: 4 },
      { key: 'trieNodeSize', value: 4 },
      { key: 'wordSize', value: 2 },
    ])
  })

  it('경로만 있던 노드는 단어로 표시한다', () => {
    const stores = createWordStores()
    expect(ensureBackupWord(stores, '반', createdAt)).toBe(1)
    expect(stores.wordNodes).toContainEqual({
      key: 1,
      value: { nodeId: 1, parentNodeId: 0, value: '반', children: { 대: 2 }, createdAt },
    })
    expect(stores.wordMeta).toContainEqual({ key: 'wordSize', value: 2 })
    expect(stores.wordMeta).toContainEqual({ key: 'trieNodeSize', value: 3 })
  })
})

describe('upgradeBackup의 삭제 유형 변환', () => {
  it('v17 이하 백업의 삭제 유형을 태그와 관계 짓기로 바꾸거나 지운다', () => {
    const upgraded = upgradeBackup({
      dbName: 'noema',
      version: RETIRED_RELATION_REMOVAL_VERSION - 1,
      exportedAt,
      stores: {
        ...createWordStores(),
        biRelations: [{ key: 1, value: { biRelationId: 1, wordId: 2, inverseWordId: 2 } }],
        relations: [
          { key: 1, value: { relationId: 1, type: 'WordExplain', wordId: 2, createdAt } },
          {
            key: 2,
            value: {
              relationId: 2,
              type: 'WordsUsage',
              wordIds: [5, 6],
              answer: { type: 'sentence', id: 9 },
              createdAt,
            },
          },
          { key: 3, value: { relationId: 3, type: 'BinaryAssociation', createdAt } },
          {
            key: 4,
            value: {
              relationId: 4,
              type: 'BinarySimilarity',
              word1Id: 5,
              word2Id: 6,
              similarity: -1,
              createdAt,
            },
          },
          {
            key: 5,
            value: { relationId: 5, type: 'UnaryProperty', word1Id: 5, word2Id: 6, createdAt },
          },
        ],
      },
    })
    expect(upgraded.stores.relations).toEqual([
      { key: 1, value: { relationId: 1, type: 'WordExplain', wordId: 2, createdAt } },
      { key: 2, value: { relationId: 2, type: 'Tag', sentenceId: 9, wordId: 5, createdAt } },
      {
        key: 4,
        value: {
          relationId: 4,
          type: 'NamedAssociation',
          word1Id: 5,
          word2Id: 6,
          word3Id: 2,
          createdAt,
        },
      },
      {
        key: 5,
        value: {
          relationId: 5,
          type: 'NamedAssociation',
          word1Id: 5,
          word2Id: 6,
          word3Id: 4,
          createdAt,
        },
      },
      { key: 6, value: { type: 'Tag', sentenceId: 9, wordId: 6, createdAt, relationId: 6 } },
      {
        key: 7,
        value: {
          type: 'NamedAssociation',
          word1Id: 6,
          word2Id: 5,
          word3Id: 2,
          createdAt,
          relationId: 7,
        },
      },
    ])
    expect(upgraded.stores.wordNodes).toContainEqual({
      key: 4,
      value: {
        nodeId: 4,
        parentNodeId: 3,
        value: '성',
        children: {},
        createdAt: { $date: exportedAt },
      },
    })
  })

  it('삭제 유형이 없으면 단어를 만들지 않는다', () => {
    const stores = createWordStores()
    const upgraded = upgradeBackup({
      dbName: 'noema',
      version: RETIRED_RELATION_REMOVAL_VERSION - 1,
      exportedAt,
      stores: { ...stores, relations: [] },
    })
    expect(upgraded.stores.wordNodes).toBe(stores.wordNodes)
  })
})
