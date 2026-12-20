import type { ColumnPair } from './computeMappingTuples'
import { computeMappingTuples } from './computeMappingTuples'
import type { ResolvedWord } from '../../qna/types'
import { resolveWordSet } from '../../relation/batch/resolveWords'
import { submitNamedAssociationChunks } from '../../relation/batch/submitNamedAssociations'

export interface I18nMappingResult {
  newWords: string[]
  relationCount: number
}

export async function submitI18nMapping(
  matrix: string[][],
  columnPairs?: ColumnPair[] | null,
): Promise<I18nMappingResult> {
  const { wordByValue, newWords } = await resolveWordSet(matrix.flat().filter(Boolean))
  const tuples = computeMappingTuples(matrix, columnPairs).map((tuple) =>
    tuple.flatMap((value): ResolvedWord[] => {
      const word = wordByValue.get(value)
      return word ? [word] : []
    }),
  )
  const entries = await submitNamedAssociationChunks(tuples)
  const relationCount = entries.filter((entry) => entry.outcome.kind === 'success').length
  return { newWords, relationCount }
}
