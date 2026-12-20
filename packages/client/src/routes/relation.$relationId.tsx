import type { ReactElement } from 'react'
import { createFileRoute, redirect, useNavigate } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { D2sRelationPage } from '../d2s/D2sRelationPage/D2sRelationPage'
import { RELATION_QUERY_KEY } from '../relation/consts'
import { deleteRelation } from '../relation/deleteRelation'
import { listRelationEntityFields } from '../relation/listRelationEntityFields'
import { loadRelationSnapshot } from '../relation/loadRelationSnapshot'
import type { WordRelationSnapshot } from '../relation/loadRelationSnapshot'
import { RelationPage } from '../relation/RelationPage/RelationPage'
import { updateRelation } from '../relation/updateRelation'
import { useRelationEditor } from '../relation/useRelationEditor'
import { S2wRelationPage } from '../s2w/S2wRelationPage/S2wRelationPage'
import { TagRelationPage } from '../tag/TagRelationPage/TagRelationPage'
import { findLegacyRedirectId } from '../uim/legacy/findLegacyRedirectId'

export const Route = createFileRoute('/relation/$relationId')({
  beforeLoad: async ({ params }) => {
    const relationId = await findLegacyRedirectId('relation', params.relationId)
    if (relationId) {
      throw redirect({ to: '/relation/$relationId', params: { relationId }, replace: true })
    }
  },
  component: RelationDetailPage,
})

function RelationDetailPage(): ReactElement {
  const { relationId } = Route.useParams()
  const { data: snapshot, isPending } = useQuery({
    queryKey: [RELATION_QUERY_KEY, relationId],
    queryFn: () => loadRelationSnapshot(relationId),
  })

  if (isPending) {
    return <article aria-busy="true" />
  }
  if (!snapshot) {
    return <article>존재하지 않는 관계: {relationId}</article>
  }
  if (snapshot.kind === 'd2s') {
    return <D2sRelationPage key={relationId} snapshot={snapshot} />
  }
  if (snapshot.kind === 's2w') {
    return <S2wRelationPage key={relationId} snapshot={snapshot} />
  }
  if (snapshot.kind === 'tag') {
    return <TagRelationPage key={relationId} snapshot={snapshot} />
  }
  return <RelationEditor key={relationId} snapshot={snapshot} />
}

interface RelationEditorProps {
  snapshot: WordRelationSnapshot
}

function RelationEditor({ snapshot }: RelationEditorProps): ReactElement {
  const { relation, words, answer, comment } = snapshot
  const navigate = useNavigate()

  const editor = useRelationEditor({
    getInitial: () => ({ type: relation.type, words, answer, comment }),
    isTypeEditable: false,
    isResetOnSave: false,
    persist: (values) => updateRelation({ relation, ...values }),
    remove: () => deleteRelation(relation.relationId),
    onRemoved: () => navigate({ to: '/relations', search: true }),
  })

  return (
    <RelationPage
      title="관계"
      editor={editor}
      meta={[
        ...listRelationEntityFields(relation),
        { label: 'createdAt', value: relation.createdAt },
        { label: 'modifiedAt', value: relation.modifiedAt },
      ]}
    />
  )
}
