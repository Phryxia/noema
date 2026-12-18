import type { StoredBiRelation, StoredRelation } from './types'

export function checkIsStoredRelation(value: unknown): value is StoredRelation {
  return (
    typeof value === 'object' &&
    value !== null &&
    'relationId' in value &&
    typeof value.relationId === 'number' &&
    'type' in value &&
    typeof value.type === 'string'
  )
}

export function checkIsStoredBiRelation(value: unknown): value is StoredBiRelation {
  return (
    typeof value === 'object' &&
    value !== null &&
    'wordId' in value &&
    typeof value.wordId === 'number' &&
    'inverseWordId' in value &&
    typeof value.inverseWordId === 'number'
  )
}

export function readNumbers(value: unknown): number[] {
  if (!Array.isArray(value)) {
    return []
  }
  return value.filter((item): item is number => typeof item === 'number')
}

export function readSentenceId(value: unknown): number | null {
  if (typeof value !== 'object' || value === null) {
    return null
  }
  if (!('type' in value) || value.type !== 'sentence') {
    return null
  }
  if (!('id' in value) || typeof value.id !== 'number') {
    return null
  }
  return value.id
}

export function createTagKey(sentenceId: number, wordId: number): string {
  return `${sentenceId}:${wordId}`
}

export function createTripleKey(word1Id: number, word2Id: number, word3Id: number): string {
  return `${word1Id}:${word2Id}:${word3Id}`
}
