const SNIPPET_BEFORE_LENGTH = 8
const SNIPPET_AFTER_LENGTH = 12
const ELLIPSIS = '…'
const LINE_BREAK = /[\r\n]/

export function createContentSnippet(text: string, keyword: string): string | null {
  const index = text.indexOf(keyword)
  if (!keyword || index < 0) {
    return null
  }
  const before = takeLineTail(text.slice(0, index), SNIPPET_BEFORE_LENGTH)
  const after = takeLineHead(text.slice(index + keyword.length), SNIPPET_AFTER_LENGTH)
  return `${before}${keyword}${after}`
}

function takeLineTail(text: string, length: number): string {
  const characters = Array.from(text.split(LINE_BREAK).at(-1) ?? '')
  if (characters.length <= length) {
    return characters.join('')
  }
  return `${ELLIPSIS}${characters.slice(-length).join('')}`
}

function takeLineHead(text: string, length: number): string {
  const characters = Array.from(text.split(LINE_BREAK)[0] ?? '')
  if (characters.length <= length) {
    return characters.join('')
  }
  return `${characters.slice(0, length).join('')}${ELLIPSIS}`
}
