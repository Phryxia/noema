import { useQuery } from '@tanstack/react-query'
import { getInverseWordsByValue } from './biRelation.service'
import { BI_RELATION_QUERY_KEY } from './consts'
import { useThrottledValue } from '../utils/useThrottledValue'

const EmptyInverseWords: string[] = []

export function useInverseWords(word: string, isEnabled: boolean): string[] {
  const throttledWord = useThrottledValue(word, 250)
  const { data } = useQuery({
    queryKey: [BI_RELATION_QUERY_KEY, 'inverse', throttledWord],
    queryFn: () => getInverseWordsByValue(throttledWord),
    enabled: isEnabled && !!throttledWord,
    retry: false,
  })
  if (!isEnabled || throttledWord !== word) {
    return EmptyInverseWords
  }
  return data ?? EmptyInverseWords
}
