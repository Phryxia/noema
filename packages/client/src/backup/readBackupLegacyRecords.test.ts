import { describe, expect, it } from 'vitest'
import { readBackupLegacyRecords } from './readBackupLegacyRecords'

const createdAt = { $date: '2026-07-22T00:00:00.000Z' }

describe('readBackupLegacyRecords', () => {
  it('백업 항목의 날짜를 Date로 되돌리고 문장과 문서의 옛 번호를 키에서 읽는다', () => {
    const records = readBackupLegacyRecords({
      wordNodes: [{ key: 1, value: { nodeId: 1, value: '가', createdAt } }],
      sentences: [{ key: 7, value: { sentenceId: 7, value: '문장', createdAt } }],
      relations: [{ key: 2, value: { relationId: 2, type: 'WordExplain', createdAt } }],
    })
    expect(records.trieNodes[0].createdAt).toEqual(new Date(createdAt.$date))
    expect(records.sentences).toEqual([
      {
        legacyId: 7,
        text: { sentenceId: 7, value: '문장', createdAt: new Date(createdAt.$date) },
      },
    ])
    expect(records.documents).toEqual([])
    expect(records.relations[0].relationId).toBe(2)
  })
})
