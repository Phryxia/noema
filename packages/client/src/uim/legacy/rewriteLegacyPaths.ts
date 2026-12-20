import type { LegacyKind } from './types'

const LEGACY_PATH_PATTERN = /\/(sentence|document|relation)\/(\d+)(?![0-9A-Za-z])/g

export type FindMappedId = (kind: LegacyKind, legacyId: number) => string | undefined

export function rewriteLegacyPaths(text: string, findMappedId: FindMappedId): string {
  return text.replace(
    LEGACY_PATH_PATTERN,
    (match: string, kind: LegacyKind, digits: string) => {
      const id = findMappedId(kind, Number(digits))
      return id ? `/${kind}/${id}` : match
    },
  )
}
