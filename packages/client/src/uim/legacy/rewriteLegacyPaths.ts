import type { LegacyKind } from './types'

const BOUNDARY_SOURCE = '(^|[^A-Za-z0-9._~%/-])'
const ADDRESS_SOURCE = '(https?:\\/\\/[^\\s()\\[\\]<>"\'`]*?)?'
const LegacyPathPattern = createPathPattern(
  '(sentence|document|relation)\\/(\\d+)(?![0-9A-Za-z])',
)

export type FindMappedId = (kind: LegacyKind, legacyId: number) => string | undefined
export type CheckIsOwnAddress = (address: string) => boolean

export function createPathPattern(tailSource: string): RegExp {
  return new RegExp(`${BOUNDARY_SOURCE}${ADDRESS_SOURCE}\\/${tailSource}`, 'g')
}

export function rewriteLegacyPaths(
  text: string,
  findMappedId: FindMappedId,
  checkIsOwnAddress: CheckIsOwnAddress,
): string {
  return text.replace(
    LegacyPathPattern,
    (
      match: string,
      boundary: string,
      address: string | undefined,
      kind: LegacyKind,
      digits: string,
    ) => {
      if (address && !checkIsOwnAddress(address)) {
        return match
      }
      const id = findMappedId(kind, Number(digits))
      return id ? `${boundary}${address ?? ''}/${kind}/${id}` : match
    },
  )
}
