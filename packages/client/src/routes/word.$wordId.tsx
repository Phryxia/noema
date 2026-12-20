import type { ReactElement } from 'react'
import { createFileRoute, redirect, useNavigate } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { WORD_NODE_QUERY_KEY } from '../word/consts'
import { findWordRedirectId, getWordNode } from '../word/word.service'
import { WordEditor } from '../word/WordEditor/WordEditor'
import { WordRelations } from '../word/WordRelations/WordRelations'
import { MetaFields } from '../meta/MetaFields/MetaFields'
import { WordSentences } from '../s2w/WordSentences/WordSentences'
import { WordTags } from '../tag/WordTags/WordTags'

export const Route = createFileRoute('/word/$wordId')({
  beforeLoad: async ({ params }) => {
    const wordId = await findWordRedirectId(params.wordId)
    if (wordId) {
      throw redirect({ to: '/word/$wordId', params: { wordId }, replace: true })
    }
  },
  component: WordPage,
})

function WordPage(): ReactElement {
  const { wordId } = Route.useParams()
  const navigate = useNavigate()
  const { data: node, isPending } = useQuery({
    queryKey: [WORD_NODE_QUERY_KEY, wordId],
    queryFn: () => getWordNode(wordId),
  })

  if (isPending) {
    return <article aria-busy="true" />
  }
  if (!node) {
    return <article>존재하지 않는 단어: {wordId}</article>
  }
  return (
    <article>
      <h2>{node.value}</h2>
      <MetaFields
        fields={[
          { label: 'nodeId', value: node.nodeId, isEntityId: true },
          { label: 'trieNodeId', value: node.trieNodeId ?? undefined, isEntityId: true },
          { label: 'createdAt', value: node.createdAt },
          { label: 'modifiedAt', value: node.modifiedAt },
        ]}
      />
      <WordEditor
        key={node.nodeId}
        node={node}
        onMoved={(nodeId) =>
          navigate({ to: '/word/$wordId', params: { wordId: nodeId }, replace: true })
        }
        onDeleted={() => navigate({ to: '/' })}
      />
      <WordRelations key={node.value} wordId={node.nodeId} word={node.value} />
      <WordSentences key={`sentences-${node.nodeId}`} wordId={node.nodeId} />
      <WordTags key={`tags-${node.nodeId}`} wordId={node.nodeId} />
    </article>
  )
}
