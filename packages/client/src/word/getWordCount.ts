import { getUniversalWordCount } from '../uim/word/universalWord.service'

export function getWordCount(): Promise<number> {
  return getUniversalWordCount()
}
