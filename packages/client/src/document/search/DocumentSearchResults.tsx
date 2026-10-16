import type { ReactElement } from 'react'
import { useDocumentSearch } from './useDocumentSearch'
import type { RecentRange } from '../../recent/types'
import { createRangeKey } from '../../recent/utils'
import { PagedSection } from '../../shared/PagedSection'
import { RecentDocumentTable } from '../RecentDocumentTable'

interface DocumentSearchResultsProps {
  query: string
  range: RecentRange
}

export function DocumentSearchResults({
  query,
  range,
}: DocumentSearchResultsProps): ReactElement | null {
  const state = useDocumentSearch(query, range)

  return (
    <PagedSection
      state={state}
      isLoaderVisible
      emptyMessage="일치하는 내용이 없습니다."
      resetKey={`${query}|${createRangeKey(range)}`}
      renderTable={(pageEntries) => (
        <RecentDocumentTable entries={pageEntries} keyword={query} />
      )}
    />
  )
}
