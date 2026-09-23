import type { ReactElement } from 'react'
import { BiRelationEditor } from './BiRelationEditor'
import type { BiRelationSearchMatches } from './computeBiRelationSearchMatches'
import type { BiRelationEntry } from '../../biRelation/types'
import { PagedSection } from '../../shared/PagedSection'

interface BiRelationSearchResultsProps {
  query: string
  matches: BiRelationSearchMatches
  isPending: boolean
  error: Error | null
}

export function BiRelationSearchResults({
  query,
  matches,
  isPending,
  error,
}: BiRelationSearchResultsProps): ReactElement {
  const isSettled = !isPending && !error
  if (isSettled && !matches.exact.length && !matches.partial.length) {
    return <p>일치하는 내용이 없습니다.</p>
  }
  return (
    <>
      <PagedSection
        title="정확히 일치"
        state={{ entries: matches.exact, isPending, error }}
        isLoaderVisible
        resetKey={query}
        renderTable={renderEditors}
      />
      <PagedSection
        title="부분 일치"
        state={{ entries: matches.partial, isPending, error }}
        isLoaderVisible={false}
        resetKey={query}
        renderTable={renderEditors}
      />
    </>
  )
}

export function renderEditors(pageEntries: BiRelationEntry[]): ReactElement[] {
  return pageEntries.map((entry) => (
    <BiRelationEditor key={entry.biRelationId} initial={entry} />
  ))
}
