import type { ReactElement } from 'react'
import { Link } from '@tanstack/react-router'
import { DocumentTitleLabel } from './DocumentTitleLabel/DocumentTitleLabel'
import { ContentSnippet } from './search/ContentSnippet'
import type { DocumentSearchEntry } from './search/types'
import { RecentTable } from '../recent/RecentListPage/RecentTable'
import type { EntryLinkProps } from '../recent/RecentListPage/RecentTable'

interface RecentDocumentTableProps {
  entries: DocumentSearchEntry[]
  keyword?: string
}

export function RecentDocumentTable({
  entries,
  keyword,
}: RecentDocumentTableProps): ReactElement {
  return (
    <RecentTable
      entries={entries}
      hasSource
      keyword={keyword}
      EntryLink={DocumentEntryLink}
      renderTrailing={(entry) => renderSnippet(entry, keyword)}
    />
  )
}

function renderSnippet(entry: DocumentSearchEntry, keyword?: string): ReactElement | null {
  if (!entry.snippet) {
    return null
  }
  return <ContentSnippet snippet={entry.snippet} keyword={keyword} />
}

function DocumentEntryLink({ entry, children }: EntryLinkProps): ReactElement {
  return (
    <Link to="/document/$documentId" params={{ documentId: String(entry.id) }}>
      {entry.value ? children : <DocumentTitleLabel title={null} />}
    </Link>
  )
}
