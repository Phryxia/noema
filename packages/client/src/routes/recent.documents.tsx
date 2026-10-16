import type { ReactElement } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { RecentDocumentSource } from '../document/RecentDocumentSource'
import { RecentDocumentTable } from '../document/RecentDocumentTable'
import { DocumentSearchResults } from '../document/search/DocumentSearchResults'
import { RECENT_DOCUMENT_PAGES_QUERY_KEY } from '../recent/consts'
import { parseKeywordParams, parseRangePageParams } from '../recent/parseRangePageParams'
import type { KeywordParams, RangePageParams } from '../recent/parseRangePageParams'
import { RecentListPage } from '../recent/RecentListPage/RecentListPage'

export const Route = createFileRoute('/recent/documents')({
  validateSearch: parseDocumentListParams,
  component: RecentDocumentsPage,
})

function parseDocumentListParams(
  search: Record<string, unknown>,
): RangePageParams & KeywordParams {
  return { ...parseRangePageParams(search), ...parseKeywordParams(search) }
}

function RecentDocumentsPage(): ReactElement {
  return (
    <RecentListPage
      title="최근에 추가된 문서"
      source={RecentDocumentSource}
      queryKeyPrefix={RECENT_DOCUMENT_PAGES_QUERY_KEY}
      Table={RecentDocumentTable}
      renderKeywordResults={(keyword, range) => (
        <DocumentSearchResults query={keyword} range={range} />
      )}
    />
  )
}
