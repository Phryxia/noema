import type { TextNodeKind, TextNodeSpec } from './types'

export const TextNodeSpecs: Record<TextNodeKind, TextNodeSpec> = {
  sentence: {
    flagKey: 'isSentence',
    createdAtKey: 'sentenceCreatedAt',
    emptyMessage: '빈 문자열은 문장이 될 수 없다',
  },
  document: {
    flagKey: 'isDocument',
    createdAtKey: 'documentCreatedAt',
    emptyMessage: '빈 문자열은 문서가 될 수 없다',
  },
}
