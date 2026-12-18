import type { ReactElement } from 'react'
import { useRef } from 'react'
import type { AnswerDraft } from '../types'
import { SentenceField } from '../../sentence/SentenceField/SentenceField'
import { focusNextElement } from '../../utils/focusNextElement'

interface AnswerSectionProps {
  answer: AnswerDraft
  onChange: (answer: AnswerDraft) => void
}

export function AnswerSection({ answer, onChange }: AnswerSectionProps): ReactElement {
  const rootRef = useRef<HTMLDivElement>(null)

  return (
    <div ref={rootRef}>
      <SentenceField
        value={answer.text}
        isEditable
        onChange={(text) => onChange({ text })}
        onSubmit={() => focusNextElement(rootRef.current)}
      />
    </div>
  )
}
