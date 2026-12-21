import {
  DOCUMENTS_STORE,
  RELATIONS_STORE,
  SENTENCES_STORE,
  WORD_NODES_STORE,
} from '../db/consts'
import type {
  LegacyRecords,
  LegacyRelation,
  LegacyText,
  LegacyTextRecord,
  LegacyTrieNode,
} from '../uim/legacy/types'
import { decodeValue } from './serialize'
import type { BackupEntry } from './types'

export function readBackupLegacyRecords(stores: Record<string, BackupEntry[]>): LegacyRecords {
  return {
    trieNodes: readValues<LegacyTrieNode>(stores[WORD_NODES_STORE]),
    sentences: readTexts(stores[SENTENCES_STORE]),
    documents: readTexts(stores[DOCUMENTS_STORE]),
    relations: readValues<LegacyRelation>(stores[RELATIONS_STORE]),
  }
}

function readValues<TValue>(entries: BackupEntry[] = []): TValue[] {
  return entries.map((entry) => decodeValue(entry.value) as TValue)
}

function readTexts(entries: BackupEntry[] = []): LegacyTextRecord[] {
  return entries.map((entry) => ({
    legacyId: Number(decodeValue(entry.key)),
    text: decodeValue(entry.value) as LegacyText,
  }))
}
