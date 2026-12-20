import { createFileRoute } from '@tanstack/react-router'
import { EntitySearchPage } from '../entity/EntitySearchPage/EntitySearchPage'

interface EntitySearchParams {
  q?: string
}

export const Route = createFileRoute('/entity/')({
  component: EntitySearchPage,
  validateSearch: (search: Record<string, unknown>): EntitySearchParams => {
    const params: EntitySearchParams = {}
    if (typeof search.q === 'string' && search.q) {
      params.q = search.q
    }
    return params
  },
})
