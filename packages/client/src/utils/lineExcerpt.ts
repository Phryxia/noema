export const ELLIPSIS = '…'

const LINE_BREAK = /[\r\n]/

export interface LineExcerpt {
  text: string
  isTruncated: boolean
}

export function takeLineTail(text: string, length: number): string {
  const tail = excerptLineTail(text, length)
  if (!tail.isTruncated) {
    return tail.text
  }
  return `${ELLIPSIS}${tail.text}`
}

export function takeLineHead(text: string, length: number): string {
  const head = excerptLineHead(text, length)
  if (!head.isTruncated) {
    return head.text
  }
  return `${head.text}${ELLIPSIS}`
}

export function excerptLineTail(text: string, length: number): LineExcerpt {
  const characters = Array.from(text.split(LINE_BREAK).at(-1) ?? '')
  if (characters.length <= length) {
    return { text: characters.join(''), isTruncated: false }
  }
  return { text: characters.slice(-length).join(''), isTruncated: true }
}

export function excerptLineHead(text: string, length: number): LineExcerpt {
  const characters = Array.from(text.split(LINE_BREAK)[0] ?? '')
  if (characters.length <= length) {
    return { text: characters.join(''), isTruncated: false }
  }
  return { text: characters.slice(0, length).join(''), isTruncated: true }
}
