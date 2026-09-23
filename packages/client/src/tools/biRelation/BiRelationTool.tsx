import type { ReactElement } from 'react'
import { useMemo } from 'react'
import { getRouteApi } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { BiRelationEditor } from './BiRelationEditor'
import { BiRelationSearchResults, renderEditors } from './BiRelationSearchResults'
import { computeBiRelationSearchMatches } from './computeBiRelationSearchMatches'
import { hydrateBiRelations } from './hydrateBiRelations'
import { getBiRelations } from '../../biRelation/biRelation.service'
import { BI_RELATION_QUERY_KEY } from '../../biRelation/consts'
import type { BiRelationEntry } from '../../biRelation/types'
import { QnaSearchForm } from '../../qna/search/QnaSearchForm'
import { PagedSection } from '../../shared/PagedSection'

const routeApi = getRouteApi('/tools')

const EmptyEntries: BiRelationEntry[] = []

export function BiRelationTool(): ReactElement {
  const { q } = routeApi.useSearch()
  const navigate = routeApi.useNavigate()
  const query = typeof q === 'string' ? q : ''
  const { data, isPending, error } = useQuery({
    queryKey: [BI_RELATION_QUERY_KEY, 'list'],
    queryFn: async () => hydrateBiRelations(await getBiRelations()),
    retry: false,
  })
  const entries = data ?? EmptyEntries
  const matches = useMemo(
    () => computeBiRelationSearchMatches(entries, query),
    [entries, query],
  )

  function search(nextQuery: string): void {
    navigate({ search: (previous) => ({ ...previous, q: nextQuery }) })
  }

  function cancel(): void {
    navigate({ search: (previous) => ({ ...previous, q: undefined }) })
  }

  return (
    <section>
      <h3>쌍방관계</h3>
      <p>
        관계 짓기의 관계 단어와 그 역관계를 짝지어 두면, 관계를 지을 때 반대 방향도 함께
        만듭니다. 관계와 역관계가 다르면 뒤집은 쌍도 함께 만듭니다.
      </p>
      <BiRelationEditor />
      <QnaSearchForm query={query} onSearch={search} onCancel={cancel} />
      {!!query && (
        <BiRelationSearchResults
          query={query}
          matches={matches}
          isPending={isPending}
          error={error}
        />
      )}
      <div hidden={!!query}>
        <PagedSection
          title="목록"
          state={{ entries, isPending, error }}
          isLoaderVisible
          emptyMessage="쌍방관계가 없습니다."
          renderTable={renderEditors}
        />
      </div>
    </section>
  )
}
