import type { ReactElement } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { UNIVERSAL_SENTENCE_CREATED_AT_INDEX } from '../db/consts'
import { RECENT_SENTENCE_PAGES_QUERY_KEY, VALUE_PREVIEW_LENGTH } from '../recent/consts'
import { createKeywordPreview } from '../recent/createKeywordPreview'
import { createValueFilter } from '../recent/createValueFilter'
import { parseKeywordParams, parseRangePageParams } from '../recent/parseRangePageParams'
import type { KeywordParams, RangePageParams } from '../recent/parseRangePageParams'
import { createRecentEntryReader } from '../recent/recent.service'
import { RecentListPage } from '../recent/RecentListPage/RecentListPage'
import type { ListTableProps } from '../recent/RecentListPage/RecentListSection'
import { RecentTable } from '../recent/RecentListPage/RecentTable'
import type { EntryLinkProps } from '../recent/RecentListPage/RecentTable'
import type { RecentEntry, RecentSource } from '../recent/types'

const SentenceSource: RecentSource = {
  indexName: UNIVERSAL_SENTENCE_CREATED_AT_INDEX,
  toEntry: createRecentEntryReader('sentenceCreatedAt'),
}

export const Route = createFileRoute('/recent/sentences')({
  validateSearch: parseSentenceListParams,
  component: RecentSentencesPage,
})

function parseSentenceListParams(
  search: Record<string, unknown>,
): RangePageParams & KeywordParams {
  return { ...parseRangePageParams(search), ...parseKeywordParams(search) }
}

function RecentSentencesPage(): ReactElement {
  return (
    <RecentListPage
      title="최근에 추가된 문장"
      source={SentenceSource}
      queryKeyPrefix={RECENT_SENTENCE_PAGES_QUERY_KEY}
      Table={SentenceTable}
      createKeywordFilter={createValueFilter}
    />
  )
}

function SentenceTable({ entries, keyword }: ListTableProps<RecentEntry>): ReactElement {
  return (
    <RecentTable
      entries={entries}
      hasSource
      keyword={keyword}
      EntryLink={SentenceEntryLink}
      createValuePreview={createSentencePreview}
    />
  )
}

function createSentencePreview(value: string, keyword?: string): string {
  return createKeywordPreview(value, keyword, VALUE_PREVIEW_LENGTH)
}

function SentenceEntryLink({ entry, children }: EntryLinkProps): ReactElement {
  return (
    <Link to="/sentence/$sentenceId" params={{ sentenceId: String(entry.id) }}>
      {children}
    </Link>
  )
}
