import type { BiRelationEntry } from '../../biRelation/types'

export interface BiRelationSearchMatches {
  exact: BiRelationEntry[]
  partial: BiRelationEntry[]
}

type BiRelationSearchField = 'word' | 'inverseWord'

interface SearchTarget {
  field: BiRelationSearchField
  value: string
}

interface EntryMatch {
  entry: BiRelationEntry
  target: SearchTarget
}

const FieldOrder: BiRelationSearchField[] = ['word', 'inverseWord']

export function computeBiRelationSearchMatches(
  entries: BiRelationEntry[],
  query: string,
): BiRelationSearchMatches {
  if (!query) {
    return { exact: [], partial: [] }
  }
  const exact: EntryMatch[] = []
  const partial: EntryMatch[] = []
  for (const entry of entries) {
    const targets = collectTargets(entry)
    const exactTarget = selectBestTarget(
      targets.filter((target) => target.value === query),
      compareRank,
    )
    if (exactTarget) {
      exact.push({ entry, target: exactTarget })
      continue
    }
    const partialTarget = selectBestTarget(
      targets.filter((target) => target.value.includes(query)),
      comparePartialTargets,
    )
    if (partialTarget) {
      partial.push({ entry, target: partialTarget })
    }
  }
  exact.sort((a, b) => compareRank(a.target, b.target) || compareRecency(a.entry, b.entry))
  partial.sort(
    (a, b) => comparePartialTargets(a.target, b.target) || compareRecency(a.entry, b.entry),
  )
  return {
    exact: exact.map((match) => match.entry),
    partial: partial.map((match) => match.entry),
  }
}

function collectTargets(entry: BiRelationEntry): SearchTarget[] {
  return FieldOrder.map((field) => ({ field, value: entry[field] })).filter(
    (target) => !!target.value,
  )
}

function selectBestTarget(
  targets: SearchTarget[],
  compare: (a: SearchTarget, b: SearchTarget) => number,
): SearchTarget | null {
  if (!targets.length) {
    return null
  }
  return targets.reduce((best, target) => (compare(target, best) < 0 ? target : best))
}

function compareRank(a: SearchTarget, b: SearchTarget): number {
  return FieldOrder.indexOf(a.field) - FieldOrder.indexOf(b.field)
}

function comparePartialTargets(a: SearchTarget, b: SearchTarget): number {
  if (a.value.length !== b.value.length) {
    return a.value.length - b.value.length
  }
  if (a.value !== b.value) {
    return a.value < b.value ? -1 : 1
  }
  return compareRank(a, b)
}

function compareRecency(a: BiRelationEntry, b: BiRelationEntry): number {
  return b.createdAt.getTime() - a.createdAt.getTime() || b.biRelationId - a.biRelationId
}
