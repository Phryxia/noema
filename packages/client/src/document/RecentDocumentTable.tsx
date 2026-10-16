import type { ReactElement } from 'react'
import { Link } from '@tanstack/react-router'
import { DocumentTitleLabel } from './DocumentTitleLabel/DocumentTitleLabel'
import { RecentTable } from '../recent/RecentListPage/RecentTable'
import type { EntryLinkProps } from '../recent/RecentListPage/RecentTable'
import type { RecentEntry } from '../recent/types'

interface RecentDocumentTableProps {
  entries: RecentEntry[]
  keyword?: string
}

export function RecentDocumentTable({
  entries,
  keyword,
}: RecentDocumentTableProps): ReactElement {
  return (
    <RecentTable entries={entries} hasSource keyword={keyword} EntryLink={DocumentEntryLink} />
  )
}

function DocumentEntryLink({ entry, children }: EntryLinkProps): ReactElement {
  return (
    <Link to="/document/$documentId" params={{ documentId: String(entry.id) }}>
      {entry.value ? children : <DocumentTitleLabel title={null} />}
    </Link>
  )
}
