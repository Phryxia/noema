import type { ReactElement } from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { ENTITY_QUERY_KEY } from '../entity/consts'
import { EntityEditor } from '../entity/EntityEditor/EntityEditor'
import { EntityStructure } from '../entity/EntityStructure/EntityStructure'
import { getEntity } from '../uim/universal.service'

export const Route = createFileRoute('/entity/$id')({
  component: EntityPage,
})

function EntityPage(): ReactElement {
  const { id } = Route.useParams()
  const navigate = useNavigate()
  const { data: entity, isPending } = useQuery({
    queryKey: [ENTITY_QUERY_KEY, id],
    queryFn: () => getEntity(id),
  })

  if (isPending) {
    return <article aria-busy="true" />
  }
  if (!entity) {
    return <article>존재하지 않는 엔티티: {id}</article>
  }
  return (
    <article>
      <h2>엔티티</h2>
      <EntityStructure entity={entity} />
      <EntityEditor
        key={`${entity.id}-${JSON.stringify(entity.props)}`}
        entity={entity}
        onDeleted={() => navigate({ to: '/' })}
      />
    </article>
  )
}
