import type { FormEvent, ReactElement } from 'react'
import { RelationActions } from '../RelationActions/RelationActions'
import { SubjectWordFields } from '../SubjectWordFields/SubjectWordFields'
import { QuestionSpecs } from '../questionSpecs'
import type { RelationEditor } from '../useRelationEditor'
import { BatchWordFields } from '../batch/BatchWordFields'
import type { BatchRelationEditor } from '../batch/useBatchRelationEditor'
import { AnswerSection } from '../../explore/AnswerSection/AnswerSection'
import { TextWriterField } from '../../explore/TextWriterField/TextWriterField'
import { getQuestionPrompt } from '../../explore/getQuestionPrompt'
import { TextWriterModes } from '../../writer/consts'

interface RelationFormProps {
  editor: RelationEditor
  batch?: BatchRelationEditor
  hasRandomPick?: boolean
}

export function RelationForm({
  editor,
  batch,
  hasRandomPick,
}: RelationFormProps): ReactElement {
  const { type, draft, words, answer, comment, isDeleting, remove } = editor
  const activeBatch = batch?.isActive ? batch : null
  const { isSubmitting, isSubmittable, save } = activeBatch ?? editor

  function handleSubmit(event: FormEvent): void {
    event.preventDefault()
    save()
  }

  const { subject, answer: answerSpec } = QuestionSpecs[type]

  function renderQuestion(): ReactElement {
    if (activeBatch) {
      return (
        <BatchWordFields
          texts={activeBatch.texts}
          onChange={activeBatch.setText}
          onSubmit={activeBatch.save}
        />
      )
    }
    return (
      <>
        <SubjectWordFields
          words={words}
          requiredCount={subject.count}
          layout={subject.layout}
          hasRandomPick={hasRandomPick}
          onChange={editor.setWords}
        />
        {answerSpec.kind === 'text' && (
          <AnswerSection answer={answer} onChange={editor.setAnswer} />
        )}
      </>
    )
  }

  return (
    <form ref={editor.formRef} onSubmit={handleSubmit}>
      <p>{getQuestionPrompt(draft.question)}</p>
      {renderQuestion()}
      {!activeBatch && (
        <>
          <h6>참고사항</h6>
          <TextWriterField
            name="commentMode"
            modes={TextWriterModes}
            mode={comment.mode}
            value={comment.text}
            placeholder="(optional)"
            onModeChange={(mode) => editor.setComment({ ...comment, mode })}
            onChange={(text) => editor.setComment({ ...comment, text })}
            onComplete={save}
          />
        </>
      )}
      <RelationActions
        isSubmitting={isSubmitting}
        isSubmittable={isSubmittable}
        isDeleting={isDeleting}
        onDelete={remove}
      />
    </form>
  )
}
