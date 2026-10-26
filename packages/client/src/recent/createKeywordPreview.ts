import { createPreview } from './utils'
import { ELLIPSIS, excerptLineTail, takeLineHead } from '../utils/lineExcerpt'

const PREVIEW_BEFORE_LENGTH = 8

export function createKeywordPreview(
  value: string,
  keyword: string | undefined,
  length: number,
): string {
  const index = keyword ? value.indexOf(keyword) : -1
  if (!keyword || index < 0) {
    return createPreview(value, length)
  }
  const before = excerptLineTail(value.slice(0, index), PREVIEW_BEFORE_LENGTH)
  const afterLength = Math.max(
    0,
    length - countCharacters(before.text) - countCharacters(keyword),
  )
  const after = takeLineHead(value.slice(index + keyword.length), afterLength)
  const leading = before.isTruncated ? ELLIPSIS : ''
  return `${leading}${before.text}${keyword}${after}`
}

function countCharacters(text: string): number {
  return Array.from(text).length
}
