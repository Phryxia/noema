import { takeLineHead, takeLineTail } from '../../utils/lineExcerpt'

const SNIPPET_BEFORE_LENGTH = 8
const SNIPPET_AFTER_LENGTH = 12

export function createContentSnippet(text: string, keyword: string): string | null {
  const index = text.indexOf(keyword)
  if (!keyword || index < 0) {
    return null
  }
  const before = takeLineTail(text.slice(0, index), SNIPPET_BEFORE_LENGTH)
  const after = takeLineHead(text.slice(index + keyword.length), SNIPPET_AFTER_LENGTH)
  return `${before}${keyword}${after}`
}
