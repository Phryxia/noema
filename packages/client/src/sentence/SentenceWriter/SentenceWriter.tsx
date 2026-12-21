import type { FormEvent, ReactElement } from 'react'
import { useCallback } from 'react'
import { checkIsBodyChanged } from '../../writer/checkIsBodyChanged'
import { useWriterForm } from '../../writer/useWriterForm'
import { WriterActions } from '../../writer/WriterActions/WriterActions'
import { SourceField } from '../../writer/SourceField/SourceField'
import { confirmRelationImpact } from '../../relation/confirmRelationImpact'
import { invalidateRelationQueries } from '../../relation/utils'
import { createInitialTagValues } from '../../tag/createInitialTagValues'
import { TagEditor } from '../../tag/TagEditor/TagEditor'
import type { TagEntry, TagResult } from '../../tag/types'
import { useTagResults } from '../../tag/useTagResults'
import { SentenceField } from '../SentenceField/SentenceField'
import { deleteSentence } from '../sentence.service'
import type { Sentence } from '../types'
import { submitSentence } from './submitSentence'
import type { SentenceDraft } from './submitSentence'

interface SentenceWriterProps {
  isEditable: boolean
  sentence?: Sentence
  tags?: TagEntry[]
  onDelete?: () => void
}

export function SentenceWriter({
  isEditable,
  sentence,
  tags = [],
  onDelete,
}: SentenceWriterProps): ReactElement {
  const initialTags = createInitialTagValues(tags)
  const { showResults, dialog } = useTagResults()
  const { draft, setDraft, resetKey, canSave, isSaving, isDeleting, save, remove } =
    useWriterForm<SentenceDraft, TagResult[]>({
      isEditable,
      isEditing: !!sentence,
      initialDraft: {
        value: sentence?.value ?? '',
        source: sentence?.source ?? '',
        tags: initialTags,
      },
      confirmSave: sentence
        ? (next): Promise<boolean> => confirmIfBodyChanged(next, sentence)
        : undefined,
      saveDraft: (next): Promise<TagResult[]> => submitSentence(sentence, tags, next),
      saveSuccessMessage: '문장을 저장했습니다',
      deleteItem: sentence
        ? (): Promise<void> => deleteSentence(sentence.sentenceId)
        : undefined,
      deleteSuccessMessage: '문장을 삭제했습니다',
      invalidateQueries: invalidateRelationQueries,
      changedConcern: 'sentence',
      onSaved: showResults,
      onDeleted: onDelete,
    })
  const handleTagsChange = useCallback(
    (nextTags: string[]) => setDraft((current) => ({ ...current, tags: nextTags })),
    [setDraft],
  )

  function handleSubmit(event: FormEvent): void {
    event.preventDefault()
    save()
  }

  return (
    <form onSubmit={handleSubmit}>
      <SourceField
        value={draft.source}
        isEditable={isEditable}
        onChange={(source) => setDraft({ ...draft, source })}
      />
      <SentenceField
        value={draft.value}
        isEditable={isEditable}
        onChange={(value) => setDraft({ ...draft, value })}
        onSubmit={save}
      />
      <TagEditor
        key={resetKey}
        initialValues={initialTags}
        isEditable={isEditable}
        onChange={handleTagsChange}
      />
      {isEditable && (
        <WriterActions
          isEditing={!!sentence}
          canSave={canSave}
          isSaving={isSaving}
          isDeleting={isDeleting}
          onDelete={remove}
        />
      )}
      {dialog}
    </form>
  )
}

async function confirmIfBodyChanged(
  draft: SentenceDraft,
  sentence: Sentence,
): Promise<boolean> {
  if (!checkIsBodyChanged(draft, sentence)) {
    return true
  }
  return confirmRelationImpact({ type: 'sentence', id: sentence.sentenceId })
}
