import { createPathPattern } from './rewriteLegacyPaths'
import type { CheckIsOwnAddress } from './rewriteLegacyPaths'

const WordPathPattern = createPathPattern('word\\/([^\\s()\\[\\]<>"\'`?#/]+)')
const TRAILING_MARK_PATTERN = /[.,;:!*|~]+$/

export type FindWordId = (value: string) => string | undefined

interface WordCandidate {
  value: string
  rest: string
}

export function listWordPathValues(text: string): string[] {
  return Array.from(text.matchAll(WordPathPattern)).flatMap((match) =>
    listCandidates(match[3]).map((candidate) => candidate.value),
  )
}

export function rewriteWordPaths(
  text: string,
  findWordId: FindWordId,
  checkIsOwnAddress: CheckIsOwnAddress,
): string {
  return text.replace(
    WordPathPattern,
    (match: string, boundary: string, address: string | undefined, segment: string) => {
      if (address && !checkIsOwnAddress(address)) {
        return match
      }
      for (const { value, rest } of listCandidates(segment)) {
        const id = findWordId(value)
        if (id) {
          return `${boundary}${address ?? ''}/word/${id}${rest}`
        }
      }
      return match
    },
  )
}

function listCandidates(segment: string): WordCandidate[] {
  const full = { value: decodeSegment(segment), rest: '' }
  const trimmed = segment.replace(TRAILING_MARK_PATTERN, '')
  if (!trimmed || trimmed === segment) {
    return [full]
  }
  return [full, { value: decodeSegment(trimmed), rest: segment.slice(trimmed.length) }]
}

function decodeSegment(segment: string): string {
  try {
    return decodeURIComponent(segment)
  } catch {
    return segment
  }
}
