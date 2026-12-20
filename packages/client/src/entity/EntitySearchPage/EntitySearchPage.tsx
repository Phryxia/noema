import type { ReactElement } from 'react'
import { getRouteApi } from '@tanstack/react-router'
import { EntityResultTable } from '../EntitySearch/EntityResultTable'
import { EntitySearch } from '../EntitySearch/EntitySearch'

const routeApi = getRouteApi('/entity/')

export function EntitySearchPage(): ReactElement {
  const { q } = routeApi.useSearch()
  const navigate = routeApi.useNavigate()
  const keyword = typeof q === 'string' ? q : ''

  function search(nextKeyword: string): void {
    navigate({ search: (previous) => ({ ...previous, q: nextKeyword }) })
  }

  return (
    <article>
      <h2>객체</h2>
      <EntitySearch
        key={keyword}
        keyword={keyword}
        onSearch={search}
        renderTable={(pageEntries) => (
          <EntityResultTable entries={pageEntries} keyword={keyword} />
        )}
      />
    </article>
  )
}
